"""Bounded, read-only production checks and isolated security report aggregation."""
import argparse
import http.client
import json
import os
import re
import smtplib
import ssl
import socket
import subprocess
import time
from datetime import datetime
from email.message import EmailMessage
from email.utils import formataddr
from html import escape
from html.parser import HTMLParser
from pathlib import Path
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen, build_opener, HTTPRedirectHandler, HTTPSHandler
from zoneinfo import ZoneInfo

HOST = "akshsystems.com"
DIR = Path(os.environ.get("AUDIT_DIR", "audit-report"))
RECIPIENT = "github@akshsystems.com"
SEVERITIES = ("HIGH", "MEDIUM", "LOW", "INFO")
ORDER = {s: i for i, s in enumerate(SEVERITIES)}


def check(rows, label, passed, severity="MEDIUM", detail=""):
    rows.append({"check": label, "status": "PASS" if passed else "FINDING",
                 "severity": "INFO" if passed else severity, "detail": detail})


class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None


def request(host, path, secure=True):
    # No redirect following: an unexpected redirect cannot expand the target scope.
    opener = build_opener(NoRedirect, HTTPSHandler(context=ssl.create_default_context()))
    req = Request(("https://" if secure else "http://") + host + path,
                  headers={"User-Agent": "AKSH-Security-Audit/1.0",
                           "Accept": "text/html, application/json"})
    try:
        response = opener.open(req, timeout=12)
    except HTTPError as error:
        response = error
    with response:
        return response.status, {k.lower(): v for k, v in response.headers.items()}, response.read(524288)


def network_error(error):
    # Do not log raw exception strings, proxy URLs, or response bodies.
    reason = error.reason if isinstance(error, URLError) else error
    if isinstance(reason, ssl.SSLCertVerificationError):
        return "TLS certificate verification failed"
    if isinstance(reason, socket.gaierror):
        return "DNS resolution failed"
    if isinstance(reason, TimeoutError):
        return "Connection timed out"
    if isinstance(reason, OSError) and reason.errno is not None:
        return f"{type(reason).__name__} errno={reason.errno}"
    return type(reason).__name__


def www_redirect():
    """Verify the precise HTTPS www URL, with a bounded alternate transport.
    Both clients verify certificates and neither follows redirects.
    """
    try:
        status, headers, _ = request("www." + HOST, "/")
        return status, headers, "urllib"
    except (OSError, http.client.HTTPException) as first:
        first_reason = network_error(first)
    # Retry only a transport failure; an actual HTTP result is never replaced.
    time.sleep(1)
    try:
        result = subprocess.run(
            ["curl", "--silent", "--show-error", "--ipv4", "--proto", "=https",
             "--connect-timeout", "5", "--max-time", "12",
             "--user-agent", "AKSH-Security-Audit/1.0",
             "--dump-header", "-", "--output", os.devnull,
             "https://www." + HOST + "/"],
            capture_output=True, text=True, timeout=15, check=False,
        )
    except (OSError, subprocess.SubprocessError) as error:
        raise OSError(f"urllib: {first_reason}; curl: {type(error).__name__}") from None
    if result.returncode:
        raise OSError(f"urllib: {first_reason}; curl exit {result.returncode}") from None
    # The final header block is the origin response, not a CONNECT proxy response.
    blocks = re.split(r"\r?\n\r?\n", result.stdout.strip())
    responses = [b for b in blocks if re.match(r"HTTP/\S+\s+\d{3}", b)]
    if not responses:
        raise OSError(f"urllib: {first_reason}; curl returned no HTTP response")
    lines = responses[-1].splitlines()
    status = int(lines[0].split()[1])
    headers = dict((k.lower(), v.strip()) for line in lines[1:]
                   if ":" in line for k, v in [line.split(":", 1)])
    return status, headers, f"curl IPv4 after {first_reason}"


class FormMethods(HTMLParser):
    def __init__(self):
        super().__init__()
        self.methods = []

    def handle_starttag(self, tag, attrs):
        if tag == "form":
            self.methods.append(dict(attrs).get("method", "get").lower())


