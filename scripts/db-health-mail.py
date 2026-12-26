"""Branded database health reports sent from GitHub Actions via GoDaddy Titan."""
import argparse
from datetime import datetime
from email.message import EmailMessage
from email.utils import formataddr
from html import escape
import os
import smtplib
import ssl
from unittest.mock import patch
from zoneinfo import ZoneInfo

SMTP_HOST = "smtpout.secureserver.net"
SMTP_PORT = 465
RECIPIENT = "github@akshsystems.com"
ENDPOINT = "https://akshsystems.com/api/ready"
REPOSITORY = "AkshSystems/akshweb_frontend"


def report_from_env(env):
    passed = env.get("CHECK_OUTCOME") == "success" and env.get("DB_RESULT") == "PASS"
    simulated = env.get("DB_SIMULATED") == "true"
    return {
        "passed": passed,
        "simulated": simulated,
        "database": env.get("DB_STATUS") or "Not verified",
        "detail": env.get("DB_DETAIL") or "Check failed before reporting a result. Review the workflow logs.",
        "http": env.get("DB_HTTP") or "Unknown",
        "checked_at": env.get("DB_CHECKED_AT") or datetime.now(ZoneInfo("Asia/Kolkata")).strftime("%Y-%m-%d %H:%M:%S %Z"),
        "duration": env.get("DB_DURATION") or "Unknown",
        "trigger": env.get("GITHUB_EVENT_NAME") or "Unknown",
        "run_url": f"https://github.com/{REPOSITORY}/actions/runs/{env.get('GITHUB_RUN_ID', '')}",
    }


def build_message(report, sender):
    passed = report["passed"]
    simulated = report["simulated"]
    headline = "DATABASE HEALTHY" if passed else "DATABASE CHECK FAILED"
    if not passed and report["database"] == "Unreachable":
        headline = "DATABASE UNREACHABLE"
    if simulated:
        headline = "TEST ONLY — SIMULATED FAILURE"
    label = "PASS" if passed else "FAIL"
    color = "#176b45" if passed else "#ad1729"
    tint = "#eaf7ef" if passed else "#fff0f1"
    subject_prefix = "[TEST ONLY]" if simulated else f"[{label}]"
    subject = f"{subject_prefix} AKSH Systems | Supabase Database Health"
    rows = [
        ("Environment", "Production (simulation)" if simulated else "Production (akshsystems.com)"),
        ("Database", "Supabase PostgreSQL"),
        ("Reachability", report["database"]),
        ("HTTP status", report["http"]),
        ("Checked at (IST)", report["checked_at"]),
        ("Check duration", report["duration"]),
        ("Trigger", report["trigger"]),
        ("Details", report["detail"]),
        ("Endpoint", ENDPOINT),
    ]
    msg = EmailMessage()
    msg["From"] = formataddr(("AKSH Systems | Infrastructure Monitoring", sender))
    msg["To"] = RECIPIENT
    msg["Subject"] = subject
    msg.set_content(
        "AKSH SYSTEMS | Infrastructure Monitoring\n\n"
        + headline + "\n\n"
        + "\n".join(f"{key}: {value}" for key, value in rows)
        + "\n\nView workflow: " + report["run_url"]
        + "\n\nAutomated read-only database health report.\n"
    )
    table = "".join(
        f'<tr><td style="padding:12px 16px;border-bottom:1px solid #e5e7eb;color:#5b6472;font-size:13px;vertical-align:top">{escape(key)}</td>'
        f'<td style="padding:12px 16px;border-bottom:1px solid #e5e7eb;color:#18212f;font-weight:600;font-size:13px;word-break:break-word">{escape(str(value))}</td></tr>'
        for key, value in rows
    )
    run_url = escape(report["run_url"], quote=True)
    subtitle = ("This is a controlled notification test. No production database outage was created."
                if simulated else ("The production API confirmed a successful database query."
                                   if passed else "The readiness check did not confirm database connectivity. Review the details below."))
    html = f"""<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>{escape(subject)}</title></head>
<body style="margin:0;background:#f3f5f7;color:#18212f;font-family:Arial,Helvetica,sans-serif">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f3f5f7"><tr><td align="center" style="padding:24px 10px">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px;background:#ffffff;border:1px solid #e2e6eb;border-radius:12px;overflow:hidden">
<tr><td style="background:#151923;border-top:5px solid #de1729;padding:24px 28px"><span style="font-size:24px;font-weight:800;color:#ffffff;letter-spacing:0.4px"><span style="color:#ff4855">AKSH</span> SYSTEMS</span><br><span style="font-size:12px;color:#cbd2de">Infrastructure Monitoring</span></td></tr>
<tr><td style="padding:26px 28px 12px"><h1 style="margin:0 0 12px;font-size:23px;line-height:1.3">Database Health Report</h1>
<div style="padding:18px;background:{tint};border-left:5px solid {color};border-radius:6px"><p style="font-size:12px;font-weight:bold;color:{color};margin:0 0 8px">{label}</p><p style="font-size:19px;font-weight:bold;color:{color};margin:0">{escape(headline)}</p><p style="font-size:13px;line-height:1.55;color:#374151;margin:8px 0 0">{escape(subtitle)}</p></div></td></tr>
<tr><td style="padding:12px 28px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #e5e7eb;border-radius:8px">{table}</table></td></tr>
<tr><td style="padding:12px 28px 28px"><a href="{run_url}" style="display:inline-block;background:#d71529;color:#ffffff;text-decoration:none;font-weight:bold;font-size:14px;padding:13px 20px;border-radius:6px">View GitHub Actions run</a></td></tr>
<tr><td style="padding:20px 28px;background:#f7f8fa;color:#5b6472;border-top:1px solid #e5e7eb;font-size:12px;line-height:1.6">Automated read-only database health report from AKSH Systems.<br>Scheduled daily at 8:47 AM IST. <a href="https://akshsystems.com" style="color:#ad1729">akshsystems.com</a></td></tr>
</table></td></tr></table></body></html>"""
    msg.add_alternative(html, subtype="html")
    return msg


