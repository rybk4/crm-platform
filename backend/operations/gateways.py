import json
from urllib.request import Request, urlopen


def deliver_campaign(*, url, token, title, message, recipients):
    headers = {"Content-Type": "application/json"}
    if token:
        headers["Authorization"] = f"Bearer {token}"
    payload = json.dumps({"title": title, "message": message, "recipients": recipients}).encode()
    request = Request(url, data=payload, headers=headers, method="POST")
    with urlopen(request, timeout=10) as result:
        response = json.loads(result.read() or b"{}")
    return int(response.get("success_count", len(recipients)))
