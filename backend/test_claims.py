import json
import threading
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


donor1 = login("donor1")
donor2 = login("donor2")
ngo1 = login("ngo1")
ngo2 = login("ngo2")
ngo3 = login("ngo3")


def new_listing():
    now = datetime.now().replace(microsecond=0)
    payload = {
        "title": "Claim test food", "category": "Cooked food", "quantity": 10,
        "unit": "plates", "latitude": "17.4435", "longitude": "78.3772",
        "address": "HITEC City, Hyderabad",
        "available_from": (now - timedelta(hours=1)).isoformat(),
        "expires_at": (now + timedelta(days=1)).isoformat(),
    }
    status, data = call("POST", "/listings/", payload, donor1)
    return data["id"]


listing_id = new_listing()

status, data = call("POST", "/claims/", {"listing": listing_id}, ngo1)
check("1. Verified NGO claims food", status, 201)
claim1 = data["id"]
check("2. New claim is pending", data["status"], "pending")

status, _ = call("POST", "/claims/", {"listing": listing_id}, ngo3)
check("3. Unverified NGO cannot claim", status, 403)

status, _ = call("POST", "/claims/", {"listing": listing_id}, donor1)
check("4. Donor cannot claim", status, 403)

status, _ = call("POST", "/claims/", {"listing": listing_id}, ngo1)
check("5. Same NGO cannot claim twice", status, 400)

status, data = call("POST", "/claims/", {"listing": listing_id}, ngo2)
check("6. Second NGO can also request", status, 201)
claim2 = data["id"]

status, data = call("GET", "/claims/incoming/", token=donor1)
ids = [c["id"] for c in data]
check("7. Donor sees both claims", claim1 in ids and claim2 in ids, True)

status, _ = call("GET", "/claims/mine/", token=ngo1)
check("8. NGO sees own claims", status, 200)

status, _ = call("POST", f"/claims/{claim1}/approve/", token=donor2)
check("9. Other donor cannot approve", status, 404)

status, _ = call("POST", f"/claims/{claim1}/approve/", token=ngo1)
check("10. NGO cannot approve", status, 403)

status, data = call("POST", f"/claims/{claim1}/approve/", token=donor1)
check("11. Owner approves claim", status, 200)
check("12. Claim is approved", data["status"], "approved")

status, data = call("GET", "/claims/mine/", token=ngo2)
mine = {c["id"]: c["status"] for c in data}
check("13. Other pending claim auto-rejected", mine[claim2], "rejected")

status, data = call("GET", f"/listings/{listing_id}/", token=donor1)
check("14. Listing is now claimed", data["status"], "claimed")

status, _ = call("POST", f"/claims/{claim2}/approve/", token=donor1)
check("15. Rejected claim cannot be approved", status, 400)

status, _ = call("POST", "/claims/", {"listing": listing_id}, ngo2)
check("16. Cannot claim a claimed listing", status, 400)

status, data = call("POST", f"/claims/{claim1}/collect/", token=donor1)
check("17. Owner marks collected", status, 200)
check("18. Claim is collected", data["status"], "collected")

status, data = call("GET", f"/listings/{listing_id}/", token=donor1)
check("19. Listing is collected", data["status"], "collected")

status, _ = call("POST", f"/claims/{claim1}/collect/", token=donor1)
check("20. Cannot collect twice", status, 400)

status, _ = call("GET", "/claims/mine/")
check("21. No token is rejected", status, 401)

print("--- Concurrency test: two approvals at the same moment ---")
listing_id = new_listing()
_, c1 = call("POST", "/claims/", {"listing": listing_id}, ngo1)
_, c2 = call("POST", "/claims/", {"listing": listing_id}, ngo2)
results = []


def approve(claim_id):
    status, _ = call("POST", f"/claims/{claim_id}/approve/", token=donor1)
    results.append(status)


threads = [
    threading.Thread(target=approve, args=(c1["id"],)),
    threading.Thread(target=approve, args=(c2["id"],)),
]
for t in threads:
    t.start()
for t in threads:
    t.join()

check("22. Exactly one approval succeeds", sorted(results), [200, 400])