def send_message(msg, username, password):
    # SSL/TLS verifies the SMTP server certificate; never log credentials or SMTP payload.
    with smtplib.SMTP_SSL(SMTP_HOST, SMTP_PORT, timeout=20, context=ssl.create_default_context()) as smtp:
        smtp.login(username, password)
        rejected = smtp.send_message(msg, from_addr=username, to_addrs=[RECIPIENT])
        if rejected:
            raise smtplib.SMTPRecipientsRefused(rejected)


def self_test():
    sender = "fixture@example.invalid"
    for passed, simulated, database in [(True, False, "Reachable"), (False, False, "Unreachable"), (False, False, "Not verified"), (False, True, "Simulated unreachable")]:
        env = {"CHECK_OUTCOME": "success" if passed else "failure", "DB_RESULT": "PASS" if passed else "FAIL",
               "DB_SIMULATED": "true" if simulated else "false", "DB_STATUS": database,
               "DB_DETAIL": "<test>", "GITHUB_RUN_ID": "1234"}
        msg = build_message(report_from_env(env), sender)
        assert msg["To"] == RECIPIENT
        assert msg.is_multipart()
        assert ("[PASS]" if passed else "[TEST ONLY]" if simulated else "[FAIL]") in msg["Subject"]
        assert database in msg.get_body(preferencelist=("plain",)).get_content()
        assert "&lt;test&gt;" in msg.get_body(preferencelist=("html",)).get_content()
        with patch("smtplib.SMTP_SSL") as mock_smtp:
            smtp = mock_smtp.return_value.__enter__.return_value
            smtp.send_message.return_value = {}
            send_message(msg, sender, "fixture-only")
            mock_smtp.assert_called_once()
            smtp.login.assert_called_once_with(sender, "fixture-only")
            smtp.send_message.assert_called_once_with(msg, from_addr=sender, to_addrs=[RECIPIENT])
    print("PASS: success, failure, unknown and simulated report formats; mocked TLS SMTP delivery.")


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--self-test", action="store_true")
    args = parser.parse_args()
    if args.self_test:
        self_test()
        return 0
    username = os.environ.get("TITAN_SMTP_USER", "").strip()
    password = os.environ.get("TITAN_SMTP_PASSWORD", "")
    if not username or not password:
        print("::error title=Titan SMTP not configured::Add TITAN_SMTP_USER and TITAN_SMTP_PASSWORD to repository Actions secrets.")
        return 1
    try:
        send_message(build_message(report_from_env(os.environ), username), username, password)
    except (smtplib.SMTPException, OSError, ValueError) as error:
        code = getattr(error, "smtp_code", None)
        suffix = f" (SMTP {code})" if isinstance(code, int) else ""
        print(f"::error title=Titan notification failed::{type(error).__name__}{suffix}. Check Titan SMTP access, credentials and hosting connectivity.")
        return 1
    print("Titan SMTP accepted the branded health report for github@akshsystems.com.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
