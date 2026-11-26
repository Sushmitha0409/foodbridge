import json
import urllib.error
import urllib.request
from datetime import datetime, timedelta

BASE = "http://127.0.0.1:8000/api"
PASSWORD = "Test@1234"


def call(method, path, data=None, token=None):
    headers = {"Content-Type": "application/json"}
    if token:
        headers["Authorization"] = f"Bearer {token}"
    body = json.dumps(data).encode() if data is not None else None
    req = urllib.request.Request(BASE + path, data=body, headers=headers, method=method)
    try:
        with urllib.request.urlopen(req) as resp:
            raw = resp.read()
            return resp.status, (json.loads(raw) if raw else None)
    except urllib.error.HTTPError as e:
        return e.code, e.read().decode()


def check(label, got, expected):
    result = "OK  " if got == expected else "FAIL"
    print(f"{result} {label}: got {got}, expected {expected}")


def get_token(username, email, role):
    call("POST", "/auth/register/", {
        "username": username, "email": email,
        "password": PASSWORD, "role": role,
    })
    status, data = call("POST", "/auth/login/", {"username": username, "password": PASSWORD})
    return data["access"]


donor = get_token("donor1", "donor1@test.com", "donor")
donor2 = get_token("donor2", "donor2@test.com", "donor")
receiver = get_token("ngo1", "ngo1@test.com", "receiver")

now = datetime.now().replace(microsecond=0)
listing = {
    "title": "Test biryani", "category": "Cooked food", "quantity": 10,
    "unit": "plates", "latitude": "17.385044", "longitude": "78.486671",
    "address": "Madhapur, Hyderabad",
    "available_from": (now - timedelta(hours=1)).isoformat(),
    "expires_at": (now + timedelta(days=1)).isoformat(),
}

status, data = call("POST", "/listings/", listing, donor)
check("1. Donor creates listing", status, 201)
listing_id = data["id"]

status, data = call("GET", "/listings/", token=receiver)
check("2. Receiver can view list", status, 200)

status, data = call("POST", "/listings/", listing, receiver)
check("3. Receiver cannot create", status, 403)

past = dict(listing, expires_at=(now - timedelta(days=1)).isoformat())
status, data = call("POST", "/listings/", past, donor)
check("4. Past expiry rejected", status, 400)

status, data = call("PATCH", f"/listings/{listing_id}/", {"title": "Updated title"}, donor)
check("5. Owner can edit", status, 200)

status, data = call("PATCH", f"/listings/{listing_id}/", {"title": "Hacked"}, donor2)
check("6. Other donor cannot edit", status, 403)

status, data = call("PATCH", f"/listings/{listing_id}/", {"title": "Hacked"}, receiver)
check("7. Receiver cannot edit", status, 403)

status, data = call("GET", "/listings/")
check("8. No token is rejected", status, 401)

status, data = call("DELETE", f"/listings/{listing_id}/", token=donor)
check("9. Owner can cancel", status, 204)

status, data = call("GET", f"/listings/{listing_id}/", token=donor)
check("10. Status is cancelled", data["status"], "cancelled")