def production():
    rows = []
    for path in ("/", "/about", "/services", "/contact", "/admin", "/api/health"):
        try:
            status, headers, content = request(HOST, path)
        except (OSError, http.client.HTTPException) as error:
            rows.append({"check": path + " reachability", "status": "ERROR",
                         "severity": "INFO", "detail": type(error).__name__})
            continue
        check(rows, path + " HTTPS response", status == 200, "HIGH", f"HTTP {status}")
        check(rows, path + " MIME sniffing protection", headers.get("x-content-type-options", "").lower() == "nosniff")
        check(rows, path + " HSTS", bool(re.search(r"max-age\s*=\s*[1-9]\d*", headers.get("strict-transport-security", ""), re.I)))
        check(rows, path + " referrer policy", bool(headers.get("referrer-policy")), "LOW")
        if path != "/api/health":
            csp = headers.get("content-security-policy", "")
            check(rows, path + " CSP present", bool(csp))
            check(rows, path + " CSP script restrictions declared", bool(re.search(r"(?:^|;)\s*(?:script-src|default-src)\s+", csp, re.I)), "MEDIUM", "Review script-src/default-src policy; test compatibility before enforcing")
            directives = {parts[0]: parts[1:] for part in csp.split(";") if (parts := part.split())}
            scripts = directives.get("script-src", directives.get("default-src", []))
            check(rows, path + " strict script sources", bool(scripts) and not any(v in scripts for v in ("'unsafe-inline'", "'unsafe-eval'", "*", "http:", "https:")), "MEDIUM")
            check(rows, path + " enforced policy (no report-only header)", not headers.get("content-security-policy-report-only"), "LOW")
            if path == "/admin":
                check(rows, path + " private cache prevention", "no-store" in headers.get("cache-control", "").lower())
            else:
                check(rows, path + " public CORS restricted", headers.get("access-control-allow-origin", "") != "*", "LOW")
            if path in ("/", "/contact"):
                form_parser = FormMethods()
                form_parser.feed(content.decode("utf-8", errors="replace"))
                check(rows, path + " native forms use POST", bool(form_parser.methods) and all(m == "post" for m in form_parser.methods), "MEDIUM")
            check(rows, path + " framing protection", headers.get("x-frame-options", "").upper() in ("DENY", "SAMEORIGIN") or "frame-ancestors" in csp)
            check(rows, path + " permissions policy", bool(headers.get("permissions-policy")), "LOW")
        else:
            check(rows, path + " no-store", "no-store" in headers.get("cache-control", "").lower())
    for host, secure in ((HOST, False), ("www." + HOST, True)):
        try:
            if secure:
                status, headers, transport = www_redirect()
            else:
                status, headers, _ = request(host, "/", secure)
                transport = "urllib"
            target = headers.get("location", "")
            label = ("HTTPS www" if secure else "HTTP") + " canonical redirect"
            if status in (301, 302, 307, 308) and target.rstrip("/") == "https://" + HOST:
                check(rows, label, True, detail=f"HTTP {status} ({transport})")
            else:
                rows.append({"check": label, "status": "ERROR", "severity": "INFO",
                             "detail": f"Unexpected HTTP {status} or redirect destination ({transport})"})
        except (OSError, http.client.HTTPException) as error:
            # The fallback exception is constructed exclusively from safe diagnostic categories.
            detail = str(error) if secure and str(error).startswith("urllib: ") else network_error(error)
            rows.append({"check": host + " redirect", "status": "ERROR", "severity": "INFO", "detail": detail})
    return rows


def read_json(name):
    return json.loads((DIR / name).read_text())


def safe_text(value):
    return re.sub(r"[^\w .,:;()/#-]", "", str(value))[:180]


def zap_location_categories(alert):
    from urllib.parse import urlsplit
    categories = set()
    for instance in alert.get("instances", []):
        path = urlsplit(str(instance.get("uri", ""))).path
        if path in ("/", "/about", "/contact", "/services", "/career", "/blogs", "/admin", "/admin.html"):
            categories.add(path)
        elif path.startswith("/assets/"):
            categories.add("static asset")
        elif path.startswith("/api/"):
            categories.add("API")
        elif path.endswith(".xml") or path.endswith(".txt"):
            categories.add("public discovery file")
        else:
            categories.add("other route")
    return ", ".join(sorted(categories)) or "location unavailable"


