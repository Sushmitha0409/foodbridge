import json
import urllib.error
import urllib.request

BASE = "http://127.0.0.1:8000/api"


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


def check(label, condition):
    print(("OK   " if condition else "FAIL ") + label)


status, data = call("POST", "/auth/login/", {"username": "donor1", "password": "Test@1234"})
token = data["access"]

LAT, LNG = 17.4435, 78.3772

status, small = call("GET", f"/listings/nearby/?lat={LAT}&lng={LNG}&radius=5", token=token)
check("1. Nearby search returns 200", status == 200)
check("2. At least one result within 5 km", len(small) >= 1)

distances = [item["distance_km"] for item in small]
check("3. Results sorted nearest first", distances == sorted(distances))
check("4. Every result is within 5 km", all(d <= 5 for d in distances))

status, large = call("GET", f"/listings/nearby/?lat={LAT}&lng={LNG}&radius=25", token=token)
check("5. Bigger radius gives equal or more results", len(large) >= len(small))

status, _ = call("GET", "/listings/nearby/", token=token)
check("6. Missing lat/lng gives 400", status == 400)

status, _ = call("GET", "/listings/nearby/?lat=abc&lng=78", token=token)
check("7. Non-number lat gives 400", status == 400)

status, _ = call("GET", "/listings/nearby/?lat=200&lng=78", token=token)
check("8. Impossible lat gives 400", status == 400)

status, _ = call("GET", f"/listings/nearby/?lat={LAT}&lng={LNG}&radius=500", token=token)
check("9. Huge radius gives 400", status == 400)

status, _ = call("GET", f"/listings/nearby/?lat={LAT}&lng={LNG}&radius=5")
check("10. No token gives 401", status == 401)