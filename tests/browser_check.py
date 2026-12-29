"""Browser check for Backpack Brief.

What it does, in order:
  1. Starts the app on this computer with "npm run dev" on port 3000.
  2. Opens the app in the real Chrome browser, at phone width (375 pixels).
  3. Runs four checks and prints PASS or FAIL for each one.
  4. Saves one screenshot in tmp/browser_check.png.
  5. Stops the app, even if something went wrong on the way.

How to run it, from the project folder:
  .venv/bin/python tests/browser_check.py

It never downloads a browser. It uses the Chrome already on this computer.
"""

import os
import signal
import socket
import subprocess
import sys
import tempfile
import time
import urllib.error
import urllib.request
from pathlib import Path
from urllib.parse import urlsplit

from playwright.sync_api import sync_playwright

PROJECT = Path(__file__).resolve().parent.parent
PORT = 3000
URL = f"http://localhost:{PORT}"
SCREENSHOT = PROJECT / "tmp" / "browser_check.png"
PHONE_WIDTH = 375
PHONE_HEIGHT = 812
START_WAIT_SECONDS = 90

# The only addresses that count as "this computer".
THIS_COMPUTER = {"localhost", "127.0.0.1", "::1"}
# Addresses that never leave the browser at all (built-in pages and inline data).
NOT_A_REQUEST = {"data", "blob", "about"}


def port_is_busy():
    """True if some program is already listening on port 3000."""
    for host in ("127.0.0.1", "::1"):
        family = socket.AF_INET6 if ":" in host else socket.AF_INET
        with socket.socket(family, socket.SOCK_STREAM) as s:
            s.settimeout(0.5)
            if s.connect_ex((host, PORT)) == 0:
                return True
    return False


def start_app(log):
    """Start "npm run dev" on port 3000. What it prints goes into the log file."""
    env = dict(os.environ, PORT=str(PORT))
    return subprocess.Popen(
        ["npm", "run", "dev"],
        cwd=PROJECT,
        env=env,
        stdout=log,
        stderr=subprocess.STDOUT,
        # Its own group, so stopping it also stops the programs npm starts.
        start_new_session=True,
    )


def wait_until_app_answers(app):
    """Wait for the app to answer. Returns "" when ready, or the reason it is not."""
    deadline = time.time() + START_WAIT_SECONDS
    while time.time() < deadline:
        if app.poll() is not None:
            return f"the app stopped by itself (exit code {app.returncode})"
        try:
            urllib.request.urlopen(URL, timeout=30)
            return ""
        except urllib.error.HTTPError:
            return ""  # It answered, even if with an error page. The checks decide.
        except OSError:
            time.sleep(0.5)  # Not listening yet. Try again.
    return f"the app did not answer on {URL} within {START_WAIT_SECONDS} seconds"


def stop_app(app):
    """Stop the app this check started, and everything it started."""
    if app.poll() is not None:
        return
    try:
        os.killpg(app.pid, signal.SIGTERM)
        app.wait(timeout=10)
    except subprocess.TimeoutExpired:
        os.killpg(app.pid, signal.SIGKILL)
        app.wait(timeout=10)
    except ProcessLookupError:
        pass


def what_the_app_printed(log):
    log.flush()
    log.seek(0)
    text = log.read().decode("utf-8", errors="replace").strip()
    return text or "(the app printed nothing)"


def is_other_address(url):
    """True if this address is somewhere other than this computer."""
    parts = urlsplit(url)
    if parts.scheme in NOT_A_REQUEST:
        return False
    return parts.hostname not in THIS_COMPUTER


def run_checks():
    """Open the app in Chrome and return a list of (name, passed, detail)."""
    errors = []           # Errors the browser showed.
    other_addresses = []  # Requests that went somewhere other than this computer.

    def on_console(message):
        if message.type == "error":
            errors.append(f"console error: {message.text}")

    def on_request(request):
        if is_other_address(request.url):
            other_addresses.append(request.url)

    def on_websocket(ws):
        if is_other_address(ws.url):
            other_addresses.append(ws.url)

    with sync_playwright() as p:
        # The Chrome already installed on this computer. Nothing is downloaded.
        browser = p.chromium.launch(channel="chrome", headless=True)
        try:
            page = browser.new_page(
                viewport={"width": PHONE_WIDTH, "height": PHONE_HEIGHT}
            )
            page.on("console", on_console)
            page.on("pageerror", lambda error: errors.append(f"page error: {error}"))
            page.on("request", on_request)
            page.on("websocket", on_websocket)

            response = page.goto(URL, wait_until="load")
            # Wait until the page has finished loading its scripts and data.
            page.wait_for_load_state("networkidle")
            if response is not None and response.status >= 400:
                errors.append(f"the page answered with status {response.status}")

            visible_text = page.inner_text("body")
            widths = page.evaluate(
                """() => ({
                    page: Math.max(
                        document.documentElement.scrollWidth,
                        document.body.scrollWidth
                    ),
                    screen: document.documentElement.clientWidth,
                })"""
            )

            SCREENSHOT.parent.mkdir(exist_ok=True)
            page.screenshot(path=str(SCREENSHOT), full_page=True)
        finally:
            browser.close()

    has_words = "Backpack Brief" in visible_text
    fits = widths["page"] <= widths["screen"]
    return [
        (
            'The page shows the words "Backpack Brief"',
            has_words,
            "found" if has_words else "not found in the visible text",
        ),
        (
            f"Nothing scrolls sideways at {PHONE_WIDTH} pixels wide",
            fits,
            f"page is {widths['page']} pixels wide, screen is {widths['screen']}",
        ),
        (
            "The browser shows no errors",
            not errors,
            "none" if not errors else "; ".join(errors),
        ),
        (
            "No request goes to any address other than this computer",
            not other_addresses,
            "none" if not other_addresses else "; ".join(sorted(set(other_addresses))),
        ),
    ]


def main():
    if port_is_busy():
        print(f"FAIL  Could not start: something is already using port {PORT}.")
        print("      Stop that program, then run this check again.")
        return 1

    # A temporary file that holds what the app prints. It is removed on its own.
    with tempfile.TemporaryFile() as log:
        app = start_app(log)
        try:
            problem = wait_until_app_answers(app)
            if problem:
                print(f"FAIL  The app did not start: {problem}.")
                print("----- What the app printed -----")
                print(what_the_app_printed(log))
                print("--------------------------------")
                return 1

            try:
                results = run_checks()
            except Exception as error:  # For example, Chrome is missing.
                print(f"FAIL  The browser check could not finish: {error}")
                print("----- What the app printed -----")
                print(what_the_app_printed(log))
                print("--------------------------------")
                return 1
        finally:
            stop_app(app)

    for name, passed, detail in results:
        print(f"{'PASS' if passed else 'FAIL'}  {name} ({detail})")
    print(f"Screenshot saved: {SCREENSHOT.relative_to(PROJECT)}")
    print("The app was stopped.")
    return 0 if all(passed for _, passed, _ in results) else 1


if __name__ == "__main__":
    sys.exit(main())