def aggregate(deep):
    try:
        rows = read_json("production.json")
        for row in rows:
            row["check"] = "Production: " + row["check"]
    except (OSError, ValueError):
        rows = [{"check": "Production checks", "status": "ERROR", "severity": "INFO", "detail": "No valid result"}]
    if deep:
        try:
            for row in read_json("isolated.json"):
                check(rows, "Sandbox: " + safe_text(row["check"]), row["pass"] is True, "HIGH", safe_text(row["detail"]))
        except (OSError, ValueError, KeyError, TypeError):
            rows.append({"check": "Sandbox boundary checks", "status": "ERROR", "severity": "INFO", "detail": "No valid result"})
        try:
            zap = read_json("zap.json")
            rc = int((DIR / "zap-exit.txt").read_text())
            if rc not in (0, 1, 2):
                raise ValueError("ZAP execution error")
            sites = zap["site"]
            if not sites:
                raise ValueError("No scanned site")
            alerts = {}
            for site in sites:
                for alert in site.get("alerts", []):
                    key = safe_text(alert["pluginid"])
                    risk = {"3": "HIGH", "2": "MEDIUM", "1": "LOW", "0": "INFO"}.get(str(alert["riskcode"]), "INFO")
                    # ZAP can report several distinct findings with the same plugin ID.
                    # Preserve each variant rather than overwriting an earlier alert.
                    name = safe_text(alert["name"])
                    alerts[(key, name)] = {"check": "ZAP sandbox: " + name,
                                   "status": "FINDING" if risk != "INFO" else "INFO",
                                   "severity": risk, "detail": "Rule " + key + "; " + zap_location_categories(alert) + "; requires human validation"}
            rows.extend(alerts.values())
            rows.append({"check": "ZAP sandbox baseline", "status": "PASS", "severity": "INFO", "detail": f"{len(alerts)} distinct alert variants"})
        except (OSError, ValueError, KeyError, TypeError):
            rows.append({"check": "ZAP sandbox baseline", "status": "ERROR", "severity": "INFO", "detail": "Scan incomplete or scanner error"})
    else:
        rows.append({"check": "Sandbox and ZAP", "status": "SKIPPED", "severity": "INFO", "detail": "Scheduled weekly; also runs for review and manual checks"})
    return rows


def ai_review(rows):
    # Only controlled check labels, statuses and severities; no response bodies,
    # credentials, source code, or execution of model-generated instructions.
    counts = {severity: sum(r["status"] == "FINDING" and r["severity"] == severity for r in rows) for severity in SEVERITIES}
    findings = [{"check": r["check"], "severity": r["severity"]} for r in rows if r["status"] in ("FINDING", "ERROR")][:25]
    payload = {"model": "qwen2.5:0.5b-instruct", "stream": False,
               "prompt": "You are a defensive security reviewer. Using only the following scanner observations, give at most three concise remediation priorities. Do not invent findings, claim exploitability, execute actions or provide attack instructions. Observations: " + json.dumps({"counts": counts, "observations": findings}),
               "options": {"temperature": 0.1, "num_predict": 180, "num_ctx": 2048}}
    try:
        req = Request("http://127.0.0.1:11434/api/generate", data=json.dumps(payload).encode(), headers={"Content-Type": "application/json"})
        with urlopen(req, timeout=90) as response:
            result = json.load(response)["response"].strip()
        return "Generated (advisory only)", result[:1800]
    except (OSError, ValueError, KeyError) as error:
        return "Unavailable", "Local model did not complete: " + type(error).__name__


