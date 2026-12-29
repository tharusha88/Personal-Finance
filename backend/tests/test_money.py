import pytest


def make_order(client, order_id="order-0001", **changes):
    body = {
        "id": order_id, "customer_name": "Nimal", "city": "Kandy", "payment_method": "COD",
        "courier_charge": 350, "internal_expense": 500,
        "items": [{"name": "Cactus", "qty": 2, "price": 2500}], **changes,
    }
    return client.post("/api/orders", json=body)


def ledger(client):
    return client.get("/api/transactions").json()["data"]


def customers(client):
    return client.get("/api/customers").json()["data"]


def balance(client, account):
    return sum(t["amount"] * (1 if t["type"] == "Income" else -1)
               for t in ledger(client) if t["account_name"] == account)


def transfer(client):
    body = {"from_account": "Cash in Hand", "to_account": "Bank Account", "amount": 5000}
    return client.post("/api/transfer", json=body).json()["data"]


def test_confirm_records_full_sale_and_separate_postage(client):
    assert make_order(client).json()["data"]["total"] == 5350
    assert client.post("/api/orders/order-0001/confirm").status_code == 200
    rows = {(t["type"], t["amount"], t["category"], t["account_name"]) for t in ledger(client)}
    assert rows == {("Income", 5000, "Cactus sale Online", "COD Pending"),
                    ("Expense", 500, "Postage", "COD Pending")}
    assert client.get("/api/orders?status=Pending").json()["data"] == []


def test_repeat_customer_totals_add_up(client):
    for order_id, name in (("order-0001", "Nimal"), ("order-0002", " nimal ")):
        make_order(client, order_id, customer_name=name)
        assert client.post(f"/api/orders/{order_id}/confirm").status_code == 200
    [customer] = customers(client)
    assert (customer["total_orders"], customer["total_spent"]) == (2, 10000)


def test_record_order_endpoint_works_for_repeat_customer(client):
    for _ in range(2):
        response = client.post("/api/customers/record-order", json={"customer_name": "Nimal", "amount": 0.1})
        assert response.status_code == 200
    assert customers(client)[0]["total_spent"] == 0.2


def test_confirming_twice_records_one_sale(client):
    make_order(client, internal_expense=0)
    client.post("/api/orders/order-0001/confirm")
    assert client.post("/api/orders/order-0001/confirm").status_code == 409
    assert len(ledger(client)) == 1


def test_saving_same_order_twice_keeps_one(client):
    make_order(client)
    assert make_order(client).status_code == 200
    assert len(client.get("/api/orders").json()["data"]) == 1


@pytest.mark.parametrize("price, expected", [(100, -300), (0, -500)])
def test_loss_making_or_free_order_can_be_confirmed(client, price, expected):
    make_order(client, payment_method="Direct", items=[{"name": "Pup", "qty": 2, "price": price}])
    assert client.post("/api/orders/order-0001/confirm").status_code == 200
    assert balance(client, "Cash in Hand") == expected


def test_discount_line_allowed_but_not_negative_total(client):
    cactus = {"name": "Cactus", "qty": 1, "price": 1000}
    assert make_order(client, items=[cactus, {"name": "Discount", "qty": 1, "price": -200}]).status_code == 200
    assert make_order(client, "order-0002", items=[{"name": "x", "qty": 1, "price": -1}]).status_code == 422


def test_cancelled_order_is_kept_but_adds_no_money(client):
    make_order(client)
    assert client.delete("/api/orders/order-0001").status_code == 200
    assert client.post("/api/orders/order-0001/confirm").status_code == 409
    assert [o["status"] for o in client.get("/api/orders").json()["data"]] == ["Cancelled"]
    assert ledger(client) == []


@pytest.mark.parametrize("half", ["debit", "credit"])
def test_editing_and_deleting_transfer_keeps_both_halves_equal(client, half):
    tx_id = transfer(client)[half]["id"]
    assert client.put(f"/api/transactions/{tx_id}", json={"amount": 100}).status_code == 200
    assert (balance(client, "Cash in Hand"), balance(client, "Bank Account")) == (-100, 100)
    assert client.delete(f"/api/transactions/{tx_id}").status_code == 200
    assert ledger(client) == []


def test_dates_say_they_are_utc(client):
    transfer(client)
    assert all(t["date"].endswith("+00:00") for t in ledger(client))


def test_percent_sign_in_name_is_not_a_wildcard(client):
    assert client.post("/api/customers", json={"name": "Nimal"}).status_code == 200
    assert client.post("/api/customers", json={"name": "%"}).status_code == 200
