"""Shared money rules used by the API routes."""
import datetime
from decimal import Decimal, ROUND_HALF_UP

from sqlalchemy import func
from sqlalchemy.orm import Session

import models

TRANSFER_CATEGORY = 'Account Transfer'
SRI_LANKA = datetime.timezone(datetime.timedelta(hours=5, minutes=30))


def utc_now() -> datetime.datetime:
    return datetime.datetime.now(datetime.UTC)


def to_money(value) -> Decimal:
    """Exact 2-decimal amount. Going through str avoids float rounding noise."""
    return Decimal(str(value or 0)).quantize(Decimal('0.01'), rounding=ROUND_HALF_UP)


def iso_utc(value: datetime.datetime | None) -> str | None:
    """Dates are stored as UTC without a zone; say so, or browsers read them as local time."""
    if value is None:
        return None
    if value.tzinfo is None:
        value = value.replace(tzinfo=datetime.UTC)
    return value.astimezone(datetime.UTC).isoformat()


def transaction_to_dict(tx: models.Transaction) -> dict:
    return {
        "id": tx.id,
        "type": tx.type,
        "amount": float(tx.amount),
        "category": tx.category,
        "description": tx.description,
        "account_name": tx.account_name,
        "date": iso_utc(tx.date),
    }


def find_transfer_pair(db: Session, tx: models.Transaction) -> models.Transaction | None:
    """The other half of an account transfer."""
    return db.query(models.Transaction).filter(
        models.Transaction.category == TRANSFER_CATEGORY,
        models.Transaction.description == tx.description,
        models.Transaction.date == tx.date,
        models.Transaction.amount == tx.amount,
        models.Transaction.type == ('Income' if tx.type == 'Expense' else 'Expense'),
        models.Transaction.account_name != tx.account_name,
        models.Transaction.id != tx.id,
    ).first()


def find_customer(db: Session, name: str, exclude_id: int | None = None) -> models.Customer | None:
    """Case-insensitive exact match (ILIKE treated % and _ in a name as wildcards)."""
    query = db.query(models.Customer).filter(func.lower(models.Customer.name) == name.strip().lower())
    if exclude_id is not None:
        query = query.filter(models.Customer.id != exclude_id)
    return query.first()


def record_customer_sale(db: Session, name: str, amount, address_line1=None, address_line2=None,
                         city=None, gender=None) -> models.Customer:
    """Add one order to the customer's totals, creating the customer if new. Does not commit."""
    def clean(value):
        return (value or '').strip() or None

    details = {
        "address_line1": clean(address_line1),
        "address_line2": clean(address_line2),
        "city": clean(city),
        "gender": clean(gender),
    }
    today = utc_now().astimezone(SRI_LANKA).strftime('%Y-%m-%d')

    customer = find_customer(db, name)
    if customer is None:
        details["gender"] = details["gender"] or 'Other'
        customer = models.Customer(name=name.strip(), total_orders=0, total_spent=Decimal('0'), **details)
        db.add(customer)
    else:
        for field, value in details.items():
            if value:
                setattr(customer, field, value)

    customer.total_orders = (customer.total_orders or 0) + 1
    customer.total_spent = to_money(customer.total_spent) + to_money(amount)
    customer.last_order = today
    return customer
