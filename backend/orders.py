"""Orders: saved in the database from the moment the bill is made."""
from typing import Literal

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field, field_validator, model_validator
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session, selectinload

import models
from database import get_db
from services import iso_utc, record_customer_sale, to_money, transaction_to_dict, utc_now

router = APIRouter(prefix="/api/orders", tags=["orders"])


class OrderItemIn(BaseModel):
    name: str = Field(default='', max_length=255)
    qty: float = Field(default=1, ge=0)
    price: float = 0  # May be negative: a discount line


class OrderCreate(BaseModel):
    id: str = Field(min_length=8, max_length=64)
    customer_name: str = Field(max_length=200)
    address_line1: str | None = Field(default=None, max_length=255)
    address_line2: str | None = Field(default=None, max_length=255)
    city: str | None = Field(default=None, max_length=100)
    gender: str | None = Field(default=None, max_length=20)
    bill_date: str | None = Field(default=None, max_length=10)
    payment_method: Literal['Direct', 'COD'] = 'Direct'
    tracking_number: str | None = Field(default=None, max_length=100)
    courier_charge: float = Field(default=0, ge=0)
    internal_expense: float = Field(default=0, ge=0)
    items: list[OrderItemIn] = []

    @field_validator('customer_name')
    @classmethod
    def name_not_empty(cls, v):
        if not v.strip():
            raise ValueError('Customer name cannot be empty')
        return v.strip()

    @model_validator(mode='after')
    def total_not_negative(self):
        if sum(to_money(i.qty) * to_money(i.price) for i in self.items) < 0:
            raise ValueError('The order total cannot be negative')
        return self


class TrackingUpdate(BaseModel):
    tracking_number: str = Field(max_length=100)


def items_total(order: models.Order):
    return to_money(sum(item.qty * item.price for item in order.items))


def order_to_dict(order: models.Order) -> dict:
    sale = items_total(order)
    return {
        "id": order.id,
        "status": order.status,
        "customer_name": order.customer_name,
        "address_line1": order.address_line1,
        "address_line2": order.address_line2,
        "city": order.city,
        "gender": order.gender,
        "bill_date": order.bill_date,
        "payment_method": order.payment_method,
        "tracking_number": order.tracking_number,
        "courier_charge": float(order.courier_charge),
        "internal_expense": float(order.internal_expense),
        "items": [{"name": i.name, "qty": float(i.qty), "price": float(i.price)} for i in order.items],
        "items_total": float(sale),
        "total": float(sale + order.courier_charge),
        "created_at": iso_utc(order.created_at),
        "closed_at": iso_utc(order.closed_at),
    }


def get_pending_order(db: Session, order_id: str) -> models.Order:
    # Row lock: two quick clicks on Confirm must not record the sale twice
    order = db.query(models.Order).filter(models.Order.id == order_id).with_for_update().first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    if order.status != 'Pending':
        raise HTTPException(status_code=409, detail=f"This order is already {order.status.lower()}")
    return order


@router.get("")
def list_orders(status: Literal['Pending', 'Delivered', 'Cancelled'] | None = None,
                db: Session = Depends(get_db)):
    query = db.query(models.Order).options(selectinload(models.Order.items))
    if status:
        query = query.filter(models.Order.status == status)
    orders = query.order_by(models.Order.created_at.desc()).all()
    return {"status": "success", "data": [order_to_dict(o) for o in orders]}


@router.post("")
def create_order(data: OrderCreate, db: Session = Depends(get_db)):
    existing = db.get(models.Order, data.id)
    if existing is None:
        fields = data.model_dump(exclude={"items", "courier_charge", "internal_expense"})
        order = models.Order(
            **fields,
            status='Pending',
            courier_charge=to_money(data.courier_charge),
            internal_expense=to_money(data.internal_expense),
            items=[models.OrderItem(name=i.name, qty=to_money(i.qty), price=to_money(i.price))
                   for i in data.items],
        )
        db.add(order)
        try:
            db.commit()
            existing = order
        except IntegrityError:  # The same order arrived twice at once
            db.rollback()
            existing = db.get(models.Order, data.id)
            if existing is None:
                raise
    return {"status": "success", "data": order_to_dict(existing)}


@router.put("/{order_id}/tracking")
def update_tracking(order_id: str, data: TrackingUpdate, db: Session = Depends(get_db)):
    order = get_pending_order(db, order_id)
    order.tracking_number = data.tracking_number.strip() or None
    db.commit()
    return {"status": "success", "data": order_to_dict(order)}


@router.post("/{order_id}/confirm")
def confirm_order(order_id: str, db: Session = Depends(get_db)):
    """Record the full sale, its postage cost and the customer's totals together, or not at all."""
    order = get_pending_order(db, order_id)
    sale = items_total(order)
    is_cod = order.payment_method == 'COD'
    account = 'COD Pending' if is_cod else 'Cash in Hand'
    note = (f"{order.payment_method} Order - Tracking: {order.tracking_number or 'N/A'} - "
            f"{order.customer_name} - {order.city or 'No City'}")

    sale_tx = expense_tx = None
    if sale > 0:
        sale_tx = models.Transaction(
            type='Income', amount=sale, description=note, account_name=account,
            category='Cactus sale Online' if is_cod else 'Cactus Sale Physical')
        db.add(sale_tx)
    if order.internal_expense > 0:
        expense_tx = models.Transaction(
            type='Expense', amount=order.internal_expense, description=note, account_name=account,
            category='Postage')
        db.add(expense_tx)

    record_customer_sale(db, order.customer_name, sale, order.address_line1, order.address_line2,
                         order.city, order.gender)
    db.flush()
    order.sale_transaction_id = sale_tx.id if sale_tx else None
    order.expense_transaction_id = expense_tx.id if expense_tx else None
    order.status = 'Delivered'
    order.closed_at = utc_now()
    db.commit()
    return {"status": "success", "data": {
        "order": order_to_dict(order),
        "transactions": [transaction_to_dict(t) for t in (sale_tx, expense_tx) if t],
    }}


@router.delete("/{order_id}")
def cancel_order(order_id: str, db: Session = Depends(get_db)):
    """Kept in the database as 'Cancelled', so nothing is lost."""
    order = get_pending_order(db, order_id)
    order.status = 'Cancelled'
    order.closed_at = utc_now()
    db.commit()
    return {"status": "success", "message": "Order cancelled"}