def report(deep):
    rows = aggregate(deep)
    counts = {s: sum(r["status"] == "FINDING" and r["severity"] == s for r in rows) for s in SEVERITIES}
    errors = sum(r["status"] == "ERROR" for r in rows)
    ai_state, ai = ai_review(rows) if deep else ("Skipped", "Local AI review runs weekly and for manual/review scans.")
    if deep and ai_state == "Unavailable":
        errors += 1
        rows.append({"check": "Local AI review", "status": "ERROR", "severity": "INFO", "detail": "Model unavailable; deterministic findings remain valid"})
    status = "ACTION REQUIRED" if counts["HIGH"] or errors else ("REVIEW" if sum(counts.values()) else "PASS")
    timestamp = datetime.now(ZoneInfo("Asia/Kolkata")).strftime("%d %b %Y, %I:%M %p IST")
    rid = os.getenv("GITHUB_RUN_ID", "")
    url = "https://github.com/AkshSystems/akshweb_frontend/actions/runs/" + (rid if rid.isdigit() else "")
    note = "Findings are indicators for human verification, not proof of exploitability. A pass does not establish comprehensive security."
    data = {"status": status, "time": timestamp, "counts": counts, "errors": errors, "ai_status": ai_state, "ai": ai, "rows": rows, "run_url": url}
    (DIR / "report.json").write_text(json.dumps(data, indent=2))
    color = "#b91c1c" if status == "ACTION REQUIRED" else "#a16207" if status == "REVIEW" else "#166534"
    rows_html = "".join("<tr>" + "".join(f'<td style="padding:9px;border-bottom:1px solid #ddd;vertical-align:top">{escape(str(r[k]))}</td>' for k in ("check", "status", "severity", "detail")) + "</tr>" for r in rows)
    totals = " | ".join(f"{k}: {v}" for k, v in counts.items()) + f" | Errors: {errors}"
    html = f"""<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>AKSH Security Audit</title><body style="margin:0;background:#f3f5f7;font-family:Arial;color:#18212f"><div style="max-width:820px;margin:20px auto;background:#fff;border:1px solid #ddd"><div style="background:#151923;border-top:5px solid #dc1729;color:white;padding:24px"><b style="font-size:24px"><span style="color:#ff4855">AKSH</span> SYSTEMS</b><p>Security Operations | Automated audit</p></div><div style="padding:22px"><h1>Security audit report</h1><p>{escape(timestamp)} | {escape(HOST)}</p><h2 style="color:{color}">{escape(status)}</h2><p>{escape(totals)}</p><p>{escape(note)}</p><table cellpadding="0" cellspacing="0" style="width:100%;font-size:13px;border:1px solid #ddd"><thead><tr><th>Check</th><th>Status</th><th>Severity</th><th>Detail</th></tr></thead><tbody>{rows_html}</tbody></table><h2>AI remediation review</h2><p>{escape(ai_state)}</p><p style="white-space:pre-wrap">{escape(ai)}</p><p><a style="display:inline-block;padding:12px;background:#d71529;color:white;text-decoration:none" href="{escape(url)}">View GitHub Actions run</a></p></div></div></body></html>"""
    (DIR / "report.html").write_text(html)
    # Never inject untrusted model output into GitHub workflow commands.
    summary = f"## AKSH Security Audit — {status}\n\n{timestamp}\n\n{totals}\n\nAI review: {ai_state}\n\n| Check | Status | Severity | Detail |\n|---|---|---|---|\n"
    summary += "".join("| " + " | ".join(str(r[k]).replace("|", "/").replace("\n", " ") for k in ("check", "status", "severity", "detail")) + " |\n" for r in rows)
    summary += "\n" + note + "\n"
    print(summary)
    if os.getenv("GITHUB_STEP_SUMMARY"):
        with open(os.environ["GITHUB_STEP_SUMMARY"], "a") as f:
            f.write(summary)
    return data


def mail():
    username = os.environ.get("TITAN_SMTP_USER", "").strip()
    password = os.environ.get("TITAN_SMTP_PASSWORD", "")
    if not username or not password:
        raise SystemExit("Titan SMTP secrets are missing")
    try:
        data = read_json("report.json")
        html = (DIR / "report.html").read_text()
        status = data["status"]
        plain = "\n".join([f"AKSH Systems | Security Audit — {status}", data["time"], str(data["counts"]), f"Scanner errors: {data['errors']}", f"AI: {data['ai_status']}", data["run_url"]])
    except (OSError, ValueError, KeyError):
        status = "INCOMPLETE"
        plain = "AKSH Systems | Security Audit did not generate a report. Review GitHub Actions run " + os.getenv("GITHUB_RUN_ID", "")
        html = "<h1>AKSH SYSTEMS | Security Audit incomplete</h1><p>" + escape(plain) + "</p>"
    msg = EmailMessage()
    msg["From"] = formataddr(("AKSH Systems | Security Operations", username))
    msg["To"] = RECIPIENT
    msg["Subject"] = f"[{status}] AKSH Systems | Security Audit"
    msg.set_content(plain)
    msg.add_alternative(html, subtype="html")
    try:
        with smtplib.SMTP_SSL("smtpout.secureserver.net", 465, timeout=20, context=ssl.create_default_context()) as smtp:
            smtp.login(username, password)
            if smtp.send_message(msg):
                raise smtplib.SMTPException("Recipient refused")
        print("Titan SMTP accepted security report.")
    except (OSError, smtplib.SMTPException) as error:
        raise SystemExit("Titan security report delivery failed: " + type(error).__name__) from None


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("mode", choices=["production", "report", "mail", "gate"])
    parser.add_argument("--deep", action="store_true")
    args = parser.parse_args()
    DIR.mkdir(parents=True, exist_ok=True)
    if args.mode == "production":
        (DIR / "production.json").write_text(json.dumps(production()))
    elif args.mode == "report":
        report(args.deep)
    elif args.mode == "mail":
        mail()
    else:
        data = read_json("report.json")
        if data["status"] == "ACTION REQUIRED":
            raise SystemExit("Audit requires review: high findings or incomplete checks")


if __name__ == "__main__":
    main()
