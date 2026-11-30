import json
import os
import subprocess
import sys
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


def login(username):
    status, data = call("POST", "/auth/login/", {"username": username, "password": PASSWORD})
    return data["access"]


admin = login("admin1")
donor1 = login("donor1")
ngo1 = login("ngo1")
ngo3 = login("ngo3")


def new_listing():
    now = datetime.now().replace(microsecond=0)
    payload = {
        "title": "Phase 5 test food", "category": "Cooked food", "quantity": 10,
        "unit": "plates", "latitude": "17.4435", "longitude": "78.3772",
        "address": "HITEC City, Hyderabad",
        "available_from": (now - timedelta(hours=1)).isoformat(),
        "expires_at": (now + timedelta(days=1)).isoformat(),
    }
    status, data = call("POST", "/listings/", payload, donor1)
    return data["id"]


print("--- Admin dashboard tests ---")

status, data = call("GET", "/admin/stats/", token=admin)
check("1. Admin can view stats", status, 200)

expected_keys = {
    "total_listings", "listings_by_status", "available_now",
    "total_quantity_collected", "active_donors", "verified_receivers",
    "pending_receiver_verifications", "claims_by_status",
}
check("2. Stats has all fields", expected_keys.issubset(data.keys()), True)
print("    ", data)

status, _ = call("GET", "/admin/stats/", token=donor1)
check("3. Donor cannot view stats", status, 403)

status, _ = call("GET", "/admin/stats/")
check("4. No token is rejected", status, 401)

status, data = call("GET", "/admin/receivers/?verified=false", token=admin)
names = [u["username"] for u in data]
check("5. Unverified list includes ngo3", "ngo3" in names, True)
ngo3_id = next(u["id"] for u in data if u["username"] == "ngo3")

status, _ = call("POST", f"/admin/receivers/{ngo3_id}/verify/", token=donor1)
check("6. Non-admin cannot verify", status, 403)

status, data = call("POST", f"/admin/receivers/{ngo3_id}/verify/", token=admin)
check("7. Admin verifies NGO", status, 200)
check("8. NGO is now verified", data["is_verified"], True)

listing_id = new_listing()
status, _ = call("POST", "/claims/", {"listing": listing_id}, ngo3)
check("9. Newly verified NGO can claim", status, 201)

status, data = call("POST", f"/admin/receivers/{ngo3_id}/unverify/", token=admin)
check("10. Admin removes verification", data["is_verified"], False)

listing_id2 = new_listing()
status, _ = call("POST", "/claims/", {"listing": listing_id2}, ngo3)
check("11. Unverified NGO cannot claim", status, 403)

status, me = call("GET", "/auth/me/", token=donor1)
status, _ = call("POST", f"/admin/receivers/{me['id']}/verify/", token=admin)
check("12. Cannot verify a donor account", status, 404)

status, _ = call("POST", f"/admin/receivers/{ngo3_id}/promote/", token=admin)
check("13. Unknown action rejected", status, 400)

print("--- Auto-expiry tests ---")

status, data = call("GET", "/listings/", token=ngo1)
titles = [item["title"] for item in data]
check("14. Expired listing is hidden before cleanup", "[Expiry test]" in titles, False)

here = os.path.dirname(os.path.abspath(__file__))
result = subprocess.run(
    [sys.executable, "manage.py", "expire_listings"],
    cwd=here, capture_output=True, text=True,
)
print("    ", result.stdout.strip())
check("15. expire_listings command runs", result.returncode, 0)

status, data = call("GET", "/listings/mine/", token=donor1)
found = [item for item in data if item["title"] == "[Expiry test]"]
check("16. Listing status is expired", found[0]["status"], "expired")

status, data = call("GET", "/claims/mine/", token=ngo1)
found = [item for item in data if item["listing_title"] == "[Expiry test]"]
check("17. Pending claim was rejected", found[0]["status"], "rejected")