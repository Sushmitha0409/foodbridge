import json
import urllib.error
import urllib.request

BASE = "http://127.0.0.1:8000/api/auth"


def call(url, data=None, token=None):
    headers = {"Content-Type": "application/json"}
    if token:
        headers["Authorization"] = f"Bearer {token}"
    body = json.dumps(data).encode() if data else None
    req = urllib.request.Request(url, data=body, headers=headers)
    try:
        with urllib.request.urlopen(req) as resp:
            return resp.status, json.loads(resp.read())
    except urllib.error.HTTPError as e:
        return e.code, e.read().decode()


status, data = call(f"{BASE}/login/", {"username": "donor1", "password": "Test@1234"})
print("1. Login:", status)
token = data["access"]
print("   Role:", data["user"]["role"])

status, data = call(f"{BASE}/me/", token=token)
print("2. Profile with token:", status)
print("  ", data)

status, data = call(f"{BASE}/me/")
print("3. Profile without token:", status)

status, data = call(f"{BASE}/register/", {
    "username": "hacker", "email": "h@test.com",
    "password": "Test@1234", "role": "admin",
})
print("4. Register as admin:", status)
print("  ", data)