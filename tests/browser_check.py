"""Browser check for Backpack Brief.

What it does, in order:
  1. Starts the app on this computer with "npm run dev" on port 3000.
  2. Opens the app in the real Chrome browser, at phone width (375 pixels).
  3. Runs four checks on the whole page, then the on-screen checks of
     each task that changed what the visitor sees (so far: Task 10, the
     family section, and Task 11, the "Load sample newsletters" button
     and the week). Prints PASS or FAIL for each one.
  4. Saves one screenshot in tmp/browser_check.png.
  5. Stops the app, even if something went wrong on the way.

Task 28, try 2: one earlier line was brought up to date, with a note
beside it that says what it was before. The Task 24 line "the paragraph
under "Signing in and your privacy" shows exactly the approved words"
is now a Task 28 line: signed out, the two paragraphs under that
heading are read from the real page and compared with the two approved
paragraphs of Task 28 in work/tasks.md, character for character. No
other check changed.

Task 28, try 3: the first full run on this branch showed that two
Task 27 lines ("signed out, the page shows no heading "Your saved
copy" ..." and "... the page still shows nothing of the saved copy")
searched the whole page for the names of the three buttons. The
owner's privacy text now names them for every visitor. Those two lines
now take the two privacy paragraphs out first, each only when it is
exactly the approved words of Task 28; the rest of the page is
searched as before (see on_page_now). The Task 28 line also looks for
the try 2 sentence "are not sent anywhere until you click".

Task 27, try 2: a block of checks, saved_copy_checks, for the three
buttons of the saved copy. It runs signed out, after the Task 23 block
and before the sign-in block, and never signs up or signs in, so it
never sees or clicks the three buttons. It shows that signed out the
heading "Your saved copy", the three buttons and the note are not on
the page, and that opening the page, loading the samples, changing the
family, checking a box and changing the week send no request to the
saved-copy route. Its last line makes one made-up request for the
route's address that the browser answers itself, to show that the list
of requests would hold one. No earlier check changed.

Sign-in branch check (December 29, 2026; not a task and not a try): a
ninth block of checks, sign_in_checks, for the optional sign-in with
Clerk on the branch clerk-sign-in. It never signs up and never signs
in, and types nothing into Clerk's window: it clicks "Sign up", reads
what opened, and closes it. It writes down every request that leaves
this computer, as names only (host, path, method, the names of headers,
cookies and fields), and prints them as a table after the PASS and FAIL
lines. The name of the owner's Clerk account and anything that could be
a key or a token are never printed.
Earlier checks changed in this check, by the owner's order, each with a
note beside it that says what it was before:
  - "No request goes to any address other than this computer" is now
    "Requests go only to this computer and Clerk's addresses";
  - on_request and on_websocket in run_checks, and watch(tab) in the
    Task 16 check, leave requests to Clerk's addresses out of
    requests_seen, so the task checks that say "sends nothing to a
    server" still speak about what the app itself does. Clerk's
    requests are counted and searched in sign_in_checks instead.
NOTE (December 29, 2026, browser run): the new block sign_in_checks was
run on its own and passed. The whole file could not run on this branch:
the wait for a quiet network after the first load never ends, because
Clerk leaves four requests open. That wait is from before this branch
and was not changed. See work/test-report.md.

Task 23, try 3: an eighth block of checks, for the new words of eight
messages. It starts from an empty browser storage and uses "Load sample
newsletters", the checkboxes and the family section. For message 8 it
puts two made-up items with no date into the browser storage. For
messages 3, 5 and 14 it makes the save function of this one test page
refuse every save, as a stand-in for a full storage; a reload takes
that away again. Messages 11 and 12 are not read on screen, because no
click on the page makes them show. No earlier check changed.

Task 16, try 1: a seventh block of checks, for the to-do list with
checkboxes. It starts from an empty browser storage and uses "Load
sample newsletters", the two arrows, the checkboxes and the family
section. For "close the browser tab, open the page again" it opens the
app in a second tab of the same browser, checks a box there, closes
that tab, and opens the app in a third tab. Its last checks put a
made-up family and made-up items with no tag and no mark into the
browser storage. The screenshot is now taken once more, with a checked
to-do on screen.
Earlier checks brought up to date in Task 16, each with a note beside
it that says what it was before:
  - nothing_built_ahead (Tasks 13, 14 and 15) wanted 0 checkboxes
    anywhere on the page; it now wants 0 checkboxes outside the to-do
    section, counted by the new helper checkboxes_outside_todo. The
    Task 15 one still also wants 0 on the whole page, because its
    made-up items need no action. Everything else they count is as
    before.
  - run_checks opens the page in a browser context made by hand, with
    the same phone-size screen, so that a second and a third tab can
    share the browser storage.

Task 15, try 1: a sixth block of checks, for the Reminders section and
the labels "Only if" and "Not applicable". It starts from an empty
browser storage and uses "Load sample newsletters", the two arrows and
the family section. Its last checks put a made-up family and made-up
items with no tag and no mark into the browser storage and then change
one child's color in the family section, so the page works the marks
out itself; a label typed into the page would show. The screenshot is
now taken once more, with that made-up week and its Reminders on screen.
Earlier checks brought up to date in Task 15, each with a note beside
it that says what it was before:
  - items_under (Tasks 11 to 14) now reads through items_in_list, which
    also reads the Reminders list, and reads the two marked labels apart
    from the other lines of an item, the way it reads a tag and a flag;
  - expected_under and shown (Task 13) now also compare the labels an
    item shows with what is saved for it, and the made-up drum day of
    Task 13 is expected to show "Not applicable";
  - no_date_items_under_no_day (Task 12) wants the two undated items
    nowhere in the week section; before, nowhere on the page;
  - nothing_built_ahead (Task 14) no longer counts the words "Not
    applicable", "Only if" and "Reminders"; it still counts checkboxes,
    paste boxes and passcode boxes, and now the words "Clear the app".

Task 14, try 1: a fifth block of checks, for the conflict flag. It
starts from an empty browser storage and uses "Load sample newsletters",
the two arrows and the family section. Its last checks put a made-up
family and made-up items with no tag and no conflict into the browser
storage and then change one child's color in the family section, so the
page works the tags and the conflicts out itself; a flag typed into the
page would show. The screenshot is now taken once more, with the two
flags of the week of January 11 on screen.
One earlier helper was brought up to date in Task 14, with a note
beside it: items_under (used by the checks of Tasks 11, 12 and 13) now
reads a marked conflict flag apart from the other lines of an item, the
way it already reads a child tag. Before, the flag line was counted as
"a line nobody expects" next to the source name, so seven checks of
Tasks 11 to 13 failed on the two flagged items. What those checks
expect of the title, the source, the time, the tags and the sentence is
unchanged.

Task 13, try 1: a fourth block of checks, for the child tag in the
child's color and the original sentence on every item, and for the
owner's extra check (a week that crosses New Year shows both years).
It starts from an empty browser storage and uses "Load sample
newsletters", the two arrows and the family section. Its last checks
put a made-up family and made-up items into the browser storage, the
way the Task 10 check does, to see that no name or color is typed into
the page. The screenshot is now taken once more, with the tags and the
sentences of the week of January 11 on screen.
Three earlier helpers were brought up to date in Task 13, because an
item now shows more than its title and its source. Each has a note
beside it that says what it was before:
  - lines_on (Tasks 11 and 12) reads the title and the source of an
    item apart from its time, its tags and its sentence;
  - early_release_once (Task 11) no longer counts the early release's
    own sentence as a second early release;
  - week_words (Task 12) writes both years for a week that crosses New
    Year, by the owner's ruling of December 29, 2026.

Task 12, try 1: a third block of checks, for the previous and next week
arrows. It starts from an empty browser storage, clicks "Load sample
newsletters" and the two arrows only, and reads the screen and what is
saved. It also checks the owner's two extra points: the sample button
opens the week of January 11, 2027, and the week on screen is still
there after a reload. The screenshot is now taken once more, with the
week of January 18 and the arrows on screen. No earlier check changed.

Task 11, try 1: the app is started with ANTHROPIC_API_KEY set to empty,
so the sample button is seen working with no key. The Task 11 checks
start from an empty browser storage, click "Load sample newsletters"
only, and read both the screen and what is saved. The screenshot is now
taken with the sample week on screen. One Task 10 check was changed for
the owner's Task 11 ruling (choice (a)); see the note above
other_parts_kept_then_remove.

Task 10, try 2 (the owner's three changes): the color list holds exactly
six names, the same color twice is refused in the add form and in the
change form, and "Remove" asks first. The checks that remove a child now
click "Yes, remove" after "Remove", because the page asks first.

It uses made-up children only. It never types a passcode, never sends a
paste to the AI, and opens no address other than this computer.

How to run it, from the project folder:
  .venv/bin/python tests/browser_check.py

It never downloads a browser. It uses the Chrome already on this computer.
"""

import json
import os
import re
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
    # Task 11: the AI key is set to empty for the app this check starts.
    # Next.js does not replace a setting that is already there with the
    # one from the settings file, so the app runs with no key. Nothing
    # here opens or prints the settings file.
    env = dict(os.environ, PORT=str(PORT), ANTHROPIC_API_KEY="")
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


# ---------------------------------------------------------------------
# Sign-in branch check (December 29, 2026): Clerk's addresses.
# ---------------------------------------------------------------------

# How a host is taken to be Clerk's: by its name only. The names come
# from the installed Clerk package, which names them in its own code:
#   - <name>.clerk.accounts.dev and <name>.accounts.dev: the address
#     Clerk gives to one test account (the owner's is never written here);
#   - clerk.com and names under it (for example img.clerk.com);
#   - clerk-telemetry.com: Clerk's usage reports. The app turns these
#     off, so a request there is still a finding of its own.
# Any other host is not Clerk's, whoever loads it.
CLERK_HOST = re.compile(
    r"(^|\.)accounts\.dev$|(^|\.)clerk\.com$|(^|\.)clerk-telemetry\.com$"
)
CLERK_TELEMETRY_HOST = re.compile(r"(^|\.)clerk-telemetry\.com$")
# The shape of a Clerk publishable key. A pattern, not a key.
PUBLISHABLE_SHAPE = re.compile(r"pk_(test|live)_[A-Za-z0-9+=_-]+")
# A long run of letters and digits: an id, a token or a key. Never printed.
LONG_VALUE = re.compile(r"[A-Za-z0-9_+=-]{24,}")
# Values that are plain enough to print: a short number, a date, a
# version, yes or no.
PLAIN_VALUE = re.compile(r"^(\d{1,6}|\d{4}-\d{2}-\d{2}|\d+(\.\d+){1,3}|true|false)$")

# The table of what was sent away from this computer. main() prints it
# after the PASS and FAIL lines. It holds names only, never a value
# that could be a key, a token or the name of the owner's Clerk account.
SENT_TABLE = []


def is_clerk_address(url):
    """True if this address is on a host that is Clerk's, judged by its name."""
    parts = urlsplit(url)
    if parts.scheme in NOT_A_REQUEST or not parts.hostname:
        return False
    return bool(CLERK_HOST.search(parts.hostname))


def masked_host(host):
    """The host with the name of the owner's Clerk account left out."""
    host = host or "(no host)"
    if host.endswith(".clerk.accounts.dev"):
        return "[instance].clerk.accounts.dev"
    # Clerk's "protect" service puts a long label in front of its name.
    # It may point to one account or one visit, so it is left out too.
    if host.endswith(".client.protect.clerk.com"):
        return "[label].client.protect.clerk.com"
    if host.endswith(".accounts.dev"):
        return "[instance].accounts.dev"
    return host


def masked_cookie(name):
    """A cookie's name. Clerk adds a short ending made from the account's
    publishable key to some names; that ending is left out."""
    return re.sub(r"^(__clerk_db_jwt|__client_uat|__session|__refresh)_[A-Za-z0-9_-]{6,}$",
                  r"\1_[ending]", name)


def masked_path(path):
    """The path with anything that could be a key, a token or an id left out."""
    path = PUBLISHABLE_SHAPE.sub("[publishable key]", path or "/")
    return LONG_VALUE.sub("[long value]", path)


def value_shape(value):
    """What kind of value this is, without printing one that could be private."""
    if PLAIN_VALUE.match(value):
        return value
    if PUBLISHABLE_SHAPE.search(value):
        return "[publishable key]"
    if "localhost" in value or "127.0.0.1" in value:
        return "[an address of this app]"
    return f"[value, {len(value)} characters]"


def field_names(text):
    """The names of the fields in a request body. Never the values."""
    if not text:
        return []
    try:
        data = json.loads(text)
        if isinstance(data, dict):
            return sorted(str(name) for name in data)
        return [f"[a list of {len(data)}]"] if isinstance(data, list) else ["[one value]"]
    except ValueError:
        pass
    from urllib.parse import parse_qsl
    pairs = parse_qsl(text, keep_blank_values=True)
    if pairs and all(re.match(r"^[A-Za-z0-9_.\[\]-]{1,60}$", name) for name, _ in pairs):
        return sorted({name for name, _ in pairs})
    return [f"[a body of {len(text)} characters that is not a list of fields]"]


def sent_record(stage, method, url, kind, headers=None, body=None):
    """One request that left this computer, as names only, plus the text to search."""
    from urllib.parse import parse_qsl, unquote_plus
    parts = urlsplit(url)
    headers = headers or {}
    cookie_names = sorted({
        masked_cookie(piece.split("=", 1)[0].strip())
        for piece in headers.get("cookie", "").split(";") if piece.strip()
    })
    query = sorted({
        f"{name}={value_shape(value)}"
        for name, value in parse_qsl(parts.query, keep_blank_values=True)
    })
    body = body or ""
    return {
        "stage": stage,
        "host": masked_host(parts.hostname),
        "clerk": is_clerk_address(url),
        "telemetry": bool(CLERK_TELEMETRY_HOST.search(parts.hostname or "")),
        "method": method,
        "kind": kind,
        "path": masked_path(parts.path),
        "query": query,
        "headers": sorted(name for name in headers if not name.startswith(":")),
        "cookies": cookie_names,
        "body": field_names(body),
        # Kept in memory for the search only. Never printed.
        "text": "\n".join(
            [url, unquote_plus(url), body, unquote_plus(body)]
            + [str(value) for value in headers.values()]
            + [unquote_plus(str(value)) for value in headers.values()]
        ),
    }


def words_found_in(text, long_words, names):
    """Which of the app's own words are in this text. Returns the words found."""
    found = []
    lower = text.lower()
    for words in long_words:
        if words.lower() in lower:
            found.append(words)
    for name in names:
        # A name counts only as a whole word, with its capital letter, so
        # three letters in the middle of a long token do not count.
        if re.search(rf"(?<![A-Za-z0-9]){re.escape(name)}(?![A-Za-z0-9])", text):
            found.append(name)
    return found


# ---------------------------------------------------------------------
# The wait for a quiet network. Changed in Task 24, try 1 (December 29,
# 2026), with the owner's written yes: "it leaves out requests to
# Clerk's addresses only".
# Before, every place below wrote page.wait_for_load_state("networkidle"),
# the browser's own wait: it ends when no request at all has been open
# for half a second. On the branch clerk-sign-in that never happens,
# because Clerk leaves four of its own requests open. Now every such
# place calls wait_for_quiet_network. It ends when no request to this
# computer, or to any host that is not Clerk's, has been open for half
# a second. A request to any other host still counts, and the wait
# still fails after the same time as before (5 seconds, or 30 where the
# browser's own limit was still 30).
# ---------------------------------------------------------------------

QUIET_SECONDS = 0.5
NETWORK_WATCH = {}  # One entry for each browser tab that is watched.


def watch_network(page):
    """Start writing down which requests of this tab are still open."""
    if page in NETWORK_WATCH:
        return
    state = {"open": {}, "last": time.time()}
    NETWORK_WATCH[page] = state

    def started(request):
        if urlsplit(request.url).scheme in NOT_A_REQUEST:
            return
        if is_clerk_address(request.url):
            return  # The one thing this wait leaves out.
        state["open"][request] = request.url
        state["last"] = time.time()

    def ended(request):
        if request in state["open"]:
            del state["open"][request]
            state["last"] = time.time()

    page.on("request", started)
    page.on("requestfinished", ended)
    page.on("requestfailed", ended)


def wait_for_quiet_network(page, timeout_ms=5000):
    """Wait until no request, Clerk's left out, has been open for half a second."""
    watch_network(page)
    state = NETWORK_WATCH[page]
    deadline = time.time() + timeout_ms / 1000
    while True:
        if not state["open"] and time.time() - state["last"] >= QUIET_SECONDS:
            return
        if time.time() > deadline:
            still = sorted({
                f"{masked_host(urlsplit(url).hostname)}{masked_path(urlsplit(url).path)}"
                for url in state["open"].values()
            })
            raise TimeoutError(
                f"Timeout {timeout_ms}ms exceeded while waiting for a quiet network; "
                f"still open: {still or 'none (requests kept starting)'}"
            )
        page.wait_for_timeout(100)


# ---------------------------------------------------------------------
# Task 10: the family section. Made-up children only.
# ---------------------------------------------------------------------

STORAGE_KEY = "backpack-brief-data"
CHILD_ONE = {"name": "Juno", "grade": "Kindergarten", "saved_grade": "K",
             "school": "Birch Lane School"}
CHILD_TWO = {"name": "Milo", "grade": "5th grade", "saved_grade": "5",
             "school": "Stone Bridge School", "color": "Blue",
             "saved_color": "#1D4ED8"}
CHILD_THREE = {"name": "Zed", "grade": "3rd grade", "saved_grade": "3",
               "school": "Far Meadow School", "color": "Green",
               "saved_color": "#15803D"}
SIX_COLORS = ["Teal", "Purple", "Blue", "Green", "Pink", "Brown"]
ALL_GRADES = ["Kindergarten", "1st grade", "2nd grade", "3rd grade",
              "4th grade", "5th grade", "6th grade", "7th grade",
              "8th grade", "9th grade", "10th grade", "11th grade",
              "12th grade"]


def hex_to_rgb(color):
    """ "#1D4ED8" becomes "rgb(29, 78, 216)", the way the browser writes it."""
    color = color.lstrip("#")
    return "rgb({}, {}, {})".format(*(int(color[i:i + 2], 16) for i in (0, 2, 4)))


def family_checks(page):
    """The on-screen checks for Task 10. Returns a list of (name, passed, detail)."""
    results = []

    def step(name, check):
        """Run one check. A crash in a check is a FAIL, not the end of the run."""
        try:
            passed, detail = check()
        except Exception as error:
            first_line = str(error).strip().splitlines()[0] if str(error).strip() else repr(error)
            passed, detail = False, f"could not finish: {first_line}"
        results.append((f"Task 10: {name}", bool(passed), detail))

    def add_form():
        return page.get_by_role("form", name="Add a child")

    def rows():
        """The children on screen: one text per child, lines joined with " / "."""
        items = page.get_by_role("list", name="Children").get_by_role("listitem")
        return [
            " / ".join(part.strip() for part in text.splitlines() if part.strip())
            for text in items.all_inner_texts()
        ]

    def row(name):
        return (
            page.get_by_role("list", name="Children")
            .get_by_role("listitem")
            .filter(has_text=name)
        )

    def dot_color(name):
        """The color of the round dot beside a child, as the browser shows it."""
        return row(name).locator('span[aria-hidden="true"]').first.evaluate(
            "el => getComputedStyle(el).backgroundColor"
        )

    def saved():
        text = page.evaluate("key => window.localStorage.getItem(key)", STORAGE_KEY)
        return None if text is None else json.loads(text)

    def widths():
        return page.evaluate(
            """() => ({
                page: Math.max(
                    document.documentElement.scrollWidth,
                    document.body.scrollWidth
                ),
                screen: document.documentElement.clientWidth,
            })"""
        )

    def reload():
        page.reload(wait_until="load")
        wait_for_quiet_network(page)
        page.get_by_role("form", name="Add a child").wait_for()

    colors = {}

    # ----- Before anything is added -----

    def heading_and_empty():
        page.get_by_role("heading", name="Family", exact=True).wait_for()
        page.get_by_text("No children yet. Add your first child below.").wait_for()
        return True, 'heading "Family" and "No children yet. Add your first child below."'

    step("the family section shows, with no children at the start", heading_and_empty)

    def kindergarten_in_list():
        options = [
            text.strip()
            for text in add_form().get_by_label("Grade").locator("option").all_inner_texts()
        ]
        grades = [text for text in options if text in ALL_GRADES]
        return (
            "Kindergarten" in options and grades == ALL_GRADES,
            "the grade list holds: " + ", ".join(options),
        )

    step("Kindergarten can be chosen as a grade (Done means 5)", kindergarten_in_list)

    def empty_form_refused():
        add_form().get_by_role("button", name="Add child").click()
        message = add_form().get_by_role("alert").inner_text().strip()
        nothing_added = page.get_by_role("list", name="Children").count() == 0
        return (
            nothing_added and message != "",
            f'message "{message}", children on screen: '
            f'{"none" if nothing_added else "some"}',
        )

    step("an empty form adds no child and shows a message", empty_form_refused)

    def six_colors_in_add_form():
        options = [
            text.strip()
            for text in add_form().get_by_label("Color").locator("option").all_inner_texts()
        ]
        return options == SIX_COLORS, "the color list holds: " + ", ".join(options)

    step(
        "the color list in the add form holds exactly Teal, Purple, Blue, Green, "
        "Pink, Brown, with no Red and no Orange (owner change 2)",
        six_colors_in_add_form,
    )

    # ----- Done means 1: add a child -----

    def add_first():
        form = add_form()
        form.get_by_label("Name").fill(CHILD_ONE["name"])
        form.get_by_label("Grade").select_option(label=CHILD_ONE["grade"])
        form.get_by_label("School").fill(CHILD_ONE["school"])
        colors["one_value"] = form.get_by_label("Color").input_value()
        colors["one_name"] = form.get_by_label("Color").locator("option:checked").inner_text().strip()
        form.get_by_role("button", name="Add child").click()
        row(CHILD_ONE["name"]).wait_for()
        text = rows()[0]
        dot = dot_color(CHILD_ONE["name"])
        ok = (
            len(rows()) == 1
            and CHILD_ONE["name"] in text
            and CHILD_ONE["grade"] in text
            and CHILD_ONE["school"] in text
            and f"Color: {colors['one_name']}" in text
            and dot == hex_to_rgb(colors["one_value"])
        )
        return ok, f"list shows: {text}; dot color {dot}"

    step(
        "a child added with a name, a grade, a school and a color shows in the list "
        "(Done means 1)",
        add_first,
    )

    # ----- Done means 2: a second child with a different color -----

    def add_second():
        form = add_form()
        start_color = form.get_by_label("Color").input_value()
        form.get_by_label("Name").fill(CHILD_TWO["name"])
        form.get_by_label("Grade").select_option(label=CHILD_TWO["grade"])
        form.get_by_label("School").fill(CHILD_TWO["school"])
        form.get_by_label("Color").select_option(label=CHILD_TWO["color"])
        form.get_by_role("button", name="Add child").click()
        row(CHILD_TWO["name"]).wait_for()
        all_rows = rows()
        dot_one = dot_color(CHILD_ONE["name"])
        dot_two = dot_color(CHILD_TWO["name"])
        ok = (
            len(all_rows) == 2
            and CHILD_ONE["name"] in all_rows[0]
            and CHILD_TWO["name"] in all_rows[1]
            and CHILD_TWO["grade"] in all_rows[1]
            and CHILD_TWO["school"] in all_rows[1]
            and f"Color: {CHILD_TWO['color']}" in all_rows[1]
            and dot_two == hex_to_rgb(CHILD_TWO["saved_color"])
            and dot_one != dot_two
            and start_color.lower() != colors["one_value"].lower()
        )
        return ok, (
            f"list shows: {' ; '.join(all_rows)}; dot colors {dot_one} and {dot_two}; "
            f"the form started the second child on {start_color}, "
            f"the first child has {colors['one_value']}"
        )

    step("a second child with a different color shows in the list (Done means 2)", add_second)

    # ----- Done means 3, first half: change a grade -----

    def change_grade():
        page.get_by_role("button", name=f"Change {CHILD_TWO['name']}").click()
        form = page.get_by_role("form", name=f"Change {CHILD_TWO['name']}")
        form.get_by_label("Grade").select_option(label="6th grade")
        form.get_by_role("button", name="Save changes").click()
        row(CHILD_TWO["name"]).get_by_text("6th grade").wait_for()
        all_rows = rows()
        ok = (
            len(all_rows) == 2
            and "6th grade" in all_rows[1]
            and "5th grade" not in all_rows[1]
            and CHILD_TWO["school"] in all_rows[1]
            and f"Color: {CHILD_TWO['color']}" in all_rows[1]
            and CHILD_ONE["grade"] in all_rows[0]
        )
        return ok, f"list shows: {' ; '.join(all_rows)}"

    step("a child's grade can be changed, and nothing else changes (Done means 3)", change_grade)

    # ----- Done means 4: still there after a reload -----

    def after_reload():
        before = rows()
        reload()
        row(CHILD_TWO["name"]).wait_for()
        after = rows()
        data = saved()
        children = data["children"] if data else None
        expected = [
            {"name": CHILD_ONE["name"], "grade": CHILD_ONE["saved_grade"],
             "school": CHILD_ONE["school"], "color": colors["one_value"]},
            {"name": CHILD_TWO["name"], "grade": "6",
             "school": CHILD_TWO["school"], "color": CHILD_TWO["saved_color"]},
        ]
        names = page.evaluate("() => Object.keys(window.localStorage)")
        ok = (
            after == before
            and len(after) == 2
            and children == expected
            and dot_color(CHILD_TWO["name"]) == hex_to_rgb(CHILD_TWO["saved_color"])
        )
        return ok, (
            f"after the reload the list shows: {' ; '.join(after)}; "
            f"saved in the browser under {names}: {json.dumps(children)}"
        )

    step("after a reload both children are still there, the same (Done means 4)", after_reload)

    def take_screenshot():
        SCREENSHOT.parent.mkdir(exist_ok=True)
        page.screenshot(path=str(SCREENSHOT), full_page=True)
        return True, "taken with two children in the list"

    step("screenshot", take_screenshot)

    def fits_with_children():
        list_widths = widths()
        page.get_by_role("button", name=f"Change {CHILD_ONE['name']}").click()
        page.get_by_role("form", name=f"Change {CHILD_ONE['name']}").wait_for()
        form_widths = widths()
        form = page.get_by_role("form", name=f"Change {CHILD_ONE['name']}")
        form.get_by_label("Grade").select_option(label="12th grade")
        form.get_by_role("button", name="Cancel").click()
        row(CHILD_ONE["name"]).get_by_text("Kindergarten").wait_for()
        ok = (
            list_widths["page"] <= list_widths["screen"]
            and form_widths["page"] <= form_widths["screen"]
            and CHILD_ONE["grade"] in rows()[0]
        )
        return ok, (
            f"with the list: page {list_widths['page']}, screen {list_widths['screen']}; "
            f"with a change form open: page {form_widths['page']}, "
            f"screen {form_widths['screen']}; after Cancel the list shows: {rows()[0]}"
        )

    step(
        f"nothing scrolls sideways at {PHONE_WIDTH} pixels wide with two children "
        "and with a change form open, and Cancel changes nothing",
        fits_with_children,
    )

    # ----- Owner change 1: the same color twice is refused -----

    def saved_children():
        data = saved()
        return data["children"] if data else None

    def same_color_refused_on_add():
        form = add_form()
        form.get_by_label("Name").fill(CHILD_THREE["name"])
        form.get_by_label("Grade").select_option(label=CHILD_THREE["grade"])
        form.get_by_label("School").fill(CHILD_THREE["school"])
        seen = []
        ok = True
        # Once with the first child's color, once with the second child's.
        for other, color in ((CHILD_ONE["name"], colors["one_name"]),
                             (CHILD_TWO["name"], CHILD_TWO["color"])):
            form.get_by_label("Color").select_option(label=color)
            form.get_by_role("button", name="Add child").click()
            form.get_by_role("alert").filter(has_text=other).wait_for()
            message = form.get_by_role("alert").inner_text().strip()
            seen.append(f'"{message}"')
            ok = ok and other in message and color in message
        still_typed = form.get_by_label("Name").input_value() == CHILD_THREE["name"]
        fits = widths()
        ok = (
            ok
            and len(rows()) == 2
            and len(saved_children()) == 2
            and still_typed
            and fits["page"] <= fits["screen"]
        )
        return ok, (
            f"messages {' and '.join(seen)}; children on screen: {len(rows())}; "
            f"saved children: {len(saved_children())}; the form still holds what was "
            f"typed: {'yes' if still_typed else 'no'}; with the message showing: "
            f"page {fits['page']}, screen {fits['screen']}"
        )

    step(
        "a third child with a color another child has is refused with a plain "
        "message, and nothing is saved (owner change 1, add form)",
        same_color_refused_on_add,
    )

    def free_color_then_added():
        form = add_form()
        form.get_by_label("Color").select_option(label=CHILD_THREE["color"])
        form.get_by_role("button", name="Add child").click()
        row(CHILD_THREE["name"]).wait_for()
        all_rows = rows()
        message_gone = form.get_by_role("alert").count() == 0
        children = saved_children()
        ok = (
            len(all_rows) == 3
            and f"Color: {CHILD_THREE['color']}" in all_rows[2]
            and message_gone
            and [child["color"] for child in children]
            == [colors["one_value"], CHILD_TWO["saved_color"], CHILD_THREE["saved_color"]]
        )
        return ok, (
            f"list shows: {' ; '.join(all_rows)}; message gone: "
            f"{'yes' if message_gone else 'no'}; saved colors: "
            f"{[child['color'] for child in children]}"
        )

    step(
        "the same child with a free color is then added, and the message is gone",
        free_color_then_added,
    )

    def same_color_refused_on_change():
        page.get_by_role("button", name=f"Change {CHILD_TWO['name']}", exact=True).click()
        form = page.get_by_role("form", name=f"Change {CHILD_TWO['name']}")
        options = [
            text.strip()
            for text in form.get_by_label("Color").locator("option").all_inner_texts()
        ]
        form.get_by_label("Color").select_option(label=colors["one_name"])
        form.get_by_role("button", name="Save changes").click()
        form.get_by_role("alert").wait_for()
        message = form.get_by_role("alert").inner_text().strip()
        fits = widths()
        saved_color = saved_children()[1]["color"]
        ok = (
            options == SIX_COLORS
            and CHILD_ONE["name"] in message
            and colors["one_name"] in message
            and saved_color == CHILD_TWO["saved_color"]
            and fits["page"] <= fits["screen"]
        )
        return ok, (
            f'message "{message}"; saved color still {saved_color}; the change form\'s '
            f"color list holds: {', '.join(options)}; with the message showing: "
            f"page {fits['page']}, screen {fits['screen']}"
        )

    step(
        "changing a child to another child's color is refused with a plain message, "
        "and nothing is saved (owner change 1, change form)",
        same_color_refused_on_change,
    )

    def keeps_own_color_on_change():
        # The change form is still open from the check before, with the
        # refused color chosen. Go back to the child's own color, choose
        # another grade, and save.
        form = page.get_by_role("form", name=f"Change {CHILD_TWO['name']}")
        form.get_by_label("Color").select_option(label=CHILD_TWO["color"])
        form.get_by_label("Grade").select_option(label="7th grade")
        form.get_by_role("button", name="Save changes").click()
        row(CHILD_TWO["name"]).get_by_text("7th grade").wait_for()
        first = rows()[1]
        # And back to 6th grade, so the checks after this one see what
        # they saw in try 1.
        page.get_by_role("button", name=f"Change {CHILD_TWO['name']}", exact=True).click()
        form = page.get_by_role("form", name=f"Change {CHILD_TWO['name']}")
        own = form.get_by_label("Color").locator("option:checked").inner_text().strip()
        form.get_by_label("Grade").select_option(label="6th grade")
        form.get_by_role("button", name="Save changes").click()
        row(CHILD_TWO["name"]).get_by_text("6th grade").wait_for()
        second = rows()[1]
        child = saved_children()[1]
        ok = (
            "7th grade" in first
            and f"Color: {CHILD_TWO['color']}" in first
            and own == CHILD_TWO["color"]
            and "6th grade" in second
            and f"Color: {CHILD_TWO['color']}" in second
            and child["color"] == CHILD_TWO["saved_color"]
            and child["grade"] == "6"
        )
        return ok, (
            f"after the first change: {first}; the form opened again on {own}; "
            f"after the second change: {second}; saved color {child['color']}"
        )

    step(
        "a child keeps their own color when their grade is changed, twice "
        "(owner change 1)",
        keeps_own_color_on_change,
    )

    # ----- Owner change 3: Remove asks first -----

    def question(name):
        return row(name).get_by_role("group", name=f"Remove {name}?")

    def remove_asks_first():
        page.get_by_role("button", name=f"Remove {CHILD_THREE['name']}", exact=True).click()
        question(CHILD_THREE["name"]).wait_for()
        words = " / ".join(
            part.strip()
            for part in question(CHILD_THREE["name"]).inner_text().splitlines()
            if part.strip()
        )
        fits = widths()
        ok = (
            words == f"Remove {CHILD_THREE['name']}? / Yes, remove / No, keep"
            and len(rows()) == 3
            and len(saved_children()) == 3
            and fits["page"] <= fits["screen"]
        )
        return ok, (
            f"the question shows: {words}; children on screen: {len(rows())}; "
            f"saved children: {len(saved_children())}; with the question showing: "
            f"page {fits['page']}, screen {fits['screen']}"
        )

    step(
        '"Remove" asks first, with the child\'s name, and removes nothing yet '
        "(owner change 3)",
        remove_asks_first,
    )

    def saying_no_removes_nothing():
        before = json.dumps(saved())
        question(CHILD_THREE["name"]).get_by_role("button", name="No, keep").click()
        question(CHILD_THREE["name"]).wait_for(state="detached")
        buttons_back = (
            page.get_by_role("button", name=f"Remove {CHILD_THREE['name']}", exact=True).count() == 1
            and page.get_by_role("button", name=f"Change {CHILD_THREE['name']}", exact=True).count() == 1
        )
        on_screen = rows()
        same_saved = json.dumps(saved()) == before
        reload()
        row(CHILD_THREE["name"]).wait_for()
        after = rows()
        ok = (
            len(on_screen) == 3
            and buttons_back
            and same_saved
            and after == on_screen
            and [child["name"] for child in saved_children()]
            == [CHILD_ONE["name"], CHILD_TWO["name"], CHILD_THREE["name"]]
        )
        return ok, (
            f"after \"No, keep\" the list shows: {' ; '.join(on_screen)}; what is saved "
            f"is unchanged: {'yes' if same_saved else 'no'}; after a reload the list "
            f"shows {len(after)} children: "
            f"{[child['name'] for child in saved_children()]}"
        )

    step(
        "saying no removes nothing, on screen and in what is saved, also after a "
        "reload (owner change 3)",
        saying_no_removes_nothing,
    )

    def saying_yes_removes_that_child():
        page.get_by_role("button", name=f"Remove {CHILD_THREE['name']}", exact=True).click()
        question(CHILD_THREE["name"]).get_by_role("button", name="Yes, remove").click()
        row(CHILD_THREE["name"]).wait_for(state="detached")
        all_rows = rows()
        names = [child["name"] for child in saved_children()]
        ok = (
            len(all_rows) == 2
            and CHILD_ONE["name"] in all_rows[0]
            and CHILD_TWO["name"] in all_rows[1]
            and names == [CHILD_ONE["name"], CHILD_TWO["name"]]
        )
        return ok, f"list shows: {' ; '.join(all_rows)}; saved children: {names}"

    step(
        "saying yes removes that child only (owner change 3)",
        saying_yes_removes_that_child,
    )

    # ----- Done means 3, second half: remove a child -----
    # Changed in try 2: the page now asks first, so each removal below is
    # "Remove", then "Yes, remove".

    # Changed in Task 11, try 1. Before, this check put in one made-up
    # item with four fields only and expected the saved items to be
    # exactly the same after a child was removed. The owner's Task 11
    # ruling, choice (a), says: removing a child never deletes an item;
    # the item stays and its tag goes. So the check now puts in two whole
    # made-up items and expects: both items still there, every field they
    # were read with unchanged, the removed child's tag gone, and the
    # district list and the checkmarks exactly as they were.

    def whole_item(item_id, title, source, child_names):
        return {
            "id": item_id,
            "title": title,
            "date": "2031-05-08",
            "endDate": None,
            "startTime": None,
            "endTime": None,
            "kind": "event",
            "actionNeeded": False,
            "source": source,
            "forWhom": "all",
            "onlyIf": False,
            "onlyIfCondition": None,
            "originalSentence": f"{title} is a made-up event.",
            "childNames": child_names,
            "notApplicable": False,
            "conflictsWith": [],
        }

    WORKED_OUT = ("childNames", "notApplicable", "conflictsWith")

    def other_parts_kept_then_remove():
        # Put two made-up items, a district name and a checkmark into what
        # is saved, the way later tasks will: one item from the district
        # (for both children) and one from the first child's school.
        data = saved()
        data["items"] = [
            whole_item("made-up-1", "Made-up kite day", "Area Q Schools",
                       [CHILD_ONE["name"], CHILD_TWO["name"]]),
            whole_item("made-up-2", "Made-up drum day", CHILD_ONE["school"],
                       [CHILD_ONE["name"]]),
        ]
        data["districtSources"] = ["Area Q Schools"]
        data["checkedIds"] = ["made-up-1"]
        page.evaluate(
            "([key, text]) => window.localStorage.setItem(key, text)",
            [STORAGE_KEY, json.dumps(data)],
        )
        reload()
        row(CHILD_ONE["name"]).wait_for()
        page.get_by_role("button", name=f"Remove {CHILD_ONE['name']}", exact=True).click()
        question(CHILD_ONE["name"]).get_by_role("button", name="Yes, remove").click()
        row(CHILD_ONE["name"]).wait_for(state="detached")
        all_rows = rows()
        now = saved()

        def read_fields(item):
            return {k: v for k, v in item.items() if k not in WORKED_OUT}

        tags = [(item["id"], item.get("childNames"), item.get("notApplicable"))
                for item in now["items"]]
        ok = (
            len(all_rows) == 1
            and CHILD_TWO["name"] in all_rows[0]
            and "6th grade" in all_rows[0]
            and [child["name"] for child in now["children"]] == [CHILD_TWO["name"]]
            # No item deleted, and nothing the item was read with changed.
            and [read_fields(item) for item in now["items"]]
            == [read_fields(item) for item in data["items"]]
            # The removed child's tag is gone. The other child's tag stays.
            and tags == [("made-up-1", [CHILD_TWO["name"]], False),
                         ("made-up-2", [], True)]
            and now["districtSources"] == data["districtSources"]
            and now["checkedIds"] == data["checkedIds"]
        )
        return ok, (
            f"list shows: {' ; '.join(all_rows)}; saved children: "
            f"{[child['name'] for child in now['children']]}; other saved parts kept: "
            f"{len(now['items'])} items, every read field the same; tags and marks now "
            f"{tags}; district {now['districtSources']}, checkmarks {now['checkedIds']}"
        )

    step(
        "a child can be removed, the other child stays, and the other saved parts "
        "are kept: no item deleted, only the removed child's tag gone (Done means 3, "
        "and the owner's Task 11 ruling)",
        other_parts_kept_then_remove,
    )

    def removal_after_reload():
        reload()
        row(CHILD_TWO["name"]).wait_for()
        all_rows = rows()
        ok = len(all_rows) == 1 and CHILD_TWO["name"] in all_rows[0]
        return ok, f"after the reload the list shows: {' ; '.join(all_rows)}"

    step("after a reload the removed child is still gone (Done means 3 and 4)", removal_after_reload)

    def remove_last():
        page.get_by_role("button", name=f"Remove {CHILD_TWO['name']}", exact=True).click()
        question(CHILD_TWO["name"]).get_by_role("button", name="Yes, remove").click()
        page.get_by_text("No children yet. Add your first child below.").wait_for()
        reload()
        page.get_by_text("No children yet. Add your first child below.").wait_for()
        children = saved()["children"]
        return children == [], f'"No children yet." shows again after a reload; saved children: {children}'

    step("removing the last child gives the empty list again, also after a reload", remove_last)

    return results


# ---------------------------------------------------------------------
# Task 11: the "Load sample newsletters" button and the week on screen.
# It clicks the sample button only. It types no passcode and sends no
# paste. The only names typed in are the sample family's own (Ava) and
# one made-up child (Pip).
# ---------------------------------------------------------------------

BUTTON_WORDS = "Load sample newsletters"
WEEK_LINE = "Monday, January 11 to Sunday, January 17, 2027"
WEEK_DAYS = ["Monday, January 11", "Tuesday, January 12", "Wednesday, January 13",
             "Thursday, January 14", "Friday, January 15", "Saturday, January 16",
             "Sunday, January 17"]
THREE_SOURCES = ["Maple Grove Elementary", "Ridgeview Middle School",
                 "Cedar Valley School District"]
QUESTION = "Replace what is saved with the samples?"
MATH_NIGHT = "Family Math Night in the cafeteria"
CONCERT = "Winter Band Concert in the gym"
BOARD = "School Board meeting on proposed boundary changes"
INFO_NIGHT = "High School Information Night"

# ----- How one item on screen is read (added in Task 13, try 1) -----
# Since Task 13 an item shows more than its title and its source: its
# time when it has one, a tag for each child, and its sentence. These
# helpers read the parts of an item apart, so that the checks of Tasks 11
# and 12 still look at what they were written for (the right title and
# source under the right day), and the checks of Task 13 can look at the
# rest.

# A time the way the page writes it: "12:15 PM" or "6:00 PM to 7:30 PM".
TIME_ON_SCREEN = re.compile(r"^\d{1,2}:\d{2} (AM|PM)( to \d{1,2}:\d{2} (AM|PM))?$")
# The words the page writes before an item's original sentence.
SENTENCE_WORDS = "From the newsletter:"

READ_ITEMS = """(boxes) => boxes.map((box) => {
    const seen = (el) => {
        const r = el.getBoundingClientRect();
        const s = getComputedStyle(el);
        return {
            left: r.left, right: r.right, width: r.width, height: r.height,
            top: r.top + window.scrollY,
            shown: r.width > 0 && r.height > 0 && s.visibility !== "hidden"
                && s.display !== "none" && Number(s.opacity) > 0,
        };
    };
    const tags = Array.from(box.querySelectorAll("[data-child-tag]")).map((el) => ({
        name: el.innerText.trim(),
        mark: el.getAttribute("data-child-tag"),
        color: getComputedStyle(el).backgroundColor,
        words: getComputedStyle(el).color,
        ...seen(el),
    }));
    // The smallest part of the item that holds the sentence and its words.
    const holders = Array.from(box.querySelectorAll("*")).filter(
        (el) => el.innerText && el.innerText.trim().startsWith("From the newsletter:")
            && el.innerText.trim().length > "From the newsletter:".length
    );
    const holder = holders.length ? holders[holders.length - 1] : null;
    // Added in Task 14, try 1: the conflict flags of the item. A color is
    // painted on one dot and read back, so that every color comes out as
    // "rgb(r, g, b)" whatever way the page writes it.
    const paint = (color) => {
        const c = document.createElement("canvas");
        c.width = 1; c.height = 1;
        const x = c.getContext("2d", { willReadFrequently: true });
        x.clearRect(0, 0, 1, 1);
        x.fillStyle = color;
        x.fillRect(0, 0, 1, 1);
        const d = x.getImageData(0, 0, 1, 1).data;
        return { rgb: `rgb(${d[0]}, ${d[1]}, ${d[2]})`, alpha: d[3] };
    };
    // The color behind an element: its own background, or the nearest
    // one behind it that is not see-through. White when there is none.
    const behind = (el) => {
        for (let at = el; at; at = at.parentElement) {
            const p = paint(getComputedStyle(at).backgroundColor);
            if (p.alpha > 0) return p.rgb;
        }
        return "rgb(255, 255, 255)";
    };
    const flags = Array.from(box.querySelectorAll("[data-conflict-flag]")).map((el) => {
        const s = getComputedStyle(el);
        // The smallest part of the flag whose text is the one word "Conflict".
        const parts = Array.from(el.querySelectorAll("*")).filter(
            (part) => part.innerText && part.innerText.trim() === "Conflict"
        );
        const word = parts.length ? parts[parts.length - 1] : null;
        const ws = word ? getComputedStyle(word) : null;
        return {
            text: el.innerText.replace(/\\s+/g, " ").trim(),
            mark: el.getAttribute("data-conflict-flag"),
            words_color: paint(s.color).rgb,
            back: behind(el),
            border: `${s.borderTopWidth} ${s.borderTopStyle} ${paint(s.borderTopColor).rgb}`,
            word: word ? word.innerText.trim() : "",
            word_color: ws ? paint(ws.color).rgb : null,
            word_back: word ? behind(word) : null,
            word_weight: ws ? ws.fontWeight : null,
            word_seen: word ? seen(word).shown : false,
            inside_clickable: el.closest("button, a, summary, details, [role=button]") !== null,
            hidden_from_readers: el.closest("[aria-hidden=true]") !== null,
            ...seen(el),
        };
    });
    // Added in Task 15, try 1: the two labels of an item, each found by
    // its mark. "Only if <condition>" carries data-only-if-label, and
    // "Not applicable" carries data-not-applicable-label.
    const label = (el, words) => {
        const s = getComputedStyle(el);
        // The smallest part of the label whose text is exactly the words.
        const parts = [el, ...Array.from(el.querySelectorAll("*"))].filter(
            (part) => part.innerText && part.innerText.trim() === words
        );
        const word = parts.length ? parts[parts.length - 1] : null;
        const ws = word ? getComputedStyle(word) : null;
        return {
            text: el.innerText.replace(/\\s+/g, " ").trim(),
            words_color: paint(s.color).rgb,
            back: behind(el),
            border: `${s.borderTopWidth} ${s.borderTopStyle} ${paint(s.borderTopColor).rgb}`,
            border_style: s.borderTopStyle,
            border_width: parseFloat(s.borderTopWidth),
            word: word ? word.innerText.trim() : "",
            word_color: ws ? paint(ws.color).rgb : null,
            word_back: word ? behind(word) : null,
            word_weight: ws ? ws.fontWeight : null,
            word_seen: word ? seen(word).shown : false,
            inside_clickable: el.closest("button, a, summary, details, [role=button]") !== null,
            hidden_from_readers: el.closest("[aria-hidden=true]") !== null,
            ...seen(el),
        };
    };
    const only_if = Array.from(box.querySelectorAll("[data-only-if-label]")).map((el) => ({
        mark: el.getAttribute("data-only-if-label"),
        ...label(el, "Only if"),
    }));
    const not_applicable = Array.from(box.querySelectorAll("[data-not-applicable-label]")).map(
        (el) => label(el, "Not applicable")
    );
    // How strongly the item is drawn: 1 is full strength, less is greyed
    // out. Every part around the item counts.
    let strength = 1;
    for (let at = box; at; at = at.parentElement) {
        strength *= Number(getComputedStyle(at).opacity);
    }
    // The parts of the item with an edge that is not one plain line
    // (dashed, dotted or double), and the words inside each.
    const broken_edges = [box, ...Array.from(box.querySelectorAll("*"))].filter((el) => {
        const s = getComputedStyle(el);
        return ["Top", "Right", "Bottom", "Left"].some(
            (side) => parseFloat(s[`border${side}Width`]) > 0
                && ["dashed", "dotted", "double"].includes(s[`border${side}Style`])
        );
    }).map((el) => el.innerText.replace(/\\s+/g, " ").trim());
    return {
        text: box.innerText,
        tags,
        flags,
        only_if,
        not_applicable,
        strength,
        broken_edges,
        words_color: paint(getComputedStyle(box).color).rgb,
        back: behind(box),
        sentence_box: holder ? seen(holder) : null,
        clickable: box.querySelectorAll(
            "button, a, summary, details, input, [role=button], [onclick]"
        ).length,
    };
})"""


def items_under(page, day):
    """The items under one day, each as its parts.

    title: the first line. times: the lines that are a time. tags: one
    for each child tag (name, color, color of the words). sentences: the
    lines that start with "From the newsletter:", without those words.
    rest: every other line. When the page is right, rest is exactly one
    line, the name of the school or district.
    """
    return items_in_list(page, f"Items on {day}", day)


# Changed in Task 15, try 1. Before, the body below was the body of
# items_under and read only a list named "Items on <day>". The Reminders
# section is a list of the same kind of item with the name "Reminders",
# so the reading moved here and takes the name of the list. items_under
# gives the same result as before for the items under a day, with the
# one change noted further down (the two marked labels are read apart).
def items_in_list(page, list_name, day=None):
    """The items of one list on the page, each as its parts (see items_under)."""
    boxes = page.get_by_role("list", name=list_name, exact=True)
    if boxes.count() == 0:
        return []
    found = []
    for raw in boxes.get_by_role("listitem").evaluate_all(READ_ITEMS):
        lines = [part.strip() for part in raw["text"].splitlines() if part.strip()]
        title = lines[0] if lines else ""
        rest = lines[1:]
        sentences = [
            line[len(SENTENCE_WORDS):].strip() for line in rest
            if line.startswith(SENTENCE_WORDS)
        ]
        rest = [line for line in rest if not line.startswith(SENTENCE_WORDS)]
        times = [line for line in rest if TIME_ON_SCREEN.match(line)]
        rest = [line for line in rest if not TIME_ON_SCREEN.match(line)]
        # A tag's name is one line of the item. Take each one out once.
        tag_lines_missing = []
        for tag in raw["tags"]:
            if tag["name"] in rest:
                rest.remove(tag["name"])
            else:
                tag_lines_missing.append(tag["name"])
        # Added in Task 14, try 1. A conflict flag is one line of the
        # item ("Conflict with <the other item's title>"), found by its
        # mark data-conflict-flag. Take each one out once, the same way as
        # a tag. A line with the word "Conflict" that is not a marked flag
        # stays in rest, and so still fails the Task 11 to 13 checks.
        flag_lines_missing = []
        for flag in raw["flags"]:
            if flag["text"] in rest:
                rest.remove(flag["text"])
            else:
                flag_lines_missing.append(flag["text"])
        # Added in Task 15, try 1. The two labels are each one line of
        # the item ("Only if <condition>" and "Not applicable"), found by
        # their marks data-only-if-label and data-not-applicable-label.
        # Take each one out once, the same way as a tag and a flag. A
        # line with those words that is not a marked label stays in rest,
        # and so still fails the Task 11 to 13 checks. Whether a label is
        # on the right item is checked against what is saved by the Task
        # 13 checks (expected_under) and by the Task 15 checks.
        label_lines_missing = []
        for one in raw["only_if"] + raw["not_applicable"]:
            if one["text"] in rest:
                rest.remove(one["text"])
            else:
                label_lines_missing.append(one["text"])
        found.append({
            "day": day,
            "title": title,
            "times": times,
            "tags": raw["tags"],
            "tag_lines_missing": tag_lines_missing,
            "flags": raw["flags"],
            "flag_lines_missing": flag_lines_missing,
            "only_if": raw["only_if"],
            "not_applicable": raw["not_applicable"],
            "label_lines_missing": label_lines_missing,
            "strength": raw["strength"],
            "broken_edges": raw["broken_edges"],
            "words_color": raw["words_color"],
            "back": raw["back"],
            "sentences": sentences,
            "sentence_box": raw["sentence_box"],
            "clickable": raw["clickable"],
            "rest": rest,
            "text": raw["text"],
        })
    return found


def item_line(item):
    """ "title | source" for one item on screen.

    The time, the child tags and the sentence are left out; the Task 13
    checks look at those. Since Task 14, try 1, a marked conflict flag is
    left out too; the Task 14 checks look at it. Since Task 15, try 1, the
    two marked labels ("Only if <condition>" and "Not applicable") are
    left out too; the Task 13 and Task 15 checks look at them. Any other
    line the item shows stays in, so an item with no source name, or with
    a line nobody expects, still makes the Task 11 and Task 12 checks fail.
    """
    return " | ".join([item["title"]] + item["rest"])


# Added in Task 16, try 1. The to-do section is the one place on the page
# that is meant to hold a checkbox. The "nothing is built ahead" checks of
# Tasks 13, 14 and 15 use this count in place of "checkboxes anywhere".
def checkboxes_outside_todo(page):
    """How many checkboxes the page holds outside the to-do section."""
    return page.evaluate(
        """() => Array.from(document.querySelectorAll('input[type="checkbox"]')).filter(
            (box) => !box.closest('section[aria-labelledby="todo-heading"]')
        ).length"""
    )


def sample_checks(page, requests_seen):
    """The on-screen checks for Task 11. Returns a list of (name, passed, detail)."""
    results = []
    kept = {}

    def step(name, check):
        """Run one check. A crash in a check is a FAIL, not the end of the run."""
        try:
            passed, detail = check()
        except Exception as error:
            first_line = str(error).strip().splitlines()[0] if str(error).strip() else repr(error)
            passed, detail = False, f"could not finish: {first_line}"
        results.append((f"Task 11: {name}", bool(passed), detail))

    def saved_text():
        return page.evaluate("key => window.localStorage.getItem(key)", STORAGE_KEY)

    def saved():
        text = saved_text()
        return None if text is None else json.loads(text)

    def reload():
        page.reload(wait_until="load")
        wait_for_quiet_network(page)
        page.get_by_role("form", name="Add a child").wait_for()

    def sample_button():
        return page.get_by_role("button", name=BUTTON_WORDS, exact=True)

    def week_section():
        return page.locator('section[aria-labelledby="week-heading"]')

    def week_line():
        return week_section().locator("p").first.inner_text().strip()

    def day_headings():
        return [
            text.strip()
            for text in page.get_by_role("list", name="Days of the week")
            .get_by_role("heading").all_inner_texts()
        ]

    # Changed in Task 13, try 1. Before, this joined every line of text of
    # an item, which was the title and the source and nothing else. An
    # item now also shows its time, its child tags and its sentence, so
    # the title and the source are read apart from those (see item_line).
    # What the checks below expect of "title | source" is unchanged.
    def lines_on(day):
        """The items under one day: "title | source" for each."""
        return [item_line(item) for item in items_under(page, day)]

    def all_lines():
        return [line for day in day_headings() for line in lines_on(day)]

    def family_rows():
        children = page.get_by_role("list", name="Children")
        if children.count() == 0:
            return []
        return [
            " / ".join(part.strip() for part in text.splitlines() if part.strip())
            for text in children.get_by_role("listitem").all_inner_texts()
        ]

    def question():
        return page.get_by_role("group", name=QUESTION)

    def widths():
        return page.evaluate(
            """() => ({
                page: Math.max(
                    document.documentElement.scrollWidth,
                    document.body.scrollWidth
                ),
                screen: document.documentElement.clientWidth,
            })"""
        )

    def summary(data):
        """What is saved, in one line: items, marks, conflicts, tags."""
        items = data["items"]
        not_applicable = sorted(i["title"] for i in items if i.get("notApplicable"))
        in_conflict = sorted(i["title"] for i in items if i.get("conflictsWith"))
        tags = sorted({name for i in items for name in i.get("childNames", [])})
        return (
            f"items {len(items)}, not applicable {len(not_applicable)}, "
            f"in a conflict {in_conflict}, tags {tags}"
        )

    def saved_item(title):
        found = [i for i in saved()["items"] if i["title"] == title]
        return found[0] if len(found) == 1 else None

    def worked_out(title):
        item = saved_item(title)
        if item is None:
            return None
        return (item.get("childNames"), item.get("notApplicable"), item.get("conflictsWith"))

    # ----- An empty start -----

    def empty_start():
        # The Task 10 checks left made-up data behind. Start from nothing.
        page.evaluate("() => window.localStorage.clear()")
        reload()
        buttons = sample_button().count()
        all_buttons = [
            text.strip() for text in page.get_by_role("button").all_inner_texts()
            if BUTTON_WORDS.lower() in text.lower()
        ]
        words = week_section().inner_text()
        no_week = page.get_by_role("list", name="Days of the week").count() == 0
        ok = (
            buttons == 1
            and all_buttons == [BUTTON_WORDS]
            and saved_text() is None
            and no_week
            and len(family_rows()) == 0
        )
        return ok, (
            f"buttons with exactly these words: {buttons}; their text: {all_buttons}; "
            f"saved: {saved_text()}; the week section says: "
            f"{' / '.join(part.strip() for part in words.splitlines() if part.strip())}; "
            f"children on screen: {len(family_rows())}"
        )

    step(
        f'the page has one button with the exact words "{BUTTON_WORDS}", and starts '
        "with no week and nothing saved (Done means 1)",
        empty_start,
    )

    # ----- Done means 2: one click, the week of January 11 -----

    def first_click():
        kept["requests_before_click"] = len(requests_seen)
        sample_button().click()
        page.get_by_role("list", name="Days of the week").wait_for()
        wait_for_quiet_network(page)
        kept["requests_after_click"] = len(requests_seen)
        kept["after_one_click"] = saved_text()
        kept["lines_after_one_click"] = all_lines()
        asked = question().count() > 0
        ok = week_line() == WEEK_LINE and day_headings() == WEEK_DAYS and not asked
        return ok, (
            f"week line: {week_line()}; days: {'; '.join(day_headings())}; "
            f"a question was asked: {'yes' if asked else 'no'}"
        )

    step(
        "after one click with nothing saved, the page shows the week of Monday, "
        "January 11 to Sunday, January 17, 2027, with no question (Done means 2)",
        first_click,
    )

    # ----- Done means 3: the three named items, each under its day -----

    def three_items():
        thursday = lines_on("Thursday, January 14")
        tuesday = lines_on("Tuesday, January 12")
        ok = (
            f"{MATH_NIGHT} | Maple Grove Elementary" in thursday
            and f"{CONCERT} | Ridgeview Middle School" in thursday
            and f"{BOARD} | Cedar Valley School District" in tuesday
        )
        # Each of the three is on its own day only.
        elsewhere = [
            f"{line} under {day}"
            for day in day_headings()
            for line in lines_on(day)
            if (line.startswith((MATH_NIGHT, CONCERT)) and day != "Thursday, January 14")
            or (line.startswith(BOARD) and day != "Tuesday, January 12")
        ]
        return ok and not elsewhere, (
            f"Thursday, January 14: {' ; '.join(thursday)} /// "
            f"Tuesday, January 12: {' ; '.join(tuesday)} /// "
            f"on a wrong day: {elsewhere or 'none'}"
        )

    step(
        "Family Math Night (Maple Grove Elementary) and the Winter Band Concert "
        "(Ridgeview Middle School) are under Thursday, January 14, and the Board "
        "meeting (Cedar Valley district) is under Tuesday, January 12 (Done means 3)",
        three_items,
    )

    def whole_week():
        per_day = [f"{day}: {len(lines_on(day))}" for day in day_headings()]
        empty_days = [
            day for day in day_headings()
            if not lines_on(day)
        ]
        empty_words = page.get_by_text("Nothing on this day.").count()
        ok = (
            [len(lines_on(day)) for day in day_headings()] == [1, 4, 4, 3, 2, 0, 0]
            and empty_words == len(empty_days) == 2
        )
        return ok, (
            f"item lines per day: {'; '.join(per_day)}; "
            f'"Nothing on this day." shows {empty_words} times'
        )

    step("each item of the week is under its day, and an empty day says so", whole_week)

    # ----- Done means 4: the source name on every item -----

    def source_on_every_item():
        lines = all_lines()
        by_title = {}
        for item in saved()["items"]:
            by_title.setdefault(item["title"], set()).add(item["source"])
        wrong = []
        seen_sources = set()
        for line in lines:
            parts = line.split(" | ")
            if len(parts) != 2 or parts[1] not in THREE_SOURCES \
                    or parts[1] not in by_title.get(parts[0], set()):
                wrong.append(line)
            else:
                seen_sources.add(parts[1])
        ok = len(lines) == 14 and not wrong and seen_sources == set(THREE_SOURCES)
        return ok, (
            f"{len(lines)} item lines on screen, {len(wrong)} without the right source "
            f"name; source names seen: {sorted(seen_sources)}"
        )

    step(
        "each item shows the name of the school or district it came from, and the "
        "week holds items from all three (Done means 4)",
        source_on_every_item,
    )

    # ----- Done means 5: the early release appears once -----

    def early_release_once():
        on_screen = [
            f"{line} under {day}"
            for day in day_headings()
            for line in lines_on(day)
            if "early release" in line.lower()
        ]
        in_body = page.inner_text("body").lower().count("early release")
        # Changed in Task 13, try 1. Before, the words "early release" had
        # to be on the whole page exactly once. The item now also shows
        # its own sentence, which starts with "Early release:". So the
        # words are counted inside the one early-release item, and they
        # must be nowhere else on the page: still one early release.
        in_that_item = sum(
            item["text"].lower().count("early release")
            for day in day_headings()
            for item in items_under(page, day)
            if "early release" in item["title"].lower()
        )
        in_saved = [
            (i["title"], i["date"], i["startTime"]) for i in saved()["items"]
            if "early release" in i["title"].lower()
        ]
        ok = (
            len(on_screen) == 1
            and on_screen[0].endswith("under Wednesday, January 13")
            and in_body - in_that_item == 0
            and len(in_saved) == 1
            and in_saved[0][1:] == ("2027-01-13", "12:15")
        )
        return ok, (
            f"on screen: {on_screen}; the words \"early release\" are on the whole page "
            f"{in_body} time(s), {in_that_item} of them inside that one item (its title "
            f"and its own sentence) and {in_body - in_that_item} anywhere else; saved: "
            f"{in_saved}; Wednesday holds: "
            f"{' ; '.join(lines_on('Wednesday, January 13'))}"
        )

    step("the January 13 early release appears once (Done means 5, trap 2)", early_release_once)

    # ----- Done means 6: Lily and Ava in the family list -----

    def lily_and_ava():
        rows = family_rows()
        ok = (
            len(rows) == 2
            and rows[0].startswith("Lily / 3rd grade / Maple Grove Elementary / Color: Teal")
            and rows[1].startswith("Ava / 7th grade / Ridgeview Middle School / Color: Purple")
        )
        return ok, f"with no reload the family list shows: {' ; '.join(rows)}"

    step("the family list shows Lily and Ava after the click, with no reload (Done means 6)", lily_and_ava)

    # ----- Done means 7: no key, no request to the paste route -----

    def no_request():
        sent = requests_seen[kept["requests_before_click"]:kept["requests_after_click"]]
        api = [f"{method} {url}" for method, url in requests_seen
               if urlsplit(url).path.startswith("/api")]
        # The dev app keeps one live line open to itself for code reloads
        # (a websocket under /_next/). It is not a request with content.
        not_get = [
            f"{method} {url}" for method, url in requests_seen
            if method != "GET"
            and not (method == "WEBSOCKET" and urlsplit(url).path.startswith("/_next/"))
        ]
        first_parts = sorted({urlsplit(url).path.split("/")[1] for _, url in requests_seen})
        ok = not sent and not api and not not_get
        return ok, (
            f"requests the browser sent because of the click: {sent or 'none'}; requests "
            f"to an /api address in the whole run so far: {api or 'none'}; requests that "
            f"were not a plain GET in the whole run so far: {not_get or 'none'}; first "
            f"part of every path asked for so far: {first_parts}; the app was started "
            "with ANTHROPIC_API_KEY set to empty"
        )

    step(
        "the click works with no ANTHROPIC_API_KEY set and sends no request at all, "
        "so none to a paste route (Done means 7)",
        no_request,
    )

    def saved_after_click():
        data = saved()
        ids = [i["id"] for i in data["items"]]
        ok = (
            sorted(data.keys()) == ["checkedIds", "children", "districtSources", "items"]
            and len(ids) == 27 and len(set(ids)) == 27
            and data["districtSources"] == ["Cedar Valley School District"]
            and data["checkedIds"] == []
            and [c["name"] for c in data["children"]] == ["Lily", "Ava"]
            and worked_out(MATH_NIGHT) == (["Lily"], False, [saved_item(CONCERT)["id"]])
            and worked_out(CONCERT) == (["Ava"], False, [saved_item(MATH_NIGHT)["id"]])
            and worked_out(INFO_NIGHT) == ([], True, [])
        )
        return ok, f"saved after one click: {summary(data)}; checkmarks {data['checkedIds']}"

    step(
        "what is saved after the click: 27 items, the worked-out tags, two items not "
        "applicable, and the one conflict (owner ruling, choice (a))",
        saved_after_click,
    )

    # ----- The owner's ruling: with something saved, the button asks first -----

    def second_click_asks():
        sample_button().click()
        question().wait_for()
        words = " / ".join(
            part.strip() for part in question().inner_text().splitlines() if part.strip()
        )
        fits = widths()
        ok = (
            saved_text() == kept["after_one_click"]
            and all_lines() == kept["lines_after_one_click"]
            and question().get_by_role("button", name="Yes, replace").count() == 1
            and question().get_by_role("button", name="No, keep mine").count() == 1
            and fits["page"] <= fits["screen"]
        )
        return ok, (
            f"the question shows: {words}; what is saved is unchanged: "
            f"{'yes' if saved_text() == kept['after_one_click'] else 'no'}; with the "
            f"question showing: page {fits['page']}, screen {fits['screen']}"
        )

    step("a second click asks first and changes nothing yet (owner ruling)", second_click_asks)

    def saying_no():
        question().get_by_role("button", name="No, keep mine").click()
        question().wait_for(state="detached")
        same_saved = saved_text() == kept["after_one_click"]
        same_screen = all_lines() == kept["lines_after_one_click"]
        ok = same_saved and same_screen and len(family_rows()) == 2
        return ok, (
            f"the question is gone; what is saved is unchanged: "
            f"{'yes' if same_saved else 'no'}; the item lines on screen are unchanged: "
            f"{'yes' if same_screen else 'no'} ({len(all_lines())}); children on screen: "
            f"{len(family_rows())}"
        )

    step("saying no changes nothing, on screen and in what is saved (owner ruling)", saying_no)

    # ----- Done means 8: clicking twice, nothing doubled -----

    def saying_yes():
        sample_button().click()
        question().get_by_role("button", name="Yes, replace").click()
        question().wait_for(state="detached")
        data = saved()
        ids = [i["id"] for i in data["items"]]
        same_saved = saved_text() == kept["after_one_click"]
        lines = all_lines()
        # An item over several days is under each of its days (Basketball
        # tryouts, Monday to Wednesday), so "doubled" is looked for inside
        # each day: no day may hold the same line twice.
        doubled = [
            f"{line} under {day}"
            for day in day_headings()
            for line in set(lines_on(day))
            if lines_on(day).count(line) > 1
        ]
        ok = (
            same_saved
            and len(ids) == 27 and len(set(ids)) == 27
            and lines == kept["lines_after_one_click"]
            and len(lines) == 14
            and not doubled
            and len(family_rows()) == 2
            and week_line() == WEEK_LINE
        )
        return ok, (
            f"what is saved is exactly what one click saved: {'yes' if same_saved else 'no'}; "
            f"items saved: {len(ids)}, different ids: {len(set(ids))}; item lines on "
            f"screen: {len(lines)}, the same lines as after one click: "
            f"{'yes' if lines == kept['lines_after_one_click'] else 'no'}; a line twice "
            f"under one day: {doubled or 'none'}; children: {len(family_rows())}"
        )

    step(
        "after a second click and a yes, the items are the same as after one click, "
        "with nothing doubled (Done means 8)",
        saying_yes,
    )

    # ----- Done means 9: still there after a reload -----

    def after_reload():
        reload()
        page.get_by_role("list", name="Days of the week").wait_for()
        lines = all_lines()
        ok = (
            week_line() == WEEK_LINE
            and day_headings() == WEEK_DAYS
            and lines == kept["lines_after_one_click"]
            and saved_text() == kept["after_one_click"]
            and len(family_rows()) == 2
            and question().count() == 0
        )
        return ok, (
            f"after the reload: week line: {week_line()}; item lines on screen: "
            f"{len(lines)}, the same as before: "
            f"{'yes' if lines == kept['lines_after_one_click'] else 'no'}; "
            f"family: {' ; '.join(family_rows())}"
        )

    step(
        "after a reload the sample items, the same week and the family are still "
        "there (Done means 9)",
        after_reload,
    )

    def fits_and_screenshot():
        fits = widths()
        SCREENSHOT.parent.mkdir(exist_ok=True)
        page.screenshot(path=str(SCREENSHOT), full_page=True)
        return fits["page"] <= fits["screen"], (
            f"page {fits['page']}, screen {fits['screen']}; screenshot taken with the "
            "sample week on screen"
        )

    step(
        f"nothing scrolls sideways at {PHONE_WIDTH} pixels wide with the week on screen",
        fits_and_screenshot,
    )

    # ----- The owner's ruling, choice (a): the family changes -----
    # Nothing shows a tag, "Not applicable" or a conflict on screen yet
    # (Tasks 13 to 15), so these checks read what is saved.

    def change_grade(name, grade):
        page.get_by_role("button", name=f"Change {name}", exact=True).click()
        form = page.get_by_role("form", name=f"Change {name}")
        form.get_by_label("Grade").select_option(label=grade)
        form.get_by_role("button", name="Save changes").click()
        page.get_by_role("list", name="Children").get_by_role("listitem") \
            .filter(has_text=name).get_by_text(grade).wait_for()

    def grade_change_reworks():
        before = (worked_out(INFO_NIGHT), worked_out("Updated immunization records due to the nurse"))
        change_grade("Ava", "8th grade")
        data = saved()
        after = (worked_out(INFO_NIGHT), worked_out("Updated immunization records due to the nurse"))
        lines = all_lines()
        ok = (
            before == (([], True, []), (["Ava"], False, []))
            and after == ((["Ava"], False, []), ([], True, []))
            and len(data["items"]) == 27
            and data["children"][1]["grade"] == "8"
            and lines == kept["lines_after_one_click"]
            and week_line() == WEEK_LINE
        )
        detail = (
            f"saved, with no reload: High School Information Night before {before[0]}, "
            f"after {after[0]}; immunization records before {before[1]}, after {after[1]}; "
            f"{summary(data)}; item lines on screen unchanged: "
            f"{'yes' if lines == kept['lines_after_one_click'] else 'no'}"
        )
        # Back to 7th grade, and the saved text is the first one again.
        change_grade("Ava", "7th grade")
        back = saved_text() == kept["after_one_click"]
        return ok and back, detail + f"; back in 7th grade the saved text is the first one again: {'yes' if back else 'no'}"

    step(
        "changing a child's grade works the tags and the marks out again, with no "
        "reload and no item lost (owner ruling, choice (a); read from what is saved)",
        grade_change_reworks,
    )

    def remove_child_keeps_items():
        before = summary(saved())
        page.get_by_role("button", name="Remove Ava", exact=True).click()
        page.get_by_role("group", name="Remove Ava?").get_by_role("button", name="Yes, remove").click()
        page.get_by_role("list", name="Children").get_by_role("listitem") \
            .filter(has_text="Ava").wait_for(state="detached")
        data = saved()
        ids_before = [i["id"] for i in json.loads(kept["after_one_click"])["items"]]
        ids_after = [i["id"] for i in data["items"]]
        tagged_ava = [i["title"] for i in data["items"] if "Ava" in i.get("childNames", [])]
        thursday = lines_on("Thursday, January 14")
        lines = all_lines()
        ok = (
            ids_after == ids_before
            and len(ids_after) == 27
            and not tagged_ava
            and worked_out(CONCERT) == ([], True, [])
            and worked_out(MATH_NIGHT) == (["Lily"], False, [])
            and f"{CONCERT} | Ridgeview Middle School" in thursday
            and lines == kept["lines_after_one_click"]
            and len(family_rows()) == 1
            and [c["name"] for c in data["children"]] == ["Lily"]
        )
        kept["after_removal"] = saved_text()
        return ok, (
            f"before: {before} /// after: {summary(data)}; items still tagged Ava: "
            f"{tagged_ava or 'none'}; the Winter Band Concert is now "
            f"{worked_out(CONCERT)} in what is saved and is still on screen under "
            f"Thursday: {'yes' if f'{CONCERT} | Ridgeview Middle School' in thursday else 'no'}; "
            f"item lines on screen: {len(lines)}; children on screen: {len(family_rows())}"
        )

    step(
        "removing a child deletes no item: the item stays on screen, and its tag and "
        "the conflict go (owner ruling; tags read from what is saved)",
        remove_child_keeps_items,
    )

    def removal_after_reload():
        reload()
        page.get_by_role("list", name="Days of the week").wait_for()
        ok = (
            saved_text() == kept["after_removal"]
            and week_line() == WEEK_LINE
            and all_lines() == kept["lines_after_one_click"]
            and len(family_rows()) == 1
        )
        return ok, (
            f"after a reload: week line: {week_line()}; item lines on screen: "
            f"{len(all_lines())}; children on screen: {len(family_rows())}; "
            f"{summary(saved())}"
        )

    step(
        "after a reload with one child removed, all the items and the same week are "
        "still there",
        removal_after_reload,
    )

    def add_child_back():
        form = page.get_by_role("form", name="Add a child")
        form.get_by_label("Name").fill("Ava")
        form.get_by_label("Grade").select_option(label="7th grade")
        form.get_by_label("School").fill("Ridgeview Middle School")
        form.get_by_label("Color").select_option(label="Purple")
        form.get_by_role("button", name="Add child").click()
        page.get_by_role("list", name="Children").get_by_role("listitem") \
            .filter(has_text="Ava").wait_for()
        same = saved_text() == kept["after_one_click"]
        return same, (
            f"what is saved is exactly what the first click saved: {'yes' if same else 'no'}; "
            f"{summary(saved())}"
        )

    step(
        "adding the child back brings the tags and the conflict back (owner ruling, "
        "choice (a))",
        add_child_back,
    )

    # ----- The owner's ruling: the button replaces a family of one's own -----

    def own_family_asks_first():
        page.evaluate("() => window.localStorage.clear()")
        reload()
        form = page.get_by_role("form", name="Add a child")
        form.get_by_label("Name").fill("Pip")
        form.get_by_label("Grade").select_option(label="2nd grade")
        form.get_by_label("School").fill("North Hill School")
        form.get_by_role("button", name="Add child").click()
        page.get_by_role("list", name="Children").get_by_role("listitem") \
            .filter(has_text="Pip").wait_for()
        before = saved_text()
        sample_button().click()
        question().wait_for()
        asked = question().count() == 1
        unchanged_while_asking = saved_text() == before
        question().get_by_role("button", name="No, keep mine").click()
        question().wait_for(state="detached")
        rows = family_rows()
        no_week = page.get_by_role("list", name="Days of the week").count() == 0
        ok = (
            asked and unchanged_while_asking and saved_text() == before
            and len(rows) == 1 and rows[0].startswith("Pip / 2nd grade / North Hill School")
            and no_week
        )
        return ok, (
            f"asked first: {'yes' if asked else 'no'}; after \"No, keep mine\" what is "
            f"saved is unchanged: {'yes' if saved_text() == before else 'no'}; family: "
            f"{' ; '.join(rows)}; a week is on screen: {'no' if no_week else 'yes'}"
        )

    step(
        "with only a made-up child saved, the click asks first, and saying no "
        "changes nothing (owner ruling)",
        own_family_asks_first,
    )

    def own_family_replaced():
        sample_button().click()
        question().get_by_role("button", name="Yes, replace").click()
        page.get_by_role("list", name="Days of the week").wait_for()
        rows = family_rows()
        same = saved_text() == kept["after_one_click"]
        ok = (
            same
            and len(rows) == 2
            and rows[0].startswith("Lily /") and rows[1].startswith("Ava /")
            and not any("Pip" in row for row in rows)
            and week_line() == WEEK_LINE
            and all_lines() == kept["lines_after_one_click"]
        )
        return ok, (
            f"what is saved is exactly what a first click saves: {'yes' if same else 'no'}; "
            f"family: {' ; '.join(rows)}; week line: {week_line()}"
        )

    step(
        "after a yes, the family and the items are replaced by the samples (owner ruling)",
        own_family_replaced,
    )

    return results


# ---------------------------------------------------------------------
# Task 12: the previous and next week arrows, the sample button's
# opening week, and the week remembered after a reload.
# It clicks the sample button and the two arrows only. It types no
# passcode and sends no paste.
# ---------------------------------------------------------------------

WEEK_KEY = "backpack-brief-week"
PREVIOUS_WORDS = "Previous week"
NEXT_WORDS = "Next week"
NEXT_WEEK_LINE = "Monday, January 18 to Sunday, January 24, 2027"
PREVIOUS_WEEK_LINE = "Monday, January 4 to Sunday, January 10, 2027"


def week_arrow_checks(page, requests_seen):
    """The on-screen checks for Task 12. Returns a list of (name, passed, detail)."""
    import datetime

    results = []
    kept = {}

    def step(name, check):
        """Run one check. A crash in a check is a FAIL, not the end of the run."""
        try:
            passed, detail = check()
        except Exception as error:
            first_line = str(error).strip().splitlines()[0] if str(error).strip() else repr(error)
            passed, detail = False, f"could not finish: {first_line}"
        results.append((f"Task 12: {name}", bool(passed), detail))

    def saved_text():
        return page.evaluate("key => window.localStorage.getItem(key)", STORAGE_KEY)

    def saved_week():
        return page.evaluate("key => window.localStorage.getItem(key)", WEEK_KEY)

    def saved_names():
        return sorted(page.evaluate("() => Object.keys(window.localStorage)"))

    def reload():
        page.reload(wait_until="load")
        wait_for_quiet_network(page)
        page.get_by_role("form", name="Add a child").wait_for()

    def sample_button():
        return page.get_by_role("button", name=BUTTON_WORDS, exact=True)

    def previous_arrow():
        return page.get_by_role("button", name=PREVIOUS_WORDS, exact=True)

    def next_arrow():
        return page.get_by_role("button", name=NEXT_WORDS, exact=True)

    def question():
        return page.get_by_role("group", name=QUESTION)

    def week_section():
        return page.locator('section[aria-labelledby="week-heading"]')

    def week_line():
        return week_section().locator("p").first.inner_text().strip()

    def wait_for_week(line):
        week_section().locator("p").first.filter(has_text=line).wait_for()

    def day_headings():
        return [
            text.strip()
            for text in page.get_by_role("list", name="Days of the week")
            .get_by_role("heading").all_inner_texts()
        ]

    # Changed in Task 13, try 1. Before, this joined every line of text of
    # an item, which was the title and the source and nothing else. An
    # item now also shows its time, its child tags and its sentence, so
    # the title and the source are read apart from those (see item_line).
    # What the checks below expect of "title | source" is unchanged.
    def lines_on(day):
        """The items under one day: "title | source" for each."""
        return [item_line(item) for item in items_under(page, day)]

    def all_lines():
        return [line for day in day_headings() for line in lines_on(day)]

    def widths():
        return page.evaluate(
            """() => ({
                page: Math.max(
                    document.documentElement.scrollWidth,
                    document.body.scrollWidth
                ),
                screen: document.documentElement.clientWidth,
            })"""
        )

    # Worked out here, apart from the app's own code: the words for a day
    # and for a week, from Python's own calendar.
    def day_words(day):
        return f"{day.strftime('%A')}, {day.strftime('%B')} {day.day}"

    # Changed in Task 13, try 1. Before, every week was written with one
    # year, the Sunday's. The owner ruled on December 29, 2026 that a week
    # that crosses New Year shows both years, as in "Monday, December 28,
    # 2026 to Sunday, January 3, 2027". A week inside one year is written
    # as before.
    def week_words(monday):
        sunday = monday + datetime.timedelta(days=6)
        if monday.year != sunday.year:
            return (
                f"{day_words(monday)}, {monday.year} to "
                f"{day_words(sunday)}, {sunday.year}"
            )
        return f"{day_words(monday)} to {day_words(sunday)}, {sunday.year}"

    def week_days(monday):
        return [monday + datetime.timedelta(days=n) for n in range(7)]

    def expected_lines(day):
        """What should be under one day, worked out from what is saved."""
        text = day.isoformat()
        lines = []
        for item in json.loads(saved_text())["items"]:
            first = item.get("date")
            if first is None:
                continue
            last = item.get("endDate") or first
            if first <= text <= last:
                lines.append(f"{item['title']} | {item['source']}")
        return lines

    # ----- Before any item -----

    def before_the_samples():
        page.evaluate("() => window.localStorage.clear()")
        reload()
        arrows = previous_arrow().count() + next_arrow().count()
        words = " / ".join(
            part.strip() for part in week_section().inner_text().splitlines() if part.strip()
        )
        ok = arrows == 0 and saved_week() is None and saved_text() is None
        return ok, (
            f"arrows on screen: {arrows}; the week section says: {words}; "
            f"saved in the browser: {saved_names() or 'nothing'}"
        )

    step("as built: before any item there are no arrows, and no week is remembered",
         before_the_samples)

    # ----- Owner check 1: the sample button opens January 11 -----

    def samples_open_january_11():
        kept["requests_at_start"] = len(requests_seen)
        sample_button().click()
        page.get_by_role("list", name="Days of the week").wait_for()
        kept["data"] = saved_text()
        kept["sample_week_lines"] = all_lines()
        arrows = (previous_arrow().count(), next_arrow().count())
        texts = [previous_arrow().inner_text().strip(), next_arrow().inner_text().strip()]
        ok = (
            week_line() == WEEK_LINE
            and day_headings() == WEEK_DAYS
            and saved_week() == "2027-01-11"
            and arrows == (1, 1)
            and len(kept["sample_week_lines"]) == 14
        )
        return ok, (
            f"week line: {week_line()}; the browser remembers the week as "
            f"{saved_week()}; arrows on screen: {arrows[0]} previous, {arrows[1]} next, "
            f"with the words {texts}; item lines: {len(kept['sample_week_lines'])}"
        )

    step(
        '"Load sample newsletters" opens the week of January 11, 2027, with one '
        "previous arrow and one next arrow (owner check 1)",
        samples_open_january_11,
    )

    # ----- Done means 1, 2, 4 and 5: one click on next -----

    def one_click_next():
        next_arrow().click()
        wait_for_week(NEXT_WEEK_LINE)
        days = day_headings()
        kept["next_week_lines"] = {day: lines_on(day) for day in days}
        ok = (
            week_line() == NEXT_WEEK_LINE
            and days == ["Monday, January 18", "Tuesday, January 19", "Wednesday, January 20",
                         "Thursday, January 21", "Friday, January 22", "Saturday, January 23",
                         "Sunday, January 24"]
        )
        return ok, f"week line: {week_line()}; days: {'; '.join(days)}"

    step(
        "one click on the next arrow shows January 18 to January 24, and the page "
        "says so with the first and last date (Done means 1 and 5)",
        one_click_next,
    )

    def no_school_monday():
        lines = lines_on("Monday, January 18")
        ok = len([l for l in lines if l.startswith("No school")]) == 1 \
            and lines[0].endswith("| Cedar Valley School District")
        return ok, f"Monday, January 18: {lines}"

    step('"No school" is under Monday, January 18 (Done means 1)', no_school_monday)

    def science_fair_thursday():
        lines = lines_on("Thursday, January 21")
        ok = lines == ["Science Fair | Ridgeview Middle School"]
        return ok, f"Thursday, January 21: {lines}"

    step("the Science Fair is under Thursday, January 21 (Done means 1, trap 5)",
         science_fair_thursday)

    def field_trip_friday():
        lines = lines_on("Friday, January 22")
        trips = [l for l in lines if "field trip" in l.lower()]
        ok = (
            len(trips) == 1
            and trips[0].endswith("| Maple Grove Elementary")
            and "permission" not in trips[0].lower()
        )
        return ok, f"Friday, January 22: {lines}"

    step("the field trip is under Friday, January 22 (Done means 1, trap 9 in part)",
         field_trip_friday)

    def nothing_on_wednesday():
        lines = lines_on("Wednesday, January 20")
        box = page.get_by_role("list", name="Days of the week").get_by_role("listitem") \
            .filter(has=page.get_by_role("heading", name="Wednesday, January 20", exact=True))
        words = " / ".join(
            part.strip() for part in box.first.inner_text().splitlines() if part.strip()
        )
        # Where the words "Science Fair" are in this week at all.
        where = [
            f"{line} under {day}"
            for day, day_lines in kept["next_week_lines"].items()
            for line in day_lines
            if "science fair" in line.lower()
        ]
        ok = (
            not [l for l in lines if "science fair" in l.lower()]
            and "science fair" not in words.lower()
            and where == [
                "Science Fair project boards due | Ridgeview Middle School under Tuesday, January 19",
                "Science Fair | Ridgeview Middle School under Thursday, January 21",
            ]
        )
        return ok, (
            f"the Wednesday box says: {words}; item lines under it: {lines}; the words "
            f'"Science Fair" in this week: {where}'
        )

    step(
        "nothing is shown under Wednesday, January 20 for the Science Fair "
        "(Done means 2, trap 5)",
        nothing_on_wednesday,
    )

    def report_cards_friday():
        lines = lines_on("Friday, January 22")
        cards = [l for l in lines if "report cards" in l.lower()]
        elsewhere = [
            f"{line} under {day}"
            for day, day_lines in kept["next_week_lines"].items()
            for line in day_lines
            if "report cards" in line.lower() and day != "Friday, January 22"
        ]
        ok = cards == ["Report cards go home | Ridgeview Middle School"] and not elsewhere
        return ok, f"Friday, January 22: {lines}; report cards under another day: {elsewhere or 'none'}"

    step("report cards show under Friday, January 22 (Done means 4, trap 4)",
         report_cards_friday)

    def next_week_whole():
        per_day = {day: len(lines) for day, lines in kept["next_week_lines"].items()}
        monday = datetime.date(2027, 1, 18)
        wrong = [
            day_words(day) for day in week_days(monday)
            if kept["next_week_lines"].get(day_words(day)) != expected_lines(day)
        ]
        fits = widths()
        SCREENSHOT.parent.mkdir(exist_ok=True)
        page.screenshot(path=str(SCREENSHOT), full_page=True)
        ok = not wrong and sum(per_day.values()) == 7 and fits["page"] <= fits["screen"]
        return ok, (
            f"item lines per day: {per_day}; days that differ from what is saved: "
            f"{wrong or 'none'}; page {fits['page']}, screen {fits['screen']}; "
            "screenshot taken with this week and the arrows on screen"
        )

    step(
        "the week of January 18 holds exactly the saved items of those seven days, "
        f"and nothing scrolls sideways at {PHONE_WIDTH} pixels wide",
        next_week_whole,
    )

    # ----- Owner check 2: remembered after a reload -----

    def remembered_after_reload():
        before = saved_week()
        reload()
        page.get_by_role("list", name="Days of the week").wait_for()
        lines = {day: lines_on(day) for day in day_headings()}
        ok = (
            before == "2027-01-18"
            and saved_week() == "2027-01-18"
            and week_line() == NEXT_WEEK_LINE
            and lines == kept["next_week_lines"]
            and saved_text() == kept["data"]
            # Changed in Task 24, try 2 (December 29, 2026), with the
            # owner's written yes. Before, this line was
            #   and saved_names() == sorted([STORAGE_KEY, WEEK_KEY])
            # On the branch clerk-sign-in Clerk's script saves names of
            # its own in the same storage. Names that start with
            # "__clerk_" are now left out of this one comparison. The
            # app's own two names must still be there, and any other
            # name still fails.
            and [name for name in saved_names() if not name.startswith("__clerk_")]
            == sorted([STORAGE_KEY, WEEK_KEY])
        )
        return ok, (
            f"after the reload: week line: {week_line()}; the same item lines as before: "
            f"{'yes' if lines == kept['next_week_lines'] else 'no'}; the browser remembers "
            f"the week as {saved_week()}; names saved in the browser: {saved_names()}; "
            f"the saved family and items are unchanged: "
            f"{'yes' if saved_text() == kept['data'] else 'no'}"
        )

    step(
        "after a reload the week of January 18 is still on screen (owner check 2)",
        remembered_after_reload,
    )

    # ----- Done means 3: one click on previous from January 11 -----

    def back_to_january_11():
        previous_arrow().click()
        wait_for_week(WEEK_LINE)
        lines = all_lines()
        ok = (
            week_line() == WEEK_LINE
            and day_headings() == WEEK_DAYS
            and lines == kept["sample_week_lines"]
            and saved_week() == "2027-01-11"
        )
        return ok, (
            f"week line: {week_line()}; the same {len(lines)} item lines as right after "
            f"the samples were loaded: {'yes' if lines == kept['sample_week_lines'] else 'no'}"
        )

    step("one click on the previous arrow from January 18 goes back to January 11, "
         "with the same items as before", back_to_january_11)

    def one_click_previous():
        previous_arrow().click()
        wait_for_week(PREVIOUS_WEEK_LINE)
        days = day_headings()
        friday = lines_on("Friday, January 8")
        every = all_lines()
        ok = (
            week_line() == PREVIOUS_WEEK_LINE
            and days == ["Monday, January 4", "Tuesday, January 5", "Wednesday, January 6",
                         "Thursday, January 7", "Friday, January 8", "Saturday, January 9",
                         "Sunday, January 10"]
            and len(friday) == 1
            and friday[0].startswith("Spirit Day")
            and friday[0].endswith("| Maple Grove Elementary")
            and every == friday
        )
        return ok, (
            f"week line: {week_line()}; Friday, January 8: {friday}; item lines in the "
            f"whole week: {len(every)}"
        )

    step(
        "from January 11, one click on the previous arrow shows January 4 to "
        "January 10, with Spirit Day under Friday, January 8 (Done means 3 and 5, trap 4)",
        one_click_previous,
    )

    def previous_week_after_reload():
        reload()
        page.get_by_role("list", name="Days of the week").wait_for()
        ok = (
            week_line() == PREVIOUS_WEEK_LINE
            and saved_week() == "2027-01-04"
            and len(lines_on("Friday, January 8")) == 1
        )
        return ok, (
            f"after the reload: week line: {week_line()}; the browser remembers the week "
            f"as {saved_week()}; Friday, January 8: {lines_on('Friday, January 8')}"
        )

    step("after a reload the week of January 4 is still on screen (owner check 2)",
         previous_week_after_reload)

    # ----- Done means 5: every week says which week it is -----

    def every_week_says_its_dates():
        # One more click back, to the week that runs over New Year, then
        # eight clicks forward, one week at a time, to February 22.
        previous_arrow().click()
        monday = datetime.date(2026, 12, 28)
        wait_for_week(week_words(monday))
        kept["new_year_line"] = week_line()
        wrong = []
        seen = []
        while True:
            line = week_line()
            days = day_headings()
            on_screen = {day: lines_on(day) for day in days}
            expected = {day_words(day): expected_lines(day) for day in week_days(monday)}
            if line != week_words(monday) or days != [day_words(d) for d in week_days(monday)]:
                wrong.append(f"{monday.isoformat()}: the page says {line}")
            elif on_screen != expected:
                wrong.append(f"{monday.isoformat()}: the items differ from what is saved")
            empty_words = page.get_by_text("Nothing on this day.").count()
            if empty_words != len([d for d in on_screen if not on_screen[d]]):
                wrong.append(f"{monday.isoformat()}: an empty day does not say so")
            seen.append(f"{line} ({sum(len(v) for v in on_screen.values())})")
            if monday >= datetime.date(2027, 2, 22):
                break
            monday += datetime.timedelta(days=7)
            next_arrow().click()
            wait_for_week(week_words(monday))
        kept["far_week_line"] = week_line()
        dated = len([i for i in json.loads(saved_text())["items"] if i.get("date")])
        return not wrong and len(seen) == 9, (
            f"{len(seen)} weeks in a row, one click each, with the number of item lines: "
            f"{'; '.join(seen)}; weeks that were wrong: {wrong or 'none'}; saved items "
            f"with a date: {dated}"
        )

    step(
        "nine weeks in a row, each one click on, each show their own first and last "
        "date, their seven days, and exactly the saved items of those days "
        "(Done means 5)",
        every_week_says_its_dates,
    )

    # Changed in Task 15, try 1. Before, this check was named "an item
    # with no date is under no day (item rules; Reminders come in Task
    # 15)" and wanted the titles of the two undated sample items nowhere
    # on the whole page. Task 15 builds the Reminders section, which is
    # where the item rules put them, so they are on the page now. The
    # check still wants them nowhere in the week section. Where they are
    # shown instead is checked by the Task 15 checks.
    def no_date_items_under_no_day():
        # Read from the walk above: no item without a date was under a day,
        # because every day matched what is saved for that day. Here: the
        # words of the two undated sample items are not in the week section.
        week = week_section().inner_text().lower()
        undated = [i["title"] for i in json.loads(saved_text())["items"] if not i.get("date")]
        found = [title for title in undated if title.lower() in week]
        return len(undated) == 2 and not found, (
            f"saved items with no date: {undated}; in the week section now: {found or 'none'}"
        )

    step("an item with no date is under no day: its words are nowhere in the week "
         "section (item rules)", no_date_items_under_no_day)

    # ----- The keyboard -----

    def keyboard_works():
        before = week_line()
        previous_arrow().focus()
        page.keyboard.press("Enter")
        wait_for_week("Monday, February 15 to Sunday, February 21, 2027")
        middle = week_line()
        next_arrow().focus()
        page.keyboard.press("Space")
        wait_for_week(before)
        ok = middle == "Monday, February 15 to Sunday, February 21, 2027" and week_line() == before
        return ok, f"from {before}: Enter on the previous arrow gave {middle}; Space on the next arrow gave {week_line()}"

    step("the arrows work from the keyboard, with Enter and with Space", keyboard_works)

    # ----- The question and the week -----

    def saying_no_keeps_the_week():
        before_line, before_week = week_line(), saved_week()
        sample_button().click()
        question().wait_for()
        while_asking = (week_line(), saved_week())
        question().get_by_role("button", name="No, keep mine").click()
        question().wait_for(state="detached")
        ok = (
            while_asking == (before_line, before_week)
            and week_line() == before_line
            and saved_week() == before_week == "2027-02-22"
            and saved_text() == kept["data"]
        )
        return ok, (
            f"before: {before_line}; while the question shows: {while_asking[0]}; after "
            f'"No, keep mine": {week_line()}; the browser remembers the week as {saved_week()}'
        )

    step('saying "No, keep mine" keeps the week on screen', saying_no_keeps_the_week)

    def samples_again_open_january_11():
        before = week_line()
        sample_button().click()
        question().get_by_role("button", name="Yes, replace").click()
        question().wait_for(state="detached")
        wait_for_week(WEEK_LINE)
        lines = all_lines()
        ok = (
            before == "Monday, February 22 to Sunday, February 28, 2027"
            and week_line() == WEEK_LINE
            and saved_week() == "2027-01-11"
            and lines == kept["sample_week_lines"]
            and saved_text() == kept["data"]
        )
        return ok, (
            f"before: {before}; after \"Yes, replace\": {week_line()}; the browser "
            f"remembers the week as {saved_week()}; item lines: {len(lines)}"
        )

    step(
        "loading the samples again from another week opens January 11 again "
        "(owner check 1: the button names its week)",
        samples_again_open_january_11,
    )

    def samples_reload_january_11():
        reload()
        page.get_by_role("list", name="Days of the week").wait_for()
        ok = week_line() == WEEK_LINE and saved_week() == "2027-01-11"
        return ok, f"after a reload: week line: {week_line()}; remembered: {saved_week()}"

    step("after a reload the week of January 11 is still on screen (owner checks 1 and 2)",
         samples_reload_january_11)

    # ----- A remembered week that is damaged, or missing -----

    def damaged_week():
        page.evaluate("([key, text]) => window.localStorage.setItem(key, text)",
                      [WEEK_KEY, "not a week"])
        reload()
        page.get_by_role("list", name="Days of the week").wait_for()
        with_damage = week_line()
        page.evaluate("key => window.localStorage.removeItem(key)", WEEK_KEY)
        reload()
        page.get_by_role("list", name="Days of the week").wait_for()
        with_none = week_line()
        arrows = previous_arrow().count() + next_arrow().count()
        ok = with_damage == WEEK_LINE and with_none == WEEK_LINE and arrows == 2 \
            and saved_text() == kept["data"]
        return ok, (
            f'with "not a week" saved as the week: {with_damage}; with no week saved '
            f"(as on a device that saved items before Task 12): {with_none}; arrows on "
            f"screen: {arrows}; the saved family and items are unchanged: "
            f"{'yes' if saved_text() == kept['data'] else 'no'}"
        )

    step(
        "a damaged remembered week, or none, does not break the page: it opens on "
        "the week the items pick, with both arrows",
        damaged_week,
    )

    # ----- Nothing is sent anywhere -----

    def arrows_send_nothing():
        sent = requests_seen[kept["requests_at_start"]:]
        api = [f"{method} {url}" for method, url in sent
               if urlsplit(url).path.startswith("/api")]
        not_get = [
            f"{method} {url}" for method, url in sent
            if method != "GET"
            and not (method == "WEBSOCKET" and urlsplit(url).path.startswith("/_next/"))
        ]
        other = [url for _, url in sent if is_other_address(url)]
        first_parts = sorted({urlsplit(url).path.split("/")[1] for _, url in sent})
        ok = not api and not not_get and not other
        return ok, (
            f"requests since the first Task 12 click: {len(sent)}, all of them page "
            f"reloads of this computer's own app (first part of each path: {first_parts}); "
            f"to an /api address: {api or 'none'}; not a plain GET: {not_get or 'none'}; "
            f"to another address: {other or 'none'}"
        )

    step("the arrows and the sample button send nothing to a server", arrows_send_nothing)

    def arrow_sizes():
        boxes = [previous_arrow().bounding_box(), next_arrow().bounding_box()]
        fits = widths()
        inside = all(b["x"] >= 0 and b["x"] + b["width"] <= fits["screen"] for b in boxes)
        apart = boxes[0]["x"] + boxes[0]["width"] <= boxes[1]["x"] \
            or boxes[0]["y"] + boxes[0]["height"] <= boxes[1]["y"]
        ok = inside and apart and fits["page"] <= fits["screen"]
        return ok, (
            f"previous arrow {round(boxes[0]['width'])} by {round(boxes[0]['height'])} "
            f"pixels, next arrow {round(boxes[1]['width'])} by {round(boxes[1]['height'])} "
            f"pixels; both inside the screen: {'yes' if inside else 'no'}; they do not "
            f"overlap: {'yes' if apart else 'no'}; page {fits['page']}, screen {fits['screen']}"
        )

    step(f"both arrows fit on the screen at {PHONE_WIDTH} pixels wide and do not overlap",
         arrow_sizes)

    results.append((
        "Task 12, for the owner to read, not a check of the task: how the week that "
        "runs over New Year is written",
        True,
        kept.get("new_year_line", "not seen"),
    ))

    return results


# ---------------------------------------------------------------------
# Task 13: the child tag in the child's color and the original sentence
# on every item, and the owner's extra check on the week over New Year.
# It clicks the sample button, the two arrows, and "Change" and "Remove"
# in the family section. It types no passcode and sends no paste. Its
# last checks put a made-up family and made-up items into the browser
# storage, the way the Task 10 check does.
# ---------------------------------------------------------------------

EARLY_RELEASE = "Early release for teacher training"
FIELD_TRIP = "3rd grade field trip to the Science Discovery Museum"
FIELD_TRIP_SENTENCE = "Our 3rd graders visit the Science Discovery Museum on Friday, January 22."
NO_SCHOOL = "No school: Martin Luther King Jr. Day"
NEW_YEAR_LINE = "Monday, December 28, 2026 to Sunday, January 3, 2027"
WHITE = "rgb(255, 255, 255)"


def contrast(color_a, color_b):
    """How far apart two colors are for reading, from 1 (the same) to 21."""
    def light(color):
        parts = [int(n) / 255 for n in re.findall(r"\d+", color)[:3]]
        parts = [p / 12.92 if p <= 0.03928 else ((p + 0.055) / 1.055) ** 2.4 for p in parts]
        return 0.2126 * parts[0] + 0.7152 * parts[1] + 0.0722 * parts[2]
    high, low = sorted([light(color_a), light(color_b)], reverse=True)
    return (high + 0.05) / (low + 0.05)


def tag_and_sentence_checks(page, requests_seen):
    """The on-screen checks for Task 13. Returns a list of (name, passed, detail)."""
    import datetime

    results = []
    kept = {}

    def step(name, check):
        """Run one check. A crash in a check is a FAIL, not the end of the run."""
        try:
            passed, detail = check()
        except Exception as error:
            first_line = str(error).strip().splitlines()[0] if str(error).strip() else repr(error)
            passed, detail = False, f"could not finish: {first_line}"
        results.append((f"Task 13: {name}", bool(passed), detail))

    def saved_text():
        return page.evaluate("key => window.localStorage.getItem(key)", STORAGE_KEY)

    def saved():
        return json.loads(saved_text())

    def set_week(monday):
        page.evaluate("([key, text]) => window.localStorage.setItem(key, text)",
                      [WEEK_KEY, monday])

    def reload():
        page.reload(wait_until="load")
        wait_for_quiet_network(page)
        page.get_by_role("form", name="Add a child").wait_for()

    def sample_button():
        return page.get_by_role("button", name=BUTTON_WORDS, exact=True)

    def previous_arrow():
        return page.get_by_role("button", name=PREVIOUS_WORDS, exact=True)

    def next_arrow():
        return page.get_by_role("button", name=NEXT_WORDS, exact=True)

    def week_section():
        return page.locator('section[aria-labelledby="week-heading"]')

    def week_line():
        return week_section().locator("p").first.inner_text().strip()

    def wait_for_week(line):
        week_section().locator("p").first.filter(has_text=line).wait_for()

    def day_headings():
        return [
            text.strip()
            for text in page.get_by_role("list", name="Days of the week")
            .get_by_role("heading").all_inner_texts()
        ]

    def week_items():
        return [item for day in day_headings() for item in items_under(page, day)]

    def with_title(items, title):
        return [item for item in items if item["title"] == title]

    def tag_pairs(item):
        return [(tag["name"], tag["color"]) for tag in item["tags"]]

    def tag_names(item):
        return [tag["name"] for tag in item["tags"]]

    def family_row(name):
        return page.get_by_role("list", name="Children").get_by_role("listitem") \
            .filter(has_text=name)

    def dot_color(name):
        """The color of the round dot beside a child in the family list."""
        return family_row(name).locator('span[aria-hidden="true"]').first.evaluate(
            "el => getComputedStyle(el).backgroundColor"
        )

    def saved_color(name):
        found = [c["color"] for c in saved()["children"] if c["name"] == name]
        return hex_to_rgb(found[0]) if len(found) == 1 else None

    def widths():
        return page.evaluate(
            """() => ({
                page: Math.max(
                    document.documentElement.scrollWidth,
                    document.body.scrollWidth
                ),
                screen: document.documentElement.clientWidth,
            })"""
        )

    # Worked out here, apart from the app's own code.
    def day_words(day):
        return f"{day.strftime('%A')}, {day.strftime('%B')} {day.day}"

    def week_days(monday):
        return [monday + datetime.timedelta(days=n) for n in range(7)]

    def clock_words(time):
        if not time:
            return None
        hours, minutes = time.split(":")
        hours = int(hours)
        return f"{12 if hours % 12 == 0 else hours % 12}:{minutes} {'AM' if hours < 12 else 'PM'}"

    def time_words(item):
        start, end = clock_words(item.get("startTime")), clock_words(item.get("endTime"))
        if start is None:
            return None
        return start if end is None else f"{start} to {end}"

    def expected_under(day):
        """What one day should show, worked out from what is saved."""
        data = saved()
        text = day.isoformat()
        expected = []
        for item in data["items"]:
            first = item.get("date")
            if first is None:
                continue
            last = item.get("endDate") or first
            if first <= text <= last:
                names = item.get("childNames", [])
                time = time_words(item)
                expected.append({
                    "title": item["title"],
                    "source": [item["source"]],
                    "times": [time] if time else [],
                    # One tag for each child the item is for, in the order
                    # of the family list, in the color the child has now.
                    "tags": [(c["name"], hex_to_rgb(c["color"]))
                             for c in data["children"] if c["name"] in names],
                    "sentences": [item["originalSentence"]],
                    # Added in Task 15, try 1: the labels the item should
                    # show, from what is saved for it.
                    "labels": expected_labels(item),
                })
        return expected

    # Added in Task 15, try 1. Since the two labels are read apart from
    # the source name (see items_in_list), this comparison also says which
    # labels an item must show: "Only if <condition>" when the item is
    # saved as only-if, "Not applicable" when it is saved as not
    # applicable, and nothing else. So a label on the wrong item, or a
    # missing one, makes the Task 13 checks fail.
    def expected_labels(item):
        labels = []
        if item.get("onlyIf") is True:
            labels.append(f"Only if {item.get('onlyIfCondition') or ''}".strip())
        if item.get("notApplicable") is True:
            labels.append("Not applicable")
        return labels

    def shown(item):
        return {
            "title": item["title"],
            "source": item["rest"],
            "times": item["times"],
            "tags": tag_pairs(item),
            "sentences": item["sentences"],
            "labels": [one["text"] for one in item["only_if"] + item["not_applicable"]],
        }

    def faults(item, screen_width):
        """What is wrong with how one item shows its tags and its sentence."""
        wrong = []
        for tag in item["tags"]:
            if not tag["shown"]:
                wrong.append(f"the tag {tag['name']} cannot be seen")
            if tag["name"] != tag["mark"] or not tag["name"]:
                wrong.append(f"a tag is marked {tag['mark']} but reads \"{tag['name']}\"")
            if tag["left"] < 0 or tag["right"] > screen_width + 0.5:
                wrong.append(f"the tag {tag['name']} runs off the screen")
            if contrast(tag["words"], tag["color"]) < 4.5:
                wrong.append(f"the name on the tag {tag['name']} is hard to read")
        if item["tag_lines_missing"]:
            wrong.append(f"tag names not in the item's text: {item['tag_lines_missing']}")
        if len(item["sentences"]) != 1 or not item["sentences"][0]:
            wrong.append(f"{len(item['sentences'])} sentences")
        box = item["sentence_box"]
        if box is None or not box["shown"]:
            wrong.append("the sentence cannot be seen")
        elif box["left"] < 0 or box["right"] > screen_width + 0.5:
            wrong.append("the sentence runs off the screen")
        return [f"{item['title']}: {w}" for w in wrong]

    # ----- The samples, the week of January 11 -----

    def load_samples():
        page.evaluate("() => window.localStorage.clear()")
        reload()
        kept["requests_at_start"] = len(requests_seen)
        sample_button().click()
        page.get_by_role("list", name="Days of the week").wait_for()
        kept["week"] = week_items()
        kept["lily"] = dot_color("Lily")
        kept["ava"] = dot_color("Ava")
        ok = week_line() == WEEK_LINE and len(kept["week"]) == 14
        return ok, (
            f"week line: {week_line()}; item lines: {len(kept['week'])}; Lily's dot in "
            f"the family list is {kept['lily']}, Ava's is {kept['ava']}"
        )

    step("the samples are loaded and the week of January 11 is on screen", load_samples)

    def one_tag(title, day, name):
        items = with_title(items_under(page, day), title)
        color = kept["lily" if name == "Lily" else "ava"]
        ok = (
            len(items) == 1
            and tag_pairs(items[0]) == [(name, color)]
            and color == saved_color(name)
            and items[0]["tags"][0]["shown"]
            and name in items[0]["text"]
        )
        return ok, (
            f"under {day}, \"{title}\" shows the tags "
            f"{[(t['name'], t['color'], 'words ' + t['words']) for i in items for t in i['tags']]}; "
            f"{name}'s dot in the family list is {color}; {name}'s saved color is "
            f"{saved_color(name)}"
        )

    step("Family Math Night shows a tag \"Lily\" in Lily's color (Done means 1)",
         lambda: one_tag(MATH_NIGHT, "Thursday, January 14", "Lily"))
    step("the Winter Band Concert shows a tag \"Ava\" in Ava's color (Done means 1)",
         lambda: one_tag(CONCERT, "Thursday, January 14", "Ava"))

    def colors_differ():
        math = with_title(kept["week"], MATH_NIGHT)[0]["tags"][0]["color"]
        concert = with_title(kept["week"], CONCERT)[0]["tags"][0]["color"]
        ok = kept["lily"] != kept["ava"] and math != concert
        return ok, (
            f"in the family list: Lily {kept['lily']}, Ava {kept['ava']}; on the tags: "
            f"Lily {math}, Ava {concert}"
        )

    step("Lily's color and Ava's color are different (Done means 2)", colors_differ)

    def early_release_lily():
        wednesday = items_under(page, "Wednesday, January 13")
        release = with_title(wednesday, EARLY_RELEASE)
        ok = (
            len(release) == 1
            and tag_pairs(release[0]) == [("Lily", kept["lily"])]
            and release[0]["times"] == ["12:15 PM"]
        )
        return ok, (
            "under Wednesday, January 13: "
            + " ; ".join(
                f"{i['title']} / time {i['times'] or 'none'} / tags {tag_names(i)}"
                for i in release
            )
        )

    step("the early release on January 13 shows Lily's tag and the time 12:15 PM "
         "(Done means 3, trap 3)", early_release_lily)

    def full_day_ava():
        wednesday = items_under(page, "Wednesday, January 13")
        for_ava = [i for i in wednesday
                   if "Ava" in tag_names(i) and "Lily" not in tag_names(i)]
        full_day = [i for i in for_ava if "regular full day" in i["text"].lower()]
        # No item for Ava on that day is an early release or shows 12:15.
        early = [i["title"] for i in wednesday if "Ava" in tag_names(i)
                 and ("early release" in i["title"].lower() or "12:15 PM" in i["times"])]
        ok = (
            len(full_day) == 1
            and tag_pairs(full_day[0]) == [("Ava", kept["ava"])]
            and not early
        )
        return ok, (
            "under Wednesday, January 13, the items with Ava's tag and not Lily's: "
            + " ; ".join(
                f"{i['title']} / time {i['times'] or 'none'} / tags {tag_names(i)} / "
                f"sentence \"{' '.join(i['sentences'])}\""
                for i in for_ava
            )
            + f"; of these, saying \"regular full day\": {[i['title'] for i in full_day]}; "
            f"items with Ava's tag that are an early release or show 12:15 PM: {early or 'none'}"
        )

    step("an item on January 13 with Ava's tag says it is a regular full day "
         "(Done means 3, trap 3)", full_day_ava)

    def every_item_has_a_tag():
        fewest = min(len(i["tags"]) for i in kept["week"])
        none = [i["title"] for i in kept["week"] if not i["tags"]]
        per_item = [f"{i['title']}: {'+'.join(tag_names(i))}" for i in kept["week"]]
        ok = len(kept["week"]) == 14 and fewest >= 1 and not none
        return ok, (
            f"{len(kept['week'])} item lines, the fewest tags on one: {fewest}; with no "
            f"tag: {none or 'none'}; the tags: {' ; '.join(per_item)}"
        )

    step("every item in the week of January 11 has at least one child tag (Done means 4)",
         every_item_has_a_tag)

    def week_as_saved(monday):
        """Compare every day of the week on screen with what is saved."""
        wrong = []
        count = 0
        for day in week_days(monday):
            on_screen = [shown(i) for i in items_under(page, day_words(day))]
            count += len(on_screen)
            if on_screen != expected_under(day):
                wrong.append(day_words(day))
        return wrong, count

    def january_11_as_saved():
        wrong, count = week_as_saved(datetime.date(2027, 1, 11))
        return not wrong and count == 14, (
            f"{count} item lines compared, each with its title, time, source, tags "
            f"with their colors, and sentence; days that differ: {wrong or 'none'}"
        )

    step("each item of the week of January 11 shows the title, the time, the source, "
         "the tags (in family order, in each child's color) and the sentence that are "
         "saved for it", january_11_as_saved)

    def sentences_with_no_click():
        screen = widths()["screen"]
        wrong = [w for i in kept["week"] for w in faults(i, screen)]
        clickable = [i["title"] for i in kept["week"] if i["clickable"]]
        by_title = {}
        for item in saved()["items"]:
            by_title.setdefault(item["title"], set()).add(item["originalSentence"])
        not_the_saved_one = [
            i["title"] for i in kept["week"]
            if len(i["sentences"]) != 1 or i["sentences"][0] not in by_title.get(i["title"], set())
        ]
        ok = not wrong and not clickable and not not_the_saved_one and len(kept["week"]) == 14
        example = kept["week"][0]
        return ok, (
            f"{len(kept['week']) - len(not_the_saved_one)} of {len(kept['week'])} items "
            f"show their saved sentence, with nothing clicked since the samples were "
            f"loaded; things to click inside an item: {clickable or 'none'}; faults: "
            f"{wrong or 'none'}; for example \"{example['title']}\" shows: "
            f"{SENTENCE_WORDS} {example['sentences'][0] if example['sentences'] else ''}"
        )

    step("every item of the week of January 11 shows its original sentence, with no "
         "click (Done means 6)", sentences_with_no_click)

    def tags_can_be_read():
        screen = widths()
        tags = [t for i in kept["week"] for t in i["tags"]]
        words = sorted({t["words"] for t in tags})
        lowest = min(contrast(t["words"], t["color"]) for t in tags)
        heights = sorted({round(t["height"]) for t in tags})
        SCREENSHOT.parent.mkdir(exist_ok=True)
        page.screenshot(path=str(SCREENSHOT), full_page=True)
        ok = (
            all(t["shown"] and t["name"] == t["mark"] for t in tags)
            and all(t["left"] >= 0 and t["right"] <= screen["screen"] + 0.5 for t in tags)
            and lowest >= 4.5
            and screen["page"] <= screen["screen"]
        )
        return ok, (
            f"{len(tags)} tags in the week; each has the child's name written on it; "
            f"color of the words: {words}; lowest contrast between the words and the "
            f"tag color: {lowest:.1f} to 1; tag heights in pixels: {heights}; all inside "
            f"the screen; page {screen['page']}, screen {screen['screen']}; screenshot "
            "taken with the tags and sentences on screen"
        )

    step(f"the name is written on every tag and can be read, and nothing scrolls "
         f"sideways at {PHONE_WIDTH} pixels wide", tags_can_be_read)

    # Changed in Task 16, try 1. Before, this check was named "nothing is
    # built ahead on screen: no checkbox, no paste box, no passcode box"
    # and wanted 0 checkboxes anywhere on the page. Task 16 builds the
    # to-do list, which has one checkbox for each to-do, so with the
    # samples on screen the page is meant to hold checkboxes. The check
    # now wants 0 checkboxes outside the to-do section (the week, the
    # Reminders and the family still hold none). Paste boxes, passcode
    # boxes and the two buttons of the week section are counted as before.
    # How many checkboxes the to-do section holds is checked by the Task
    # 16 checks.
    def nothing_built_ahead():
        boxes = page.locator('input[type="checkbox"]').count()
        outside = checkboxes_outside_todo(page)
        paste = page.locator("textarea").count()
        passcode = page.locator('input[type="password"]').count()
        buttons = week_section().get_by_role("button").count()
        ok = outside == 0 and paste == 0 and passcode == 0 and buttons == 2
        return ok, (
            f"checkboxes outside the to-do section: {outside} (on the whole page: "
            f"{boxes}); paste boxes: {paste}; passcode boxes: "
            f"{passcode}; buttons in the week section: {buttons} (the two arrows)"
        )

    step("nothing is built ahead on screen: no checkbox outside the to-do list, no "
         "paste box, no passcode box", nothing_built_ahead)

    # ----- The week of January 18 -----

    def no_school_both_tags():
        next_arrow().click()
        wait_for_week(NEXT_WEEK_LINE)
        kept["next_week"] = week_items()
        monday = with_title(items_under(page, "Monday, January 18"), NO_SCHOOL)
        ok = (
            len(monday) == 1
            and tag_pairs(monday[0]) == [("Lily", kept["lily"]), ("Ava", kept["ava"])]
            and all(t["shown"] for t in monday[0]["tags"])
        )
        return ok, (
            f"week line: {week_line()}; under Monday, January 18, \"{NO_SCHOOL}\" shows "
            f"the tags {[tag_pairs(i) for i in monday]}"
        )

    step("\"No school\" on January 18 shows both Lily's and Ava's tags (Done means 8)",
         no_school_both_tags)

    def field_trip_sentence():
        friday = with_title(items_under(page, "Friday, January 22"), FIELD_TRIP)
        screen = widths()["screen"]
        ok = (
            len(friday) == 1
            and len(friday[0]["sentences"]) == 1
            and FIELD_TRIP_SENTENCE in friday[0]["sentences"][0]
            and not faults(friday[0], screen)
            and friday[0]["clickable"] == 0
            and tag_pairs(friday[0]) == [("Lily", kept["lily"])]
        )
        return ok, (
            f"under Friday, January 22, \"{FIELD_TRIP}\" shows, with no click: "
            f"{SENTENCE_WORDS} {' '.join(i['sentences'][0] for i in friday if i['sentences'])} "
            f"/// the sentence the task quotes is in it word for word: "
            f"{'yes' if friday and friday[0]['sentences'] and FIELD_TRIP_SENTENCE in friday[0]['sentences'][0] else 'no'}; "
            f"it is the whole of what the item shows as its sentence: "
            f"{'yes' if friday and friday[0]['sentences'] == [FIELD_TRIP_SENTENCE] else 'no'}"
        )

    step("the field trip shows the sentence \"Our 3rd graders visit the Science "
         "Discovery Museum on Friday, January 22.\" (Done means 5)", field_trip_sentence)

    def january_18_as_saved():
        wrong, count = week_as_saved(datetime.date(2027, 1, 18))
        screen = widths()["screen"]
        bad = [w for i in kept["next_week"] for w in faults(i, screen)]
        return not wrong and count == 7 and not bad, (
            f"{count} item lines compared; days that differ: {wrong or 'none'}; faults: "
            f"{bad or 'none'}"
        )

    step("each item of the week of January 18 shows the title, time, source, tags and "
         "sentence that are saved for it, with no click", january_18_as_saved)

    # ----- The owner's extra check: the week over New Year -----

    def new_year_week():
        lines = []
        for _ in range(3):
            previous_arrow().click()
        wait_for_week("December 28")
        on_new_year = week_line()
        lines.append(on_new_year)
        previous_arrow().click()
        wait_for_week("December 21")
        before = week_line()
        lines.append(before)
        next_arrow().click()
        wait_for_week("December 28")
        again = week_line()
        next_arrow().click()
        wait_for_week("January 4")
        after = week_line()
        lines.append(after)
        previous_arrow().click()
        wait_for_week("December 28")
        reload()
        page.get_by_role("list", name="Days of the week").wait_for()
        after_reload = week_line()
        days = day_headings()
        ok = (
            on_new_year == NEW_YEAR_LINE
            and again == NEW_YEAR_LINE
            and after_reload == NEW_YEAR_LINE
            and re.findall(r"\b\d{4}\b", on_new_year) == ["2026", "2027"]
            and before == "Monday, December 21 to Sunday, December 27, 2026"
            and after == PREVIOUS_WEEK_LINE
            and days[0] == "Monday, December 28" and days[6] == "Sunday, January 3"
        )
        return ok, (
            f"three clicks back from January 18: {on_new_year}; one more back: {before}; "
            f"forward again: {again}; one more forward: {after}; back, then after a "
            f"reload: {after_reload}; its days: {days[0]} to {days[6]}"
        )

    step("owner's extra check: the week that crosses New Year shows both years, "
         "\"Monday, December 28, 2026 to Sunday, January 3, 2027\", and the weeks "
         "beside it show one year", new_year_week)

    # ----- Every week that holds a sample item -----

    def every_week_as_saved():
        # The page is on the week of December 28. Nine weeks, one click each.
        monday = datetime.date(2026, 12, 28)
        screen = widths()["screen"]
        wrong, bad, seen, no_tag = [], [], [], []
        total = 0
        while True:
            differ, count = week_as_saved(monday)
            total += count
            items = week_items()
            wrong += differ
            bad += [w for i in items for w in faults(i, screen)]
            bad += [f"{i['title']}: something to click" for i in items if i["clickable"]]
            no_tag += [i["title"] for i in items if not i["tags"]]
            seen.append(f"{week_line()} ({count})")
            if monday >= datetime.date(2027, 2, 22):
                break
            monday += datetime.timedelta(days=7)
            next_arrow().click()
            wait_for_week(day_words(monday))
        data = saved()
        not_applicable = sorted(i["title"] for i in data["items"]
                                if i.get("notApplicable") and i.get("date"))
        ok = (
            not wrong and not bad and total == 27 and len(seen) == 9
            and sorted(no_tag) == not_applicable and len(not_applicable) == 2
        )
        return ok, (
            f"{len(seen)} weeks, with the number of item lines: {'; '.join(seen)}; "
            f"{total} item lines in all, each compared with what is saved (title, time, "
            f"source, tags, sentence); days that differ: {wrong or 'none'}; faults: "
            f"{bad or 'none'}; items that show no tag: {sorted(no_tag)}; saved as not "
            f"applicable: {not_applicable}"
        )

    step("in every week from December 28 to February 22, every item shows its "
         "original sentence with no click and the tags saved for it; only the two "
         "\"not applicable\" items show no tag (Done means 6, item rules)",
         every_week_as_saved)

    # ----- Done means 7: Lily's color is changed -----

    def change_lilys_color():
        set_week("2027-01-11")
        reload()
        page.get_by_role("list", name="Days of the week").wait_for()
        before_items = week_items()
        before_lines = [item_line(i) for i in before_items]
        before = sorted({t["color"] for i in before_items for t in i["tags"] if t["name"] == "Lily"})
        page.get_by_role("button", name="Change Lily", exact=True).click()
        form = page.get_by_role("form", name="Change Lily")
        form.get_by_label("Color").select_option(label="Green")
        form.get_by_role("button", name="Save changes").click()
        form.wait_for(state="detached")
        # No reload. Read the week again.
        items = week_items()
        green = hex_to_rgb("#15803D")
        lily = [t["color"] for i in items for t in i["tags"] if t["name"] == "Lily"]
        ava = [t["color"] for i in items for t in i["tags"] if t["name"] == "Ava"]
        kept["lily_new"] = green
        ok = (
            before == [kept["lily"]]
            and len(lily) >= 5 and set(lily) == {green}
            and len(ava) >= 5 and set(ava) == {kept["ava"]}
            and dot_color("Lily") == green
            and saved_color("Lily") == green
            and [item_line(i) for i in items] == before_lines
            and [tag_names(i) for i in items] == [tag_names(i) for i in before_items]
            and len(saved()["items"]) == 27
            and week_line() == WEEK_LINE
        )
        return ok, (
            f"Lily's tags before: {before}; after choosing Green in the family list, "
            f"with no reload: {len(lily)} tags, colors {sorted(set(lily))}; her dot in "
            f"the family list: {dot_color('Lily')}; Ava's {len(ava)} tags: "
            f"{sorted(set(ava))}; the same items with the same tag names: "
            f"{'yes' if [item_line(i) for i in items] == before_lines else 'no'}"
        )

    step("after Lily's color is changed in the family list, her tags have the new "
         "color at once, and Ava's are unchanged (Done means 7)", change_lilys_color)

    def new_color_in_another_week_and_after_reload():
        next_arrow().click()
        wait_for_week(NEXT_WEEK_LINE)
        monday = with_title(items_under(page, "Monday, January 18"), NO_SCHOOL)
        no_reload = [tag_pairs(i) for i in monday]
        reload()
        page.get_by_role("list", name="Days of the week").wait_for()
        monday = with_title(items_under(page, "Monday, January 18"), NO_SCHOOL)
        lily = sorted({t["color"] for i in week_items() for t in i["tags"] if t["name"] == "Lily"})
        expected = [[("Lily", kept["lily_new"]), ("Ava", kept["ava"])]]
        ok = (
            no_reload == expected
            and [tag_pairs(i) for i in monday] == expected
            and lily == [kept["lily_new"]]
        )
        return ok, (
            f"in the week of January 18, \"{NO_SCHOOL}\" shows {no_reload}; after a "
            f"reload: {[tag_pairs(i) for i in monday]}; every Lily tag of that week: {lily}"
        )

    step("the new color is on her tags in another week too, and still after a reload "
         "(Done means 7)", new_color_in_another_week_and_after_reload)

    # ----- Item rules: a child is removed -----

    def removed_child_loses_tags_only():
        before = week_items()
        page.get_by_role("button", name="Remove Ava", exact=True).click()
        page.get_by_role("group", name="Remove Ava?").get_by_role("button", name="Yes, remove").click()
        family_row("Ava").wait_for(state="detached")
        after = week_items()
        still_ava = [i["title"] for i in after if "Ava" in tag_names(i)]
        expected_tags = [[n for n in tag_names(i) if n != "Ava"] for i in before]
        no_tag = [i["title"] for i in after if not i["tags"]]
        screen = widths()["screen"]
        bad = [w for i in after for w in faults(i, screen)]
        ok = (
            [item_line(i) for i in after] == [item_line(i) for i in before]
            and [i["sentences"] for i in after] == [i["sentences"] for i in before]
            and len(after) == 7
            and not still_ava
            and [tag_names(i) for i in after] == expected_tags
            and len(saved()["items"]) == 27
            and not bad
        )
        return ok, (
            f"item lines before: {len(before)}, after: {len(after)}, the same titles, "
            f"sources and sentences: "
            f"{'yes' if [item_line(i) for i in after] == [item_line(i) for i in before] else 'no'}; "
            f"items still showing an Ava tag: {still_ava or 'none'}; items that now "
            f"show no tag: {no_tag}; items saved: {len(saved()['items'])}"
        )

    step("item rules: after Ava is removed, no item is gone, every item still shows "
         "its sentence, and only her tags are gone", removed_child_loses_tags_only)

    # ----- Made-up children and items, so a typed-in answer would show -----

    def made_up_item(item_id, title, date, child_names, start=None, end=None):
        return {
            "id": item_id,
            "title": title,
            "date": date,
            "endDate": None,
            "startTime": start,
            "endTime": end,
            "kind": "event",
            "actionNeeded": False,
            "source": "Area Q Schools",
            "forWhom": "all",
            "onlyIf": False,
            "onlyIfCondition": None,
            "originalSentence": f"{title} is a made-up event, written for this check only.",
            "childNames": child_names,
            "notApplicable": len(child_names) == 0,
            "conflictsWith": [],
        }

    PINK, BLUE = hex_to_rgb("#BE185D"), hex_to_rgb("#1D4ED8")

    def made_up_family_and_items():
        data = {
            "children": [
                {"name": "Juno", "grade": "K", "school": "Birch Lane School", "color": "#BE185D"},
                {"name": "Milo", "grade": "5", "school": "Stone Bridge School", "color": "#1D4ED8"},
            ],
            "districtSources": ["Area Q Schools"],
            "items": [
                made_up_item("made-up-1", "Made-up kite day", "2031-05-08", ["Milo", "Juno"],
                             "09:05", "10:20"),
                made_up_item("made-up-2", "Made-up drum day", "2031-05-08", []),
                made_up_item("made-up-3", "Made-up pond day", "2031-05-08", ["Zed"], "00:30"),
                made_up_item("made-up-4", "Made-up lantern day", "2031-12-31", ["Juno"]),
            ],
            "checkedIds": [],
        }
        page.evaluate("([key, text]) => window.localStorage.setItem(key, text)",
                      [STORAGE_KEY, json.dumps(data)])
        set_week("2031-05-05")
        reload()
        page.get_by_role("list", name="Days of the week").wait_for()
        thursday = items_under(page, "Thursday, May 8")
        seen = [shown(i) for i in thursday]
        sentence = "{} is a made-up event, written for this check only."
        # Changed in Task 15, try 1. Before, the three expected items had
        # no "labels" part, and the drum day (saved as not applicable) was
        # expected to show its source and nothing more. It now has to show
        # the label "Not applicable"; the other two, saved as applicable,
        # have to show no label. Everything else expected here is unchanged.
        expected = [
            {"title": "Made-up kite day", "source": ["Area Q Schools"],
             "times": ["9:05 AM to 10:20 AM"], "tags": [("Juno", PINK), ("Milo", BLUE)],
             "sentences": [sentence.format("Made-up kite day")], "labels": []},
            {"title": "Made-up drum day", "source": ["Area Q Schools"], "times": [],
             "tags": [], "sentences": [sentence.format("Made-up drum day")],
             "labels": ["Not applicable"]},
            {"title": "Made-up pond day", "source": ["Area Q Schools"], "times": ["12:30 AM"],
             "tags": [], "sentences": [sentence.format("Made-up pond day")], "labels": []},
        ]
        screen = widths()["screen"]
        bad = [w for i in thursday for w in faults(i, screen)]
        ok = (
            week_line() == "Monday, May 5 to Sunday, May 11, 2031"
            and seen == expected
            and not bad
            and dot_color("Juno") == PINK and dot_color("Milo") == BLUE
        )
        return ok, (
            f"week line: {week_line()}; under Thursday, May 8: "
            + " ; ".join(
                f"{i['title']} / time {i['times'] or 'none'} / tags {tag_pairs(i)} / "
                f"sentence \"{' '.join(i['sentences'])}\""
                for i in thursday
            )
            + f"; faults: {bad or 'none'}"
        )

    step("with a made-up family and made-up items in the browser storage: the tags "
         "are the made-up children's names in their colors, in family order; an item "
         "for no child, or for a name not in the family, shows no tag; the time and "
         "the sentence are the made-up ones", made_up_family_and_items)

    def made_up_new_year():
        set_week("2031-12-29")
        reload()
        page.get_by_role("list", name="Days of the week").wait_for()
        wednesday = items_under(page, "Wednesday, December 31")
        ok = (
            week_line() == "Monday, December 29, 2031 to Sunday, January 4, 2032"
            and [shown(i)["tags"] for i in wednesday] == [[("Juno", PINK)]]
            and [i["title"] for i in wednesday] == ["Made-up lantern day"]
        )
        return ok, (
            f"week line: {week_line()}; under Wednesday, December 31: "
            f"{[(i['title'], tag_pairs(i)) for i in wednesday]}"
        )

    step("owner's extra check with a made-up item in another year: the week over New "
         "Year 2032 shows both years", made_up_new_year)

    # ----- Nothing is sent anywhere -----

    def nothing_sent():
        sent = requests_seen[kept["requests_at_start"]:]
        api = [f"{method} {url}" for method, url in sent
               if urlsplit(url).path.startswith("/api")]
        not_get = [
            f"{method} {url}" for method, url in sent
            if method != "GET"
            and not (method == "WEBSOCKET" and urlsplit(url).path.startswith("/_next/"))
        ]
        other = [url for _, url in sent if is_other_address(url)]
        first_parts = sorted({urlsplit(url).path.split("/")[1] for _, url in sent})
        ok = not api and not not_get and not other
        return ok, (
            f"requests since the first Task 13 click: {len(sent)}, all of them page "
            f"reloads of this computer's own app (first part of each path: {first_parts}); "
            f"to an /api address: {api or 'none'}; not a plain GET: {not_get or 'none'}; "
            f"to another address: {other or 'none'}"
        )

    step("showing tags and sentences, and changing the family, sends nothing to a server",
         nothing_sent)

    return results


# ---------------------------------------------------------------------
# Task 14: the conflict flag.
# It clicks the sample button, the two arrows, and "Change", "Remove"
# and "Add child" in the family section. It types no passcode and sends
# no paste. Its last checks put a made-up family and made-up items into
# the browser storage, the way the Task 10 and Task 13 checks do.
# ---------------------------------------------------------------------

FLAG_WORD = "Conflict"
BAND_ARRIVAL = "Band students arrive by 5:45 PM in black bottoms and a white shirt"


def conflict_flag_checks(page, requests_seen):
    """The on-screen checks for Task 14. Returns a list of (name, passed, detail)."""
    import datetime

    results = []
    kept = {}

    def step(name, check):
        """Run one check. A crash in a check is a FAIL, not the end of the run."""
        try:
            passed, detail = check()
        except Exception as error:
            first_line = str(error).strip().splitlines()[0] if str(error).strip() else repr(error)
            passed, detail = False, f"could not finish: {first_line}"
        results.append((f"Task 14: {name}", bool(passed), detail))

    def saved_text():
        return page.evaluate("key => window.localStorage.getItem(key)", STORAGE_KEY)

    def saved():
        return json.loads(saved_text())

    def set_week(monday):
        page.evaluate("([key, text]) => window.localStorage.setItem(key, text)",
                      [WEEK_KEY, monday])

    def reload():
        page.reload(wait_until="load")
        wait_for_quiet_network(page)
        page.get_by_role("form", name="Add a child").wait_for()

    def sample_button():
        return page.get_by_role("button", name=BUTTON_WORDS, exact=True)

    def previous_arrow():
        return page.get_by_role("button", name=PREVIOUS_WORDS, exact=True)

    def next_arrow():
        return page.get_by_role("button", name=NEXT_WORDS, exact=True)

    def week_section():
        return page.locator('section[aria-labelledby="week-heading"]')

    def week_line():
        return week_section().locator("p").first.inner_text().strip()

    def wait_for_week(line):
        week_section().locator("p").first.filter(has_text=line).wait_for()

    def day_headings():
        return [
            text.strip()
            for text in page.get_by_role("list", name="Days of the week")
            .get_by_role("heading").all_inner_texts()
        ]

    def week_items():
        return [item for day in day_headings() for item in items_under(page, day)]

    def with_title(items, title):
        return [item for item in items if item["title"] == title]

    def family_row(name):
        return page.get_by_role("list", name="Children").get_by_role("listitem") \
            .filter(has_text=name)

    def widths():
        return page.evaluate(
            """() => ({
                page: Math.max(
                    document.documentElement.scrollWidth,
                    document.body.scrollWidth
                ),
                screen: document.documentElement.clientWidth,
            })"""
        )

    def day_words(day):
        return f"{day.strftime('%A')}, {day.strftime('%B')} {day.day}"

    def week_days(monday):
        return [monday + datetime.timedelta(days=n) for n in range(7)]

    def flags_of(items):
        """Every flag on screen: (day, the item's title, the words of the flag)."""
        return [(i["day"], i["title"], f["text"]) for i in items for f in i["flags"]]

    def conflict_words_in_week():
        """How many times the week section holds the word "conflict", in any letters."""
        return week_section().inner_text().lower().count("conflict")

    def expected_flags(day):
        """The flags one day should show, worked out here from what is saved."""
        text = day.isoformat()
        on_day = []
        for item in saved()["items"]:
            first = item.get("date")
            if first is None:
                continue
            last = item.get("endDate") or first
            if first <= text <= last:
                on_day.append(item)
        return [
            (day_words(day), item["title"], f"{FLAG_WORD} with {other['title']}")
            for item in on_day
            for other in on_day
            if other["id"] in item.get("conflictsWith", [])
        ]

    def flag_faults(item, screen_width):
        """What is wrong with how one item shows its flags."""
        wrong = []
        for flag in item["flags"]:
            if not flag["shown"]:
                wrong.append("a flag cannot be seen")
            if flag["text"] != f"{FLAG_WORD} with {flag['mark']}":
                wrong.append(f"a flag marked \"{flag['mark']}\" reads \"{flag['text']}\"")
            if flag["word"] != FLAG_WORD or not flag["word_seen"]:
                wrong.append("the word Conflict is not written on a flag, or cannot be seen")
            elif contrast(flag["word_color"], flag["word_back"]) < 4.5:
                wrong.append("the word Conflict is hard to read")
            if contrast(flag["words_color"], flag["back"]) < 4.5:
                wrong.append("the name of the other item is hard to read")
            if flag["left"] < 0 or flag["right"] > screen_width + 0.5:
                wrong.append("a flag runs off the screen")
            if flag["inside_clickable"]:
                wrong.append("a flag is inside something to click")
            if flag["hidden_from_readers"]:
                wrong.append("a flag is hidden from a screen reader")
            if flag["mark"] == item["title"]:
                wrong.append("a flag names its own item")
        if item["flag_lines_missing"]:
            wrong.append(f"flag words not in the item's text: {item['flag_lines_missing']}")
        return [f"{item['title']}: {w}" for w in wrong]

    # ----- The samples: one click, then look -----

    def load_samples():
        page.evaluate("() => window.localStorage.clear()")
        reload()
        kept["requests_at_start"] = len(requests_seen)
        sample_button().click()
        page.get_by_role("list", name="Days of the week").wait_for()
        # Read at once. Nothing else has been clicked.
        kept["week"] = week_items()
        kept["body"] = page.inner_text("body")
        ok = week_line() == WEEK_LINE and len(kept["week"]) == 14
        return ok, f"week line: {week_line()}; item lines: {len(kept['week'])}"

    step("the samples are loaded with one click and the week of January 11 is on screen",
         load_samples)

    def one_flag(title, other):
        items = with_title([i for i in kept["week"] if i["day"] == "Thursday, January 14"], title)
        flags = [f for i in items for f in i["flags"]]
        ok = (
            len(items) == 1
            and [(f["mark"], f["text"]) for f in flags] == [(other, f"{FLAG_WORD} with {other}")]
            and flags[0]["shown"]
            and flags[0]["word"] == FLAG_WORD
            and f"{FLAG_WORD} with {other}" in items[0]["text"]
        )
        return ok, (
            f"under Thursday, January 14, \"{title}\" shows {len(flags)} flag(s): "
            f"{[f['text'] for f in flags]}; the flag names: {[f['mark'] for f in flags]}; "
            f"the lines of the item on screen: "
            f"{' / '.join(p.strip() for i in items for p in i['text'].splitlines() if p.strip())}"
        )

    step("Family Math Night shows a \"Conflict\" flag that names the Winter Band Concert "
         "(Done means 1, trap 1)", lambda: one_flag(MATH_NIGHT, CONCERT))
    step("the Winter Band Concert shows a \"Conflict\" flag that names Family Math Night "
         "(Done means 2, trap 1)", lambda: one_flag(CONCERT, MATH_NIGHT))

    def seen_with_no_click():
        screen = widths()["screen"]
        flagged = [i for i in kept["week"] if i["flags"]]
        flags = [f for i in flagged for f in i["flags"]]
        wrong = [w for i in kept["week"] for w in flag_faults(i, screen)]
        clickable = [i["title"] for i in flagged if i["clickable"]]
        in_body = [
            f"{FLAG_WORD} with {CONCERT}" in kept["body"],
            f"{FLAG_WORD} with {MATH_NIGHT}" in kept["body"],
        ]
        ok = (
            len(flags) == 2
            and all(f["shown"] and f["height"] > 0 and f["width"] > 0 for f in flags)
            and not wrong and not clickable and all(in_body)
        )
        return ok, (
            f"read straight after the one click on \"{BUTTON_WORDS}\", with nothing else "
            f"clicked, tapped or pointed at: {len(flags)} flags, each "
            f"{sorted({(round(f['width']), round(f['height'])) for f in flags})} pixels "
            f"(width, height); both are in the plain text of the page: "
            f"{'yes' if all(in_body) else 'no'}; things to click inside a flagged item: "
            f"{clickable or 'none'}; faults: {wrong or 'none'}"
        )

    step("the flag can be seen in the week of January 11 without clicking anything "
         "(Done means 3)", seen_with_no_click)

    def seen_after_reload_with_no_click():
        reload()
        page.get_by_role("list", name="Days of the week").wait_for()
        items = week_items()
        flags = flags_of(items)
        ok = (
            week_line() == WEEK_LINE
            and flags == flags_of(kept["week"])
            and len(flags) == 2
            and all(f["shown"] for i in items for f in i["flags"])
        )
        return ok, (
            f"after a reload, with nothing clicked at all: week line: {week_line()}; "
            f"flags: {[f'{title} => {words}' for _, title, words in flags]}"
        )

    step("after a reload the page opens on the same week with both flags showing, with "
         "no click (Done means 3)", seen_after_reload_with_no_click)

    def word_not_color_alone():
        flags = [f for i in kept["week"] for f in i["flags"]]
        starts = all(f["text"].startswith(f"{FLAG_WORD} with ") for f in flags)
        word_ok = all(f["word"] == FLAG_WORD and f["word_seen"] for f in flags)
        lowest_word = min(contrast(f["word_color"], f["word_back"]) for f in flags)
        lowest_rest = min(contrast(f["words_color"], f["back"]) for f in flags)
        looks = sorted({
            f"the word in {f['word_color']} on {f['word_back']}, weight {f['word_weight']}; "
            f"the rest in {f['words_color']} on {f['back']}; border {f['border']}"
            for f in flags
        })
        ok = len(flags) == 2 and starts and word_ok and lowest_word >= 4.5 and lowest_rest >= 4.5
        return ok, (
            f"{len(flags)} flags; each reads, as text: {sorted(f['text'] for f in flags)}; "
            f"the word \"{FLAG_WORD}\" is written out on each and can be seen: "
            f"{'yes' if word_ok else 'no'}; contrast of the word against what is behind "
            f"it: {lowest_word:.1f} to 1; of the other item's name: {lowest_rest:.1f} to 1; "
            f"the look: {looks}"
        )

    step("the flag uses the word \"Conflict\", written out and readable, not color alone "
         "(Done means 5)", word_not_color_alone)

    def fits_and_screenshot():
        screen = widths()
        flags = [f for i in week_items() for f in i["flags"]]
        SCREENSHOT.parent.mkdir(exist_ok=True)
        page.screenshot(path=str(SCREENSHOT), full_page=True)
        ok = (
            len(flags) == 2
            and all(f["left"] >= 0 and f["right"] <= screen["screen"] + 0.5 for f in flags)
            and screen["page"] <= screen["screen"]
        )
        return ok, (
            f"the flags run from {sorted({round(f['left']) for f in flags})} to "
            f"{sorted({round(f['right']) for f in flags})} pixels across; page "
            f"{screen['page']}, screen {screen['screen']}; screenshot taken with the two "
            "flags on screen"
        )

    step(f"the flags fit the screen and nothing scrolls sideways at {PHONE_WIDTH} pixels "
         "wide", fits_and_screenshot)

    def only_those_two_in_the_week():
        flags = flags_of(kept["week"])
        expected = [f for day in week_days(datetime.date(2027, 1, 11)) for f in expected_flags(day)]
        words = conflict_words_in_week()
        band = with_title(kept["week"], BAND_ARRIVAL)
        board = with_title(kept["week"], BOARD)
        ok = (
            flags == [
                ("Thursday, January 14", MATH_NIGHT, f"{FLAG_WORD} with {CONCERT}"),
                ("Thursday, January 14", CONCERT, f"{FLAG_WORD} with {MATH_NIGHT}"),
            ]
            and flags == expected
            and words == 2
            and len(band) == 1 and band[0]["flags"] == []
            and len(board) == 1 and board[0]["flags"] == []
        )
        return ok, (
            f"14 item lines, flags on {len({(d, t) for d, t, _ in flags})} of them: "
            f"{[f'{title} => {text}' for _, title, text in flags]}; the same as worked out "
            f"here from what is saved: {'yes' if flags == expected else 'no'}; the word "
            f"\"conflict\" is in the week section {words} time(s); the band \"arrive by "
            f"5:45 PM\" item shows {len(band[0]['flags']) if band else '?'} flag(s); the "
            f"district's Board meeting shows {len(board[0]['flags']) if board else '?'}"
        )

    step("in the week of January 11 no other item shows a flag: not the band \"arrive "
         "by\" item, not a district item (Done means 4, item rules)",
         only_those_two_in_the_week)

    # ----- Done means 4: every week -----

    def no_other_flag_in_any_week():
        set_week("2026-12-28")
        reload()
        page.get_by_role("list", name="Days of the week").wait_for()
        monday = datetime.date(2026, 12, 28)
        screen = widths()["screen"]
        seen, every_flag, differ, bad, stray = [], [], [], [], []
        total = 0
        while True:
            items = week_items()
            total += len(items)
            flags = flags_of(items)
            every_flag += flags
            expected = [f for day in week_days(monday) for f in expected_flags(day)]
            if flags != expected:
                differ.append(monday.isoformat())
            bad += [w for i in items for w in flag_faults(i, screen)]
            words = conflict_words_in_week()
            if words != len(flags):
                stray.append(f"{monday.isoformat()}: the word is there {words} time(s)")
            seen.append(f"{week_line()} ({len(items)} items, {len(flags)} flags)")
            if monday >= datetime.date(2027, 2, 22):
                break
            monday += datetime.timedelta(days=7)
            next_arrow().click()
            wait_for_week(day_words(monday))
        data = saved()
        dated = [i for i in data["items"] if i.get("date")]
        outside = [
            i["title"] for i in dated
            if i["date"] < "2026-12-28" or (i.get("endDate") or i["date"]) > "2027-02-28"
        ]
        undated_in_conflict = [
            i["title"] for i in data["items"] if not i.get("date") and i.get("conflictsWith")
        ]
        ok = (
            every_flag == [
                ("Thursday, January 14", MATH_NIGHT, f"{FLAG_WORD} with {CONCERT}"),
                ("Thursday, January 14", CONCERT, f"{FLAG_WORD} with {MATH_NIGHT}"),
            ]
            and not differ and not bad and not stray
            and total == 27 and len(seen) == 9
            and len(dated) == 25 and not outside and not undated_in_conflict
        )
        return ok, (
            f"{len(seen)} weeks, one click each: {'; '.join(seen)}; {total} item lines in "
            f"all; flags in all nine weeks: {len(every_flag)}, "
            f"{[f'{day}: {title} => {text}' for day, title, text in every_flag]}; weeks "
            f"where the flags differ from what is saved: {differ or 'none'}; the word "
            f"\"conflict\" anywhere outside a flag: {stray or 'none'}; faults: "
            f"{bad or 'none'}; saved items with a date: {len(dated)}, outside these nine "
            f"weeks: {outside or 'none'}; saved items with no date that are in a conflict: "
            f"{undated_in_conflict or 'none'}"
        )

    step("in every week from December 28 to February 22, which hold every sample item "
         "with a date, no other item shows a flag (Done means 4)",
         no_other_flag_in_any_week)

    def back_to_the_week():
        set_week("2027-01-18")
        reload()
        page.get_by_role("list", name="Days of the week").wait_for()
        away = flags_of(week_items())
        previous_arrow().click()
        wait_for_week(WEEK_LINE)
        back = flags_of(week_items())
        ok = away == [] and back == flags_of(kept["week"])
        return ok, (
            f"in the week of January 18: {len(away)} flags; one click on the previous "
            f"arrow, back in the week of January 11: "
            f"{[f'{title} => {text}' for _, title, text in back]}"
        )

    step("the two flags are there again when the arrows come back to the week of "
         "January 11", back_to_the_week)

    # Changed in Task 15, try 1. Before, this check was named "nothing is
    # built ahead on screen: no label of Task 15, no Reminders, no
    # checkbox, no paste box" and counted three texts of later tasks on
    # the page, each expected 0 times: "Not applicable", "Only if" and
    # "Reminders". Task 15 builds those three, so they are no longer
    # counted here; the Task 15 checks say where each may be. What is
    # still not built is still expected 0 times: checkboxes, paste boxes,
    # passcode boxes, and (new here) the words "Clear the app". The week
    # section still has to hold two buttons, the arrows.
    #
    # Changed again in Task 16, try 1. Before, this check was named
    # "nothing is built ahead on screen: no checkbox, no paste box, no
    # passcode box, no "Clear the app"" and wanted 0 checkboxes anywhere
    # on the page. Task 16 builds the to-do list, with one checkbox for
    # each to-do, so the check now wants 0 checkboxes outside the to-do
    # section. Paste boxes, passcode boxes, the words "Clear the app" and
    # the two buttons of the week section are counted as before.
    def nothing_built_ahead():
        body = page.inner_text("body")
        later = {words: body.count(words) for words in ("Clear the app",)}
        boxes = page.locator('input[type="checkbox"]').count()
        outside = checkboxes_outside_todo(page)
        paste = page.locator("textarea").count()
        passcode = page.locator('input[type="password"]').count()
        buttons = week_section().get_by_role("button").count()
        ok = (
            outside == 0 and paste == 0 and passcode == 0 and buttons == 2
            and not any(later.values())
        )
        return ok, (
            f"checkboxes outside the to-do section: {outside} (on the whole page: "
            f"{boxes}); paste boxes: {paste}; passcode boxes: "
            f"{passcode}; buttons in the week section: {buttons} (the two arrows); words "
            f"of later tasks on the page: {later}"
        )

    step("nothing is built ahead on screen: no checkbox outside the to-do list, no "
         "paste box, no passcode box, no \"Clear the app\"", nothing_built_ahead)

    # ----- The owner's ruling, choice (a): the family changes -----

    def remove_ava_flags_go():
        before = week_items()
        page.get_by_role("button", name="Remove Ava", exact=True).click()
        page.get_by_role("group", name="Remove Ava?").get_by_role("button", name="Yes, remove").click()
        family_row("Ava").wait_for(state="detached")
        after = week_items()
        concert = with_title([i for i in after if i["day"] == "Thursday, January 14"], CONCERT)
        no_reload = flags_of(after)
        reload()
        page.get_by_role("list", name="Days of the week").wait_for()
        reloaded = flags_of(week_items())
        ok = (
            len(flags_of(before)) == 2
            and no_reload == [] and reloaded == []
            and [item_line(i) for i in after] == [item_line(i) for i in before]
            and len(after) == 14 and len(concert) == 1
            and conflict_words_in_week() == 0
            and len(saved()["items"]) == 27
        )
        return ok, (
            f"flags before: {len(flags_of(before))}; after Ava is removed, with no "
            f"reload: {len(no_reload)}; after a reload: {len(reloaded)}; item lines "
            f"before {len(before)}, after {len(after)}, the same titles and sources: "
            f"{'yes' if [item_line(i) for i in after] == [item_line(i) for i in before] else 'no'}; "
            f"the Winter Band Concert is still under Thursday, January 14: "
            f"{'yes' if len(concert) == 1 else 'no'}; items saved: {len(saved()['items'])}"
        )

    step("when Ava is removed both flags go at once and no item is lost (a family of "
         "one child has no conflict; owner ruling, choice (a))", remove_ava_flags_go)

    def add_ava_back_flags_return():
        form = page.get_by_role("form", name="Add a child")
        form.get_by_label("Name").fill("Ava")
        form.get_by_label("Grade").select_option(label="7th grade")
        form.get_by_label("School").fill("Ridgeview Middle School")
        form.get_by_label("Color").select_option(label="Purple")
        form.get_by_role("button", name="Add child").click()
        family_row("Ava").wait_for()
        flags = flags_of(week_items())
        ok = flags == flags_of(kept["week"]) and len(flags) == 2
        return ok, (
            f"after Ava is added again, with no reload: "
            f"{[f'{title} => {text}' for _, title, text in flags]}"
        )

    step("when Ava is added back both flags return at once (owner ruling, choice (a))",
         add_ava_back_flags_return)

    def change_school(name, school):
        page.get_by_role("button", name=f"Change {name}", exact=True).click()
        form = page.get_by_role("form", name=f"Change {name}")
        form.get_by_label("School").fill(school)
        form.get_by_role("button", name="Save changes").click()
        form.wait_for(state="detached")

    def same_school_no_flag():
        change_school("Ava", "Maple Grove Elementary")
        same = flags_of(week_items())
        lines = len(week_items())
        change_school("Ava", "Ridgeview Middle School")
        back = flags_of(week_items())
        ok = same == [] and lines == 14 and back == flags_of(kept["week"])
        return ok, (
            f"with Ava's school changed to Maple Grove Elementary in the family list: "
            f"{len(same)} flags, {lines} item lines; changed back to Ridgeview Middle "
            f"School: {[f'{title} => {text}' for _, title, text in back]}"
        )

    step("only two different schools can clash: with both children at one school "
         "there is no flag, and it returns when the school is changed back (owner "
         "ruling)", same_school_no_flag)

    # ----- A made-up family and made-up items, so a typed-in flag would show -----

    def made_up_item(item_id, title, source, date, start=None, end=None, **more):
        item = {
            "id": item_id,
            "title": title,
            "date": date,
            "endDate": None,
            "startTime": start,
            "endTime": end,
            "kind": "event",
            "actionNeeded": False,
            "source": source,
            "forWhom": "all",
            "onlyIf": False,
            "onlyIfCondition": None,
            "originalSentence": f"{title} is a made-up event, written for this check only.",
            # No tag and no conflict is saved. The page has to work them out.
            "childNames": [],
            "notApplicable": False,
            "conflictsWith": [],
        }
        item.update(more)
        return item

    CAMP, PLAY, QUIZ = "Made-up camp", "Made-up play", "Made-up quiz evening"
    NO_FLAG_TITLES = [
        "Made-up walk", "Made-up district fair", "Made-up make-up lesson",
        "Made-up upper grades evening", "Made-up players arrive by 4:15 PM",
    ]

    def made_up_flags():
        birch, stone, district = "Birch Lane School", "Stone Bridge School", "Area Q Schools"
        data = {
            "children": [
                {"name": "Juno", "grade": "2", "school": birch, "color": "#BE185D"},
                {"name": "Milo", "grade": "5", "school": stone, "color": "#1D4ED8"},
            ],
            "districtSources": [district],
            "items": [
                # Juno's school, Monday to Wednesday, 4:00 PM to 5:00 PM.
                made_up_item("q-camp", CAMP, birch, "2031-05-05", "16:00", "17:00",
                             endDate="2031-05-07"),
                # Milo's school, Tuesday. No end time counts as one hour.
                made_up_item("q-play", PLAY, stone, "2031-05-06", "16:30"),
                made_up_item("q-quiz", QUIZ, stone, "2031-05-06", "16:45", "17:15"),
                # In the morning: no overlap.
                made_up_item("q-walk", NO_FLAG_TITLES[0], stone, "2031-05-06", "09:00", "10:00"),
                # From the district, at the same time as everything.
                made_up_item("q-fair", NO_FLAG_TITLES[1], district, "2031-05-06", "16:00", "18:00"),
                # Only if.
                made_up_item("q-maybe", NO_FLAG_TITLES[2], stone, "2031-05-06", "16:00", "17:00",
                             onlyIf=True, onlyIfCondition="a made-up storm closes the school"),
                # For a grade no child is in.
                made_up_item("q-upper", NO_FLAG_TITLES[3], stone, "2031-05-06", "16:00", "17:00",
                             forWhom=["8"]),
                # An "arrive by" item: no start time.
                made_up_item("q-arrive", NO_FLAG_TITLES[4], stone, "2031-05-06"),
            ],
            "checkedIds": [],
        }
        page.evaluate("([key, text]) => window.localStorage.setItem(key, text)",
                      [STORAGE_KEY, json.dumps(data)])
        set_week("2031-05-05")
        reload()
        page.get_by_role("list", name="Days of the week").wait_for()
        as_saved = flags_of(week_items())
        # One change in the family section: Juno's color. The page then
        # works the tags and the conflicts out again by its plain code.
        page.get_by_role("button", name="Change Juno", exact=True).click()
        form = page.get_by_role("form", name="Change Juno")
        form.get_by_label("Color").select_option(label="Green")
        form.get_by_role("button", name="Save changes").click()
        form.wait_for(state="detached")
        items = week_items()
        kept["made_up"] = items
        flags = flags_of(items)
        tuesday = [i for i in items if i["day"] == "Tuesday, May 6"]
        tags = {i["title"]: [t["name"] for t in i["tags"]] for i in tuesday}
        screen = widths()["screen"]
        bad = [w for i in items for w in flag_faults(i, screen)]
        expected = [
            ("Tuesday, May 6", CAMP, f"{FLAG_WORD} with {PLAY}"),
            ("Tuesday, May 6", CAMP, f"{FLAG_WORD} with {QUIZ}"),
            ("Tuesday, May 6", PLAY, f"{FLAG_WORD} with {CAMP}"),
            ("Tuesday, May 6", QUIZ, f"{FLAG_WORD} with {CAMP}"),
        ]
        days_of_camp = [i["day"] for i in items if i["title"] == CAMP]
        ok = (
            week_line() == "Monday, May 5 to Sunday, May 11, 2031"
            and flags == expected
            and flags == [f for day in week_days(datetime.date(2031, 5, 5)) for f in expected_flags(day)]
            and len(tuesday) == 8
            and all(with_title(tuesday, title)[0]["flags"] == [] for title in NO_FLAG_TITLES)
            and tags[CAMP] == ["Juno"] and tags[PLAY] == ["Milo"] and tags[QUIZ] == ["Milo"]
            and tags[NO_FLAG_TITLES[1]] == ["Juno", "Milo"] and tags[NO_FLAG_TITLES[3]] == []
            and days_of_camp == ["Monday, May 5", "Tuesday, May 6", "Wednesday, May 7"]
            and not bad
        )
        return ok, (
            f"week line: {week_line()}; flags on screen as first saved (no tag and no "
            f"conflict saved): {len(as_saved)}; after one change in the family section "
            f"(Juno's color), with no reload: "
            f"{[f'{day}: {title} => {text}' for day, title, text in flags]}; under "
            f"Tuesday, May 6 there are {len(tuesday)} items; with no flag: "
            f"{[i['title'] for i in tuesday if not i['flags']]}; the camp is under "
            f"{days_of_camp}; tags: {tags}; faults: {bad or 'none'}"
        )

    step("with a made-up family and made-up items saved with no conflict: after one "
         "change in the family section the page flags the made-up clashes itself, an "
         "item that clashes with two shows two flags, and the district item, the \"only "
         "if\" item, the \"not applicable\" item, the \"arrive by\" item and the morning "
         "item show none (owner rulings, item rules)", made_up_flags)

    def made_up_two_flags_readable():
        camp = [i for i in kept["made_up"] if i["title"] == CAMP and i["day"] == "Tuesday, May 6"]
        flags = camp[0]["flags"] if camp else []
        tops = [round(f["top"]) for f in flags]
        screen = widths()
        ok = (
            len(flags) == 2
            and all(f["shown"] for f in flags)
            and tops[0] + round(flags[0]["height"]) <= tops[1]
            and screen["page"] <= screen["screen"]
        )
        return ok, (
            f"the camp's two flags: {[f['text'] for f in flags]}; each is its own line, "
            f"the first from {tops[0] if tops else '?'} pixels down, "
            f"{round(flags[0]['height']) if flags else '?'} tall, the second from "
            f"{tops[1] if len(tops) > 1 else '?'}; page {screen['page']}, screen "
            f"{screen['screen']}"
        )

    step("an item with two flags shows them as two lines, one under the other, and "
         "nothing scrolls sideways", made_up_two_flags_readable)

    def made_up_one_child():
        page.get_by_role("button", name="Remove Milo", exact=True).click()
        page.get_by_role("group", name="Remove Milo?").get_by_role("button", name="Yes, remove").click()
        family_row("Milo").wait_for(state="detached")
        items = week_items()
        tuesday = [i for i in items if i["day"] == "Tuesday, May 6"]
        ok = flags_of(items) == [] and len(tuesday) == 8 and len(saved()["items"]) == 8
        return ok, (
            f"after Milo is removed: {len(flags_of(items))} flags; items under Tuesday, "
            f"May 6: {len(tuesday)}; items saved: {len(saved()['items'])}"
        )

    step("with the made-up family down to one child no flag is left and no item is "
         "lost", made_up_one_child)

    # ----- Nothing is sent anywhere -----

    def nothing_sent():
        sent = requests_seen[kept["requests_at_start"]:]
        api = [f"{method} {url}" for method, url in sent
               if urlsplit(url).path.startswith("/api")]
        not_get = [
            f"{method} {url}" for method, url in sent
            if method != "GET"
            and not (method == "WEBSOCKET" and urlsplit(url).path.startswith("/_next/"))
        ]
        other = [url for _, url in sent if is_other_address(url)]
        first_parts = sorted({urlsplit(url).path.split("/")[1] for _, url in sent})
        ok = not api and not not_get and not other
        return ok, (
            f"requests since the first Task 14 click: {len(sent)}, all of them page "
            f"reloads of this computer's own app (first part of each path: {first_parts}); "
            f"to an /api address: {api or 'none'}; not a plain GET: {not_get or 'none'}; "
            f"to another address: {other or 'none'}"
        )

    step("showing the flags, and changing the family, sends nothing to a server",
         nothing_sent)

    return results


# ---------------------------------------------------------------------
# Task 15: the Reminders section, "Only if", and "Not applicable".
# It clicks "Load sample newsletters", the two arrows and the family
# section only. It types no passcode and sends no paste. Its last checks
# put a made-up family and made-up items, saved with no tag and no mark,
# into the browser storage, the way the Task 10, 13 and 14 checks do.
# ---------------------------------------------------------------------

REMINDERS_WORD = "Reminders"
ONLY_IF_WORDS = "Only if"
NOT_APPLICABLE_WORDS = "Not applicable"
# The condition as it is saved. The owner ruled on December 29, 2026 that
# the saved words count as a yes where the task quotes "this month".
SAVED_CONDITION = "a snow day is used in January"
# Words that would be a date beside an item: a weekday, a month with a
# day, a year, or a date written with numbers.
DATE_WORDS = re.compile(
    r"\b(monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b"
    r"|\b(january|february|march|april|may|june|july|august|september|october"
    r"|november|december|jan|feb|mar|apr|jun|jul|aug|sep|sept|oct|nov|dec)\.? \d"
    r"|\b\d{4}\b|\b\d{1,2}/\d{1,2}\b|\b\d{4}-\d{2}-\d{2}\b",
    re.IGNORECASE,
)


def reminders_and_labels_checks(page, requests_seen):
    """The on-screen checks for Task 15. Returns a list of (name, passed, detail)."""
    import datetime

    results = []
    kept = {}

    def step(name, check):
        """Run one check. A crash in a check is a FAIL, not the end of the run."""
        try:
            passed, detail = check()
        except Exception as error:
            first_line = str(error).strip().splitlines()[0] if str(error).strip() else repr(error)
            passed, detail = False, f"could not finish: {first_line}"
        results.append((f"Task 15: {name}", bool(passed), detail))

    def saved_text():
        return page.evaluate("key => window.localStorage.getItem(key)", STORAGE_KEY)

    def saved():
        return json.loads(saved_text())

    def set_week(monday):
        page.evaluate("([key, text]) => window.localStorage.setItem(key, text)",
                      [WEEK_KEY, monday])

    def reload():
        page.reload(wait_until="load")
        wait_for_quiet_network(page)
        page.get_by_role("form", name="Add a child").wait_for()

    def sample_button():
        return page.get_by_role("button", name=BUTTON_WORDS, exact=True)

    def next_arrow():
        return page.get_by_role("button", name=NEXT_WORDS, exact=True)

    def week_section():
        return page.locator('section[aria-labelledby="week-heading"]')

    def reminders_section():
        return page.locator('section[aria-labelledby="reminders-heading"]')

    def week_line():
        return week_section().locator("p").first.inner_text().strip()

    def wait_for_week(line):
        week_section().locator("p").first.filter(has_text=line).wait_for()

    def day_headings():
        return [
            text.strip()
            for text in page.get_by_role("list", name="Days of the week")
            .get_by_role("heading").all_inner_texts()
        ]

    def week_items():
        return [item for day in day_headings() for item in items_under(page, day)]

    def reminder_items():
        return items_in_list(page, REMINDERS_WORD)

    def with_title(items, title):
        return [item for item in items if item["title"] == title]

    def family_row(name):
        return page.get_by_role("list", name="Children").get_by_role("listitem") \
            .filter(has_text=name)

    def widths():
        return page.evaluate(
            """() => ({
                page: Math.max(
                    document.documentElement.scrollWidth,
                    document.body.scrollWidth
                ),
                screen: document.documentElement.clientWidth,
            })"""
        )

    def day_words(day):
        return f"{day.strftime('%A')}, {day.strftime('%B')} {day.day}"

    def week_words(monday):
        sunday = monday + datetime.timedelta(days=6)
        if monday.year != sunday.year:
            return f"{day_words(monday)}, {monday.year} to {day_words(sunday)}, {sunday.year}"
        return f"{day_words(monday)} to {day_words(sunday)}, {sunday.year}"

    def week_days(monday):
        return [monday + datetime.timedelta(days=n) for n in range(7)]

    def lines_of(item):
        return " / ".join(p.strip() for p in item["text"].splitlines() if p.strip())

    def tag_names(item):
        return [tag["name"] for tag in item["tags"]]

    def labels_of(item):
        """The words of the labels one item shows on screen."""
        return [one["text"] for one in item["only_if"] + item["not_applicable"]]

    def expected_labels(item):
        """The labels one saved item should show."""
        labels = []
        if item.get("onlyIf") is True:
            labels.append(f"{ONLY_IF_WORDS} {item.get('onlyIfCondition') or ''}".strip())
        if item.get("notApplicable") is True:
            labels.append(NOT_APPLICABLE_WORDS)
        return labels

    def expected_on(day):
        """(title, labels) for each saved item of one day, worked out here."""
        text = day.isoformat()
        found = []
        for item in saved()["items"]:
            first = item.get("date")
            if first is None:
                continue
            last = item.get("endDate") or first
            if first <= text <= last:
                found.append((item["title"], expected_labels(item)))
        return found

    def blend(color, back, strength):
        """A color drawn at less than full strength over what is behind it."""
        front = [int(n) for n in re.findall(r"\d+", color)[:3]]
        behind = [int(n) for n in re.findall(r"\d+", back)[:3]]
        mixed = [round(f * strength + b * (1 - strength)) for f, b in zip(front, behind)]
        return "rgb({}, {}, {})".format(*mixed)

    def label_faults(item, screen_width):
        """What is wrong with how one item shows its labels."""
        wrong = []
        strength = item["strength"]
        for one in item["only_if"] + item["not_applicable"]:
            name = one["text"]
            if not one["shown"]:
                wrong.append(f"the label \"{name}\" cannot be seen")
            if one["left"] < 0 or one["right"] > screen_width + 0.5:
                wrong.append(f"the label \"{name}\" runs off the screen")
            if one["inside_clickable"]:
                wrong.append(f"the label \"{name}\" is inside something to click")
            if one["hidden_from_readers"]:
                wrong.append(f"the label \"{name}\" is hidden from a screen reader")
            if not one["word"] or not one["word_seen"]:
                wrong.append(f"the words of the label \"{name}\" are not written, or cannot be seen")
            # A greyed item is drawn as a whole at less than full strength
            # over what is behind it, so both the words and what they sit
            # on are mixed with the color behind the item.
            elif contrast(blend(one["word_color"], item["back"], strength),
                          blend(one["word_back"], item["back"], strength)) < 4.5:
                wrong.append(f"the words of the label \"{name}\" are hard to read")
            if contrast(blend(one["words_color"], item["back"], strength),
                        blend(one["back"], item["back"], strength)) < 4.5:
                wrong.append(f"the label \"{name}\" is hard to read")
        for one in item["only_if"]:
            if one["text"] != f"{ONLY_IF_WORDS} {one['mark']}".strip() or not one["mark"]:
                wrong.append(f"an \"Only if\" label marked \"{one['mark']}\" reads \"{one['text']}\"")
        for one in item["not_applicable"]:
            if one["text"] != NOT_APPLICABLE_WORDS:
                wrong.append(f"a \"Not applicable\" label reads \"{one['text']}\"")
        if item["not_applicable"] and item["tags"]:
            wrong.append("a \"Not applicable\" item shows a child tag")
        if item["not_applicable"] and item["flags"]:
            wrong.append("a \"Not applicable\" item shows a conflict flag")
        if item["only_if"] and item["flags"]:
            wrong.append("an \"Only if\" item shows a conflict flag")
        if len(item["only_if"]) > 1 or len(item["not_applicable"]) > 1:
            wrong.append("a label is shown twice")
        if item["label_lines_missing"]:
            wrong.append(f"label words not in the item's text: {item['label_lines_missing']}")
        # The words of the item itself, greyed or not, must stay readable.
        if contrast(blend(item["words_color"], item["back"], strength), item["back"]) < 4.5:
            wrong.append("the words of the item are hard to read")
        return [f"{item['title']}: {w}" for w in wrong]

    # ----- Before any item -----

    def empty_start():
        page.evaluate("() => window.localStorage.clear()")
        reload()
        kept["requests_at_start"] = len(requests_seen)
        headings = page.get_by_role("heading", name=REMINDERS_WORD, exact=True).count()
        words = " / ".join(
            p.strip() for p in reminders_section().inner_text().splitlines() if p.strip()
        ) if reminders_section().count() else "(no section)"
        ok = headings == 1 and len(reminder_items()) == 0
        return ok, (
            f"with nothing saved: headings that read \"Reminders\": {headings}; the "
            f"section says: {words}; items in it: {len(reminder_items())}"
        )

    step("before any item is loaded the Reminders section holds no item", empty_start)

    # ----- The samples: Reminders (Done means 1 and 2) -----

    def find_sneakers(items):
        return [i for i in items if "sneakers on pe days" in i["title"].lower()]

    def reminders_show_sneakers():
        sample_button().click()
        page.get_by_role("list", name="Days of the week").wait_for()
        kept["first_body"] = page.inner_text("body")
        heading = page.get_by_role("heading", name=REMINDERS_WORD, exact=True)
        items = reminder_items()
        kept["reminders"] = items
        sneakers = find_sneakers(items)
        in_section = reminders_section().get_by_role("list", name=REMINDERS_WORD, exact=True).count()
        undated = [i["title"] for i in saved()["items"] if not i.get("date")]
        ok = (
            week_line() == WEEK_LINE
            and heading.count() == 1
            and heading.first.is_visible()
            and in_section == 1
            and len(sneakers) == 1
            and [i["title"] for i in items] == undated and len(undated) == 2
        )
        return ok, (
            f"read straight after the one click on \"{BUTTON_WORDS}\": a heading that "
            f"reads \"Reminders\": {heading.count()}, level "
            f"{heading.first.evaluate('el => el.tagName') if heading.count() else '?'}; "
            f"items under it: {[i['title'] for i in items]}; saved items with no date: "
            f"{undated}; the lines of the sneakers item on screen: "
            f"{lines_of(sneakers[0]) if sneakers else 'not found'}"
        )

    step("a section headed \"Reminders\" shows the sneakers on PE days item (Done means "
         "1, trap 8)", reminders_show_sneakers)

    def no_date_beside():
        items = kept["reminders"]
        sneakers = find_sneakers(items)
        section_words = reminders_section().inner_text()
        dates = [m.group(0) for m in DATE_WORDS.finditer(section_words)]
        saved_item = [i for i in saved()["items"] if "sneakers on pe days" in i["title"].lower()]
        screen = widths()["screen"]
        bad = [w for i in items for w in label_faults(i, screen)]
        ok = (
            len(sneakers) == 1 and len(saved_item) == 1
            and saved_item[0]["date"] is None
            and sneakers[0]["times"] == []
            and sneakers[0]["rest"] == [saved_item[0]["source"]]
            and tag_names(sneakers[0]) == ["Lily"]
            and sneakers[0]["sentences"] == [saved_item[0]["originalSentence"]]
            and labels_of(sneakers[0]) == []
            and not dates
            and all(i["times"] == [] and len(i["rest"]) == 1 for i in items)
            and not bad
        )
        return ok, (
            f"the sneakers item shows its title, then {sneakers[0]['rest'] if sneakers else '?'}, "
            f"the tag {tag_names(sneakers[0]) if sneakers else '?'} and its sentence, "
            f"and no other line; time lines: {sneakers[0]['times'] if sneakers else '?'}; "
            f"words that are a weekday, a month with a day, a year or a date in numbers, "
            f"anywhere in the Reminders section: {dates or 'none'}; saved date of the "
            f"item: {saved_item[0]['date'] if saved_item else '?'}; faults: {bad or 'none'}"
        )

    step("the sneakers item has no date beside it, and no date is written anywhere in "
         "the Reminders section (Done means 1)", no_date_beside)

    def reminders_apart_from_week():
        boxes = page.evaluate(
            """() => {
                const week = document.querySelector('section[aria-labelledby="week-heading"]');
                const rem = document.querySelector('section[aria-labelledby="reminders-heading"]');
                const top = (el) => el ? Math.round(el.getBoundingClientRect().top + window.scrollY) : null;
                const bottom = (el) => el ? Math.round(el.getBoundingClientRect().bottom + window.scrollY) : null;
                return {
                    inside_week: !!(week && rem && week.contains(rem)),
                    week_inside: !!(week && rem && rem.contains(week)),
                    week_bottom: bottom(week), rem_top: top(rem), rem_bottom: bottom(rem),
                    day_lists_in_reminders: rem ? rem.querySelectorAll('[aria-label^="Items on"]').length : -1,
                };
            }"""
        )
        clickable = sum(i["clickable"] for i in kept["reminders"])
        buttons = reminders_section().get_by_role("button").count()
        ok = (
            not boxes["inside_week"] and not boxes["week_inside"]
            and boxes["rem_top"] >= boxes["week_bottom"]
            and boxes["day_lists_in_reminders"] == 0
            and clickable == 0 and buttons == 0
        )
        return ok, (
            f"the Reminders section is its own section, not inside the week: "
            f"{'yes' if not boxes['inside_week'] else 'no'}; the week ends "
            f"{boxes['week_bottom']} pixels down and Reminders runs from {boxes['rem_top']} "
            f"to {boxes['rem_bottom']}; lists of a day inside Reminders: "
            f"{boxes['day_lists_in_reminders']}; things to click in Reminders: "
            f"{clickable + buttons}"
        )

    step("the Reminders section is apart from the week, under it, and holds no day and "
         "nothing to click", reminders_apart_from_week)

    # ----- Nine weeks, which hold every sample item with a date -----

    def nine_weeks():
        set_week("2026-12-28")
        reload()
        page.get_by_role("list", name="Days of the week").wait_for()
        monday = datetime.date(2026, 12, 28)
        wait_for_week(week_words(monday))
        undated = [i["title"] for i in saved()["items"] if not i.get("date")]
        screen = widths()
        under_a_day, differ, bad, seen, wide, reminders_differ = [], [], [], [], [], []
        everything = []
        while True:
            line = week_line()
            items = week_items()
            everything += [dict(i, week=line) for i in items]
            section_words = week_section().inner_text().lower()
            under_a_day += [f"{line}: {t}" for t in undated if t.lower() in section_words]
            for day in week_days(monday):
                on_screen = [(i["title"], labels_of(i)) for i in items if i["day"] == day_words(day)]
                if on_screen != expected_on(day):
                    differ.append(day_words(day))
            bad += [w for i in items for w in label_faults(i, screen["screen"])]
            now = widths()
            if now["page"] > now["screen"]:
                wide.append(line)
            if [i["title"] for i in reminder_items()] != undated:
                reminders_differ.append(line)
            seen.append(f"{line} ({len(items)} items)")
            if monday >= datetime.date(2027, 2, 22):
                break
            monday += datetime.timedelta(days=7)
            next_arrow().click()
            wait_for_week(week_words(monday))
        kept["everything"] = everything
        kept["walk_faults"] = bad
        kept["walk_differ"] = differ
        dated = [i for i in saved()["items"] if i.get("date")]
        ok = (
            len(seen) == 9 and len(everything) == 27 and len(dated) == 25
            and len(undated) == 2
            and not under_a_day and not differ and not wide and not reminders_differ
        )
        return ok, (
            f"9 weeks, one click each: {'; '.join(seen)}; {len(everything)} item lines in "
            f"all; saved items with a date: {len(dated)}, with no date: {undated}; times "
            f"the words of an item with no date are in the week section: "
            f"{under_a_day or 'none'}; days whose items or labels differ from what is "
            f"saved: {differ or 'none'}; weeks where the Reminders section does not show "
            f"exactly the items with no date: {reminders_differ or 'none'}; weeks that "
            f"scroll sideways at {PHONE_WIDTH} wide: {wide or 'none'}"
        )

    step("in every week from December 28 to February 22, which hold every sample item "
         "with a date, the sneakers item and the other item with no date are under no "
         "day, and stay in Reminders (Done means 2, trap 8)", nine_weeks)

    # ----- "Only if" (Done means 3 and 4) -----

    def only_if_items():
        return [i for i in kept["everything"] if i["only_if"]]

    def only_if_on_february_12():
        found = only_if_items()
        saved_only_if = [i for i in saved()["items"] if i.get("onlyIf") is True]
        item = found[0] if found else None
        label = item["only_if"][0] if item else None
        in_reminders = [i["title"] for i in kept["reminders"] if i["only_if"]]
        ok = (
            len(found) == 1 and len(saved_only_if) == 1
            and item["week"] == "Monday, February 8 to Sunday, February 14, 2027"
            and item["day"] == "Friday, February 12"
            and item["title"] == saved_only_if[0]["title"]
            and "snow make-up day" in item["title"].lower()
            and saved_only_if[0]["onlyIfCondition"] == SAVED_CONDITION
            and label["text"] == f"{ONLY_IF_WORDS} {SAVED_CONDITION}"
            and label["mark"] == SAVED_CONDITION
            and label["word"] == ONLY_IF_WORDS and label["word_seen"] and label["shown"]
            and not in_reminders
            and tag_names(item) == ["Lily", "Ava"]
        )
        return ok, (
            f"items that show an \"Only if\" label in the nine weeks: "
            f"{[(i['week'], i['day'], i['title']) for i in found]}; the label reads: "
            f"\"{label['text'] if label else '?'}\"; the condition as saved: "
            f"\"{saved_only_if[0]['onlyIfCondition'] if saved_only_if else '?'}\"; in the "
            f"Reminders section with that label: {in_reminders or 'none'}; the lines of "
            f"the item on screen: {lines_of(item) if item else 'not found'}"
        )

    step("in the week of February 8, the snow make-up day under Friday, February 12 "
         "shows the label \"Only if\" and its condition as saved; it is not in Reminders "
         "(Done means 3, trap 7, owner rulings of December 29, 2026)",
         only_if_on_february_12)

    def only_if_more_than_color():
        found = only_if_items()
        item = found[0] if found else None
        label = item["only_if"][0] if item else None
        others = [i for i in kept["everything"] + kept["reminders"] if not i["only_if"]]
        others_with_edge = [i["title"] for i in others if i["broken_edges"]]
        others_with_words = [i["title"] for i in others if ONLY_IF_WORDS.lower() in i["text"].lower()]
        bad = [w for w in kept["walk_faults"] if item and w.startswith(item["title"])]
        ok = (
            item is not None
            # A written word, as text.
            and label["word"] == ONLY_IF_WORDS and label["word_seen"]
            and f"{ONLY_IF_WORDS} {SAVED_CONDITION}" in item["text"]
            # An edge that is a broken line, which no firm item has.
            and label["border_style"] == "dashed" and label["border_width"] >= 1
            and item["broken_edges"] == [label["text"]]
            and not others_with_edge and not others_with_words
            and len(others) == 28
            and not bad
        )
        return ok, (
            f"the label is written text: \"{label['text'] if label else '?'}\", with the "
            f"words \"{label['word'] if label else '?'}\" in "
            f"{label['word_color'] if label else '?'} on {label['word_back'] if label else '?'}, "
            f"weight {label['word_weight'] if label else '?'}, contrast "
            f"{round(contrast(label['word_color'], label['word_back']), 1) if label else '?'} "
            f"to 1; the condition in {label['words_color'] if label else '?'} on "
            f"{label['back'] if label else '?'}; its edge: {label['border'] if label else '?'}; "
            f"it runs from {round(label['left']) if label else '?'} to "
            f"{round(label['right']) if label else '?'} pixels across; of the other "
            f"{len(others)} items on screen (26 under a day, 2 in Reminders), with a "
            f"dashed, dotted or double edge: {others_with_edge or 'none'}; with the words "
            f"\"Only if\": {others_with_words or 'none'}; faults: {bad or 'none'}"
        )

    step("the February 12 item differs from a firm item by more than color: the words "
         "\"Only if\" are written out and the label has a dashed edge that no other item "
         "has (Done means 4)", only_if_more_than_color)

    # ----- "Not applicable" (Done means 5 and 6) -----

    def not_applicable_items():
        return [i for i in kept["everything"] if i["not_applicable"]]

    def one_not_applicable(week, day, is_the_one):
        found = [i for i in not_applicable_items() if i["week"] == week and i["day"] == day]
        item = found[0] if found else None
        label = item["not_applicable"][0] if item else None
        same_week = [i for i in kept["everything"] if i["week"] == week and not i["not_applicable"]]
        screen = widths()["screen"]
        bad = [w for w in kept["walk_faults"] if item and w.startswith(item["title"])]
        ok = (
            len(found) == 1
            and is_the_one(item["title"])
            and label["text"] == NOT_APPLICABLE_WORDS
            and label["word"] == NOT_APPLICABLE_WORDS and label["word_seen"] and label["shown"]
            and NOT_APPLICABLE_WORDS in item["text"]
            and item["tags"] == [] and item["tag_lines_missing"] == []
            and item["flags"] == []
            # Greyed out, by the owner's ruling, and still there to read.
            and item["strength"] < 1
            and all(i["strength"] == 1 for i in same_week)
            and len(item["sentences"]) == 1
            and label["left"] >= 0 and label["right"] <= screen + 0.5
            and not bad
        )
        grey = blend(item["words_color"], item["back"], item["strength"]) if item else "?"
        return ok, (
            f"in the week \"{week}\", under {day}: "
            f"{[i['title'] for i in found] or 'no item with the label'}; the label reads "
            f"\"{label['text'] if label else '?'}\", edge {label['border'] if label else '?'}; "
            f"child tags on the item: {tag_names(item) if item else '?'}; conflict flags: "
            f"{len(item['flags']) if item else '?'}; drawn at strength "
            f"{item['strength'] if item else '?'}, so its words show as {grey} on "
            f"{item['back'] if item else '?'}, contrast "
            f"{round(contrast(grey, item['back']), 1) if item else '?'} to 1; the other "
            f"{len(same_week)} item(s) of that week are at strength "
            f"{sorted({i['strength'] for i in same_week}) or 'none'}; faults: "
            f"{bad or 'none'}; the lines of the item on screen: "
            f"{lines_of(item) if item else 'not found'}"
        )

    step("High School Information Night under Tuesday, January 26 shows the label \"Not "
         "applicable\" and no child tag, and is greyed out (Done means 5, trap 6)",
         lambda: one_not_applicable(
             "Monday, January 25 to Sunday, January 31, 2027", "Tuesday, January 26",
             lambda title: title == INFO_NIGHT))
    step("kindergarten registration under Monday, February 1 shows the label \"Not "
         "applicable\" and no child tag, and is greyed out (Done means 6, trap 6)",
         lambda: one_not_applicable(
             "Monday, February 1 to Sunday, February 7, 2027", "Monday, February 1",
             lambda title: "kindergarten registration" in title.lower()))

    def labels_only_where_saved():
        marked = [(i["day"], i["title"]) for i in not_applicable_items()]
        only_if = [(i["day"], i["title"]) for i in only_if_items()]
        no_tag = [i["title"] for i in kept["everything"] + kept["reminders"] if not i["tags"]]
        saved_marked = sorted(i["title"] for i in saved()["items"] if i.get("notApplicable"))
        stray = [
            i["title"] for i in kept["everything"] + kept["reminders"]
            if not i["only_if"] and not i["not_applicable"]
            and (NOT_APPLICABLE_WORDS.lower() in i["text"].lower()
                 or ONLY_IF_WORDS.lower() in i["text"].lower())
        ]
        ok = (
            len(marked) == 2 and len(only_if) == 1
            and sorted(t for _, t in marked) == saved_marked
            and sorted(no_tag) == saved_marked
            and not stray
            and not kept["walk_faults"] and not kept["walk_differ"]
        )
        return ok, (
            f"in the nine weeks and Reminders, 29 items in all: \"Not applicable\" on "
            f"{marked}; \"Only if\" on {only_if}; items that show no child tag: {no_tag}; "
            f"saved as not applicable: {saved_marked}; the words of a label on an item "
            f"without the marked label: {stray or 'none'}; days that differ from what is "
            f"saved: {kept['walk_differ'] or 'none'}; faults (a label that cannot be "
            f"seen, runs off the screen, is hard to read, is hidden, is inside something "
            f"to click, or sits next to a tag or a flag): {kept['walk_faults'] or 'none'}"
        )

    step("no other sample item in any week or in Reminders shows either label, and "
         "only the two \"Not applicable\" items show no child tag (traps 6 and 7, item "
         "rules)", labels_only_where_saved)

    def after_reload():
        set_week("2027-02-08")
        reload()
        page.get_by_role("list", name="Days of the week").wait_for()
        friday = items_under(page, "Friday, February 12")
        reminders = [i["title"] for i in reminder_items()]
        ok = (
            week_line() == "Monday, February 8 to Sunday, February 14, 2027"
            and [labels_of(i) for i in friday] == [[f"{ONLY_IF_WORDS} {SAVED_CONDITION}"]]
            and reminders == [i["title"] for i in kept["reminders"]]
        )
        return ok, (
            f"after a reload, with nothing clicked: week line: {week_line()}; under "
            f"Friday, February 12: {[(i['title'], labels_of(i)) for i in friday]}; "
            f"Reminders: {reminders}"
        )

    step("after a reload the \"Only if\" label and the Reminders are still there",
         after_reload)

    # ----- The owner's ruling, choice (a): the family changes -----

    def change_grade(name, grade):
        page.get_by_role("button", name=f"Change {name}", exact=True).click()
        form = page.get_by_role("form", name=f"Change {name}")
        form.get_by_label("Grade").select_option(label=grade)
        form.get_by_role("button", name="Save changes").click()
        form.wait_for(state="detached")

    def grade_change_moves_the_label():
        set_week("2027-01-25")
        reload()
        page.get_by_role("list", name="Days of the week").wait_for()
        before = {i["title"]: (labels_of(i), tag_names(i), i["strength"]) for i in week_items()}
        change_grade("Ava", "8th grade")
        eighth = {i["title"]: (labels_of(i), tag_names(i), i["strength"]) for i in week_items()}
        change_grade("Ava", "7th grade")
        back = {i["title"]: (labels_of(i), tag_names(i), i["strength"]) for i in week_items()}
        records = "Updated immunization records due to the nurse"
        ok = (
            before[INFO_NIGHT] == ([NOT_APPLICABLE_WORDS], [], before[INFO_NIGHT][2])
            and before[INFO_NIGHT][2] < 1
            and before[records] == ([], ["Ava"], 1)
            and eighth[INFO_NIGHT] == ([], ["Ava"], 1)
            and eighth[records][0] == [NOT_APPLICABLE_WORDS] and eighth[records][1] == []
            and eighth[records][2] < 1
            and back == before
            and len(before) == 3 and len(saved()["items"]) == 27
        )
        return ok, (
            f"in the week of January 25, as (labels, tags, strength). With Ava in 7th "
            f"grade: High School Information Night {before.get(INFO_NIGHT)}, the 7th "
            f"grade immunization records {before.get(records)}; with Ava changed to 8th "
            f"grade in the family list, no reload: {eighth.get(INFO_NIGHT)} and "
            f"{eighth.get(records)}; changed back: the same as at first: "
            f"{'yes' if back == before else 'no'}; items saved: {len(saved()['items'])}"
        )

    step("the label follows the family: with Ava in 8th grade, High School Information "
         "Night loses \"Not applicable\" and gets her tag, and the 7th grade item gets "
         "the label; changed back, it is as before (owner ruling, choice (a))",
         grade_change_moves_the_label)

    def school_nobody_attends():
        set_week("2027-01-11")
        reload()
        page.get_by_role("list", name="Days of the week").wait_for()
        before = week_items()
        page.get_by_role("button", name="Remove Lily", exact=True).click()
        page.get_by_role("group", name="Remove Lily?").get_by_role("button", name="Yes, remove").click()
        family_row("Lily").wait_for(state="detached")
        after = week_items()
        reminders = reminder_items()
        sneakers = find_sneakers(reminders)
        maple = [i for i in after if i["rest"] == ["Maple Grove Elementary"]]
        others = [i for i in after if i["rest"] != ["Maple Grove Elementary"]]
        screen = widths()["screen"]
        bad = [w for i in after + reminders for w in label_faults(i, screen)]
        ok = (
            [item_line(i) for i in after] == [item_line(i) for i in before]
            and len(after) == 14 and len(maple) >= 4
            and all(labels_of(i) == [NOT_APPLICABLE_WORDS] and not i["tags"]
                    and not i["flags"] and i["strength"] < 1 for i in maple)
            and all(labels_of(i) == [] and tag_names(i) == ["Ava"] and i["strength"] == 1
                    for i in others)
            and len(reminders) == 2 and len(sneakers) == 1
            and labels_of(sneakers[0]) == [NOT_APPLICABLE_WORDS]
            and sneakers[0]["tags"] == [] and sneakers[0]["strength"] < 1
            and len(saved()["items"]) == 27
            and not bad
        )
        return ok, (
            f"after Lily is removed, with no reload, in the week of January 11: item "
            f"lines before {len(before)}, after {len(after)}, the same titles and "
            f"sources: {'yes' if [item_line(i) for i in after] == [item_line(i) for i in before] else 'no'}; "
            f"the {len(maple)} items from Maple Grove Elementary, which no child attends "
            f"now, as (labels, tags, flags): "
            f"{sorted({(tuple(labels_of(i)), tuple(tag_names(i)), len(i['flags'])) for i in maple})}; "
            f"the other {len(others)} items: "
            f"{sorted({(tuple(labels_of(i)), tuple(tag_names(i))) for i in others})}; in "
            f"Reminders: {[(i['title'], labels_of(i), tag_names(i)) for i in reminders]}; "
            f"items saved: {len(saved()['items'])}; faults: {bad or 'none'}"
        )

    step("an item from a school no child attends is \"Not applicable\": with Lily "
         "removed, every Maple Grove item stays on its day, greyed, with the label and "
         "no tag, and the sneakers item stays in Reminders the same way (owner ruling "
         "of December 28, 2026; item rules)", school_nobody_attends)

    def lily_back():
        form = page.get_by_role("form", name="Add a child")
        form.get_by_label("Name").fill("Lily")
        form.get_by_label("Grade").select_option(label="3rd grade")
        form.get_by_label("School").fill("Maple Grove Elementary")
        form.get_by_label("Color").select_option(label="Teal")
        form.get_by_role("button", name="Add child").click()
        family_row("Lily").wait_for()
        items = week_items()
        reminders = reminder_items()
        labelled = [i["title"] for i in items + reminders if labels_of(i)]
        sneakers = find_sneakers(reminders)
        ok = (
            not labelled and len(items) == 14
            and len(sneakers) == 1 and tag_names(sneakers[0]) == ["Lily"]
            and sneakers[0]["strength"] == 1
            and len([f for i in items for f in i["flags"]]) == 2
        )
        return ok, (
            f"after Lily is added again, with no reload: items with a label in the week "
            f"of January 11 and in Reminders: {labelled or 'none'}; the sneakers item "
            f"shows the tag {tag_names(sneakers[0]) if sneakers else '?'} at strength "
            f"{sneakers[0]['strength'] if sneakers else '?'}; conflict flags in the "
            f"week: {len([f for i in items for f in i['flags']])}"
        )

    step("when Lily is added back the labels go at once and her tags return (owner "
         "ruling, choice (a))", lily_back)

    # ----- A made-up family and made-up items, so a typed-in label would show -----

    def made_up_item(item_id, title, source, date, **more):
        item = {
            "id": item_id,
            "title": title,
            "date": date,
            "endDate": None,
            "startTime": None,
            "endTime": None,
            "kind": "event",
            "actionNeeded": False,
            "source": source,
            "forWhom": "all",
            "onlyIf": False,
            "onlyIfCondition": None,
            "originalSentence": f"{title} is a made-up event, written for this check only.",
            # No tag and no mark is saved. The page has to work them out.
            "childNames": [],
            "notApplicable": False,
            "conflictsWith": [],
        }
        item.update(more)
        return item

    SHOES, WALK, FAR = "Made-up indoor shoes", "Made-up walk", "Made-up evening at another school"
    NINE, STORM, BUS = "Made-up 9th grade evening", "Made-up make-up lesson", "Made-up trip for nobody"
    NOTE, NO_SUCH_DAY = "Made-up 9th grade note", "Made-up day that does not exist"
    STORM_WORDS, BUS_WORDS = "a made-up storm closes the school", "the made-up bus runs"

    def made_up_labels():
        birch, stone, district = "Birch Lane School", "Stone Bridge School", "Area Q Schools"
        data = {
            "children": [
                {"name": "Juno", "grade": "2", "school": birch, "color": "#BE185D"},
                {"name": "Milo", "grade": "5", "school": stone, "color": "#1D4ED8"},
            ],
            "districtSources": [district],
            "items": [
                # No date: Reminders.
                made_up_item("r-shoes", SHOES, birch, None, kind="reminder"),
                # A firm item.
                made_up_item("r-walk", WALK, birch, "2031-05-06"),
                # From a school no child attends.
                made_up_item("r-far", FAR, "Far Hill School", "2031-05-06"),
                # For a grade no child is in.
                made_up_item("r-nine", NINE, stone, "2031-05-07", forWhom=["9"]),
                # Only if, for Milo.
                made_up_item("r-storm", STORM, stone, "2031-05-08",
                             onlyIf=True, onlyIfCondition=STORM_WORDS),
                # Only if, and from a school no child attends: both labels.
                made_up_item("r-bus", BUS, "Far Hill School", "2031-05-08",
                             onlyIf=True, onlyIfCondition=BUS_WORDS),
                # No date and for a grade no child is in.
                made_up_item("r-note", NOTE, stone, None, kind="reminder", forWhom=["9"]),
                # A date that does not exist.
                made_up_item("r-none", NO_SUCH_DAY, birch, "2031-02-31"),
            ],
            "checkedIds": [],
        }
        page.evaluate("([key, text]) => window.localStorage.setItem(key, text)",
                      [STORAGE_KEY, json.dumps(data)])
        set_week("2031-05-05")
        reload()
        page.get_by_role("list", name="Days of the week").wait_for()
        as_saved = sorted(l for i in week_items() + reminder_items() for l in labels_of(i))
        # One change in the family section: Juno's color. The page then
        # works the tags and the marks out again by its plain code.
        page.get_by_role("button", name="Change Juno", exact=True).click()
        form = page.get_by_role("form", name="Change Juno")
        form.get_by_label("Color").select_option(label="Green")
        form.get_by_role("button", name="Save changes").click()
        form.wait_for(state="detached")
        week = week_items()
        reminders = reminder_items()
        kept["made_up_week"], kept["made_up_reminders"] = week, reminders
        on_screen = [(i["day"], i["title"], labels_of(i), tag_names(i), i["strength"] < 1) for i in week]
        in_reminders = [(i["title"], labels_of(i), tag_names(i), i["strength"] < 1) for i in reminders]
        screen = widths()
        bad = [w for i in week + reminders for w in label_faults(i, screen["screen"])]
        edges = [i["title"] for i in week + reminders if i["broken_edges"]]
        dates = [m.group(0) for m in DATE_WORDS.finditer(reminders_section().inner_text())]
        ok = (
            week_line() == "Monday, May 5 to Sunday, May 11, 2031"
            and on_screen == [
                ("Tuesday, May 6", WALK, [], ["Juno"], False),
                ("Tuesday, May 6", FAR, [NOT_APPLICABLE_WORDS], [], True),
                ("Wednesday, May 7", NINE, [NOT_APPLICABLE_WORDS], [], True),
                ("Thursday, May 8", STORM, [f"{ONLY_IF_WORDS} {STORM_WORDS}"], ["Milo"], False),
                ("Thursday, May 8", BUS, [f"{ONLY_IF_WORDS} {BUS_WORDS}", NOT_APPLICABLE_WORDS], [], True),
            ]
            and in_reminders[:2] == [
                (SHOES, [], ["Juno"], False),
                (NOTE, [NOT_APPLICABLE_WORDS], [], True),
            ]
            and sorted(edges) == sorted([STORM, BUS])
            and as_saved == sorted([f"{ONLY_IF_WORDS} {STORM_WORDS}", f"{ONLY_IF_WORDS} {BUS_WORDS}"])
            and not dates
            and not bad
            and screen["page"] <= screen["screen"]
        )
        kept["no_such_day_in_reminders"] = [t for t, *_ in in_reminders if t == NO_SUCH_DAY]
        return ok, (
            f"week line: {week_line()}; labels on screen as first saved (no tag and no "
            f"mark saved): {as_saved}; after one change in the family section (Juno's "
            f"color), with no reload, as (day, title, labels, tags, greyed): {on_screen}; "
            f"in Reminders, as (title, labels, tags, greyed): {in_reminders}; items with "
            f"a dashed edge: {edges}; date words in the Reminders section: "
            f"{dates or 'none'}; faults: {bad or 'none'}; page {screen['page']}, screen "
            f"{screen['screen']}"
        )

    step("with a made-up family and made-up items saved with no mark: after one change "
         "in the family section the page labels them itself: an item from a school no "
         "child attends and one for a grade no child is in show \"Not applicable\" and "
         "no tag; an \"only if\" item shows its own made-up condition; an item with no "
         "date is in Reminders (owner rulings, item rules)", made_up_labels)

    def made_up_screenshot_and_notes():
        SCREENSHOT.parent.mkdir(exist_ok=True)
        page.screenshot(path=str(SCREENSHOT), full_page=True)
        return True, (
            f"screenshot taken with the made-up week and its Reminders on screen. As "
            f"built, and for the owner to rule on (the Builder's question 5): the made-up "
            f"item dated February 31, a day that does not exist, is shown "
            f"{'in Reminders' if kept.get('no_such_day_in_reminders') else 'nowhere in Reminders'}"
        )

    step("for the owner to read, not a check of the task: where an item with a date "
         "that does not exist is shown", made_up_screenshot_and_notes)

    # ----- Nothing of a later task, and nothing sent anywhere -----

    # Changed in Task 16, try 1. Before, this check was named "nothing is
    # built ahead on screen: no checkbox, no paste box, no passcode box,
    # no "Clear the app"" and wanted 0 checkboxes anywhere on the page.
    # It still passed after Task 16 only because the made-up items on
    # screen at this point need no action, so the to-do list is empty.
    # Its name was out of date, and it would have failed with any made-up
    # action item. It now wants 0 checkboxes outside the to-do section,
    # and still 0 on the whole page here, because none of these made-up
    # items is a to-do. The other counts are as before.
    def nothing_built_ahead():
        body = page.inner_text("body") + kept.get("first_body", "")
        boxes = page.locator('input[type="checkbox"]').count()
        outside = checkboxes_outside_todo(page)
        paste = page.locator("textarea").count()
        passcode = page.locator('input[type="password"]').count()
        buttons = week_section().get_by_role("button").count()
        clear = body.count("Clear the app")
        ok = (
            outside == 0 and boxes == 0 and paste == 0 and passcode == 0
            and buttons == 2 and clear == 0
        )
        return ok, (
            f"checkboxes outside the to-do section: {outside}; on the whole page, with "
            f"made-up items that need no action: {boxes}; paste boxes: {paste}; passcode "
            f"boxes: {passcode}; buttons in the week section: {buttons} (the two arrows); "
            f"the words \"Clear the app\" on the page: {clear}"
        )

    step("nothing is built ahead on screen: no checkbox outside the to-do list, no "
         "paste box, no passcode box, no \"Clear the app\"", nothing_built_ahead)

    def nothing_sent():
        sent = requests_seen[kept["requests_at_start"]:]
        api = [f"{method} {url}" for method, url in sent
               if urlsplit(url).path.startswith("/api")]
        not_get = [
            f"{method} {url}" for method, url in sent
            if method != "GET"
            and not (method == "WEBSOCKET" and urlsplit(url).path.startswith("/_next/"))
        ]
        other = [url for _, url in sent if is_other_address(url)]
        first_parts = sorted({urlsplit(url).path.split("/")[1] for _, url in sent})
        ok = not api and not not_get and not other
        return ok, (
            f"requests since the first Task 15 click: {len(sent)}, all of them page "
            f"reloads of this computer's own app (first part of each path: {first_parts}); "
            f"to an /api address: {api or 'none'}; not a plain GET: {not_get or 'none'}; "
            f"to another address: {other or 'none'}"
        )

    step("showing Reminders and the labels, and changing the family, sends nothing to "
         "a server", nothing_sent)

    return results


# ---------------------------------------------------------------------
# Task 16: the to-do list with checkboxes.
# It clicks "Load sample newsletters", the two arrows, the checkboxes and
# the family section only. It types no passcode and sends no paste. For
# the Done means "close the browser tab, open the page again", it opens
# the app in a second tab of the same browser, checks a box there, closes
# that tab, and opens the app in a third tab. Its last checks put a
# made-up family and made-up items, saved with no tag and no mark, into
# the browser storage, the way the Task 10 and 13 to 15 checks do.
# ---------------------------------------------------------------------

TODO_HEADING = "To-do list"
DONE_WORD = "Done"
# The saved titles. The owner ruled on December 29, 2026 that they count
# as a yes where the task quotes "Permission slip and $8" and "the 7th
# grade immunization records".
PERMISSION_SLIP = "3rd grade field trip permission slips and $8 due"
IMMUNIZATION = "Updated immunization records due to the nurse"
KINDERGARTEN = "Kindergarten registration for next fall opens"

READ_TODOS = """(rows) => rows.map((row) => {
    const seen = (el) => {
        const r = el.getBoundingClientRect();
        const s = getComputedStyle(el);
        return {
            left: r.left, right: r.right, width: r.width, height: r.height,
            shown: r.width > 0 && r.height > 0 && s.visibility !== "hidden"
                && s.display !== "none" && Number(s.opacity) > 0,
        };
    };
    const boxes = Array.from(row.querySelectorAll('input[type="checkbox"]'));
    const box = boxes.length ? boxes[0] : null;
    const labels = box ? Array.from(box.labels || []) : [];
    const done = Array.from(row.querySelectorAll("[data-done-label]"));
    // The words that are drawn with a line through them.
    const crossed = Array.from(row.querySelectorAll("*")).filter(
        (el) => el.children.length === 0 && el.innerText && el.innerText.trim()
            && getComputedStyle(el).textDecorationLine.includes("line-through")
    ).map((el) => el.innerText.trim());
    const tags = Array.from(row.querySelectorAll("[data-child-tag]")).map((el) => ({
        name: el.innerText.trim(),
        color: getComputedStyle(el).backgroundColor,
        words: getComputedStyle(el).color,
        ...seen(el),
    }));
    let strength = 1;
    for (let at = row; at; at = at.parentElement) {
        strength *= Number(getComputedStyle(at).opacity);
    }
    return {
        text: row.innerText,
        boxes: boxes.length,
        checked: box ? box.checked : null,
        disabled: box ? box.disabled : null,
        box: box ? seen(box) : null,
        // What a click on the title reaches: the words of the label.
        label_words: labels.map((el) => el.innerText.replace(/\\s+/g, " ").trim()),
        mark: row.getAttribute("data-todo-done"),
        done_words: done.map((el) => el.innerText.trim()),
        done_seen: done.every((el) => seen(el).shown
            && el.closest("[aria-hidden=true]") === null),
        crossed,
        tags,
        only_if: Array.from(row.querySelectorAll("[data-only-if-label]")).map(
            (el) => el.innerText.replace(/\\s+/g, " ").trim()
        ),
        not_applicable: row.querySelectorAll("[data-not-applicable-label]").length,
        strength,
        ...seen(row),
    };
})"""


def todo_checks(page, requests_seen):
    """The on-screen checks for Task 16. Returns a list of (name, passed, detail)."""
    import datetime

    results = []
    kept = {}

    def step(name, check):
        """Run one check. A crash in a check is a FAIL, not the end of the run."""
        try:
            passed, detail = check()
        except Exception as error:
            first_line = str(error).strip().splitlines()[0] if str(error).strip() else repr(error)
            passed, detail = False, f"could not finish: {first_line}"
        results.append((f"Task 16: {name}", bool(passed), detail))

    def saved_on(tab):
        return json.loads(tab.evaluate("key => window.localStorage.getItem(key)", STORAGE_KEY))

    def saved():
        return saved_on(page)

    def set_week(monday):
        page.evaluate("([key, text]) => window.localStorage.setItem(key, text)",
                      [WEEK_KEY, monday])

    def reload():
        page.reload(wait_until="load")
        wait_for_quiet_network(page)
        page.get_by_role("form", name="Add a child").wait_for()

    def sample_button():
        return page.get_by_role("button", name=BUTTON_WORDS, exact=True)

    def previous_arrow():
        return page.get_by_role("button", name=PREVIOUS_WORDS, exact=True)

    def next_arrow():
        return page.get_by_role("button", name=NEXT_WORDS, exact=True)

    def week_section():
        return page.locator('section[aria-labelledby="week-heading"]')

    def todo_section_on(tab):
        return tab.locator('section[aria-labelledby="todo-heading"]')

    def todo_section():
        return todo_section_on(page)

    def week_line():
        return week_section().locator("p").first.inner_text().strip()

    def wait_for_week(line):
        week_section().locator("p").first.filter(has_text=line).wait_for()

    def family_row(name):
        return page.get_by_role("list", name="Children").get_by_role("listitem") \
            .filter(has_text=name)

    def widths():
        return page.evaluate(
            """() => ({
                page: Math.max(
                    document.documentElement.scrollWidth,
                    document.body.scrollWidth
                ),
                screen: document.documentElement.clientWidth,
            })"""
        )

    def section_words(tab=None):
        section = todo_section_on(tab or page)
        if section.count() == 0:
            return "(no section)"
        return " / ".join(p.strip() for p in section.inner_text().splitlines() if p.strip())

    def todos_on(tab):
        """The to-dos on screen, in order, each as its parts."""
        rows = todo_section_on(tab).get_by_role("list", name=TODO_HEADING, exact=True)
        if rows.count() == 0:
            return []
        found = []
        for raw in rows.get_by_role("listitem").evaluate_all(READ_TODOS):
            lines = [part.strip() for part in raw["text"].splitlines() if part.strip()]
            raw["lines"] = lines
            first = " ".join(lines[:1])
            # A done to-do writes the word "Done" after its title.
            if raw["done_words"] and first.endswith(" " + DONE_WORD):
                first = first[: -len(" " + DONE_WORD)]
            raw["title"] = first
            found.append(raw)
        return found

    def todos():
        return todos_on(page)

    def with_title(rows, title):
        return [row for row in rows if row["title"] == title]

    def day_words(day):
        return f"{day.strftime('%A')}, {day.strftime('%B')} {day.day}"

    def real_day(text):
        """The day for a saved date like "2027-01-15", or None when there is none."""
        if not isinstance(text, str) or not re.fullmatch(r"\d{4}-\d{2}-\d{2}", text):
            return None
        try:
            return datetime.date.fromisoformat(text)
        except ValueError:
            return None

    def expected_todos(data, checked=()):
        """What the to-do list should show for the saved data, worked out here.

        The action items that have a real date and are not marked "not
        applicable", soonest first; two on the same day stay in the order
        they are saved. Each as (lines on screen, tags as (name, color),
        checked).
        """
        colors = {child["name"]: hex_to_rgb(child["color"]) for child in data["children"]}
        rows = [
            item for item in data["items"]
            if item.get("actionNeeded") is True
            and item.get("notApplicable") is not True
            and real_day(item.get("date")) is not None
        ]
        rows.sort(key=lambda item: item["date"])  # Python keeps the saved order for one day.
        found = []
        for item in rows:
            is_checked = item["id"] in checked
            day = real_day(item["date"])
            lines = [item["title"] + (f" {DONE_WORD}" if is_checked else "")]
            if item.get("onlyIf") is True:
                lines.append(f"{ONLY_IF_WORDS} {item.get('onlyIfCondition') or ''}".strip())
            lines.append(f"Due {day_words(day)}, {day.year}")
            lines.append(item["source"])
            names = [name for name in item.get("childNames", []) if name in colors]
            lines += names
            found.append((lines, [(name, colors[name]) for name in names], is_checked))
        return found

    def shown(rows):
        """The to-dos on screen in the same shape as expected_todos."""
        return [
            (row["lines"], [(tag["name"], tag["color"]) for tag in row["tags"]], row["checked"])
            for row in rows
        ]

    def state_faults(rows):
        """What is wrong with how the to-dos show that they are done or not."""
        wrong = []
        for row in rows:
            name = row["title"]
            if row["boxes"] != 1:
                wrong.append(f"{name}: {row['boxes']} checkboxes")
                continue
            if row["disabled"]:
                wrong.append(f"{name}: the checkbox cannot be clicked")
            if row["label_words"] != [" ".join(row["lines"][:1])]:
                wrong.append(f"{name}: the checkbox is named {row['label_words']}")
            if row["checked"]:
                if row["done_words"] != [DONE_WORD] or not row["done_seen"]:
                    wrong.append(f"{name}: checked, but the word \"Done\" is not written or not seen")
                if row["crossed"] != [name]:
                    wrong.append(f"{name}: checked, but the words crossed out are {row['crossed']}")
                if row["mark"] != "yes":
                    wrong.append(f"{name}: checked, but marked {row['mark']}")
            else:
                if row["done_words"]:
                    wrong.append(f"{name}: not checked, but shows {row['done_words']}")
                if row["crossed"]:
                    wrong.append(f"{name}: not checked, but crossed out: {row['crossed']}")
                if row["mark"] != "no":
                    wrong.append(f"{name}: not checked, but marked {row['mark']}")
        return wrong

    def fit_faults(rows, screen_width):
        """What is wrong with how the to-dos fit a phone screen."""
        wrong = []
        for row in rows:
            name = row["title"]
            if not row["shown"] or row["left"] < 0 or row["right"] > screen_width + 0.5:
                wrong.append(f"{name}: the to-do runs off the screen or cannot be seen")
            if row["strength"] < 1:
                wrong.append(f"{name}: the to-do is greyed out")
            box = row["box"]
            if box is None or not box["shown"] or box["width"] < 24 or box["height"] < 24:
                wrong.append(f"{name}: the checkbox is smaller than 24 by 24 pixels, or not seen")
            for tag in row["tags"]:
                if not tag["shown"] or tag["left"] < 0 or tag["right"] > screen_width + 0.5:
                    wrong.append(f"{name}: the tag {tag['name']} runs off the screen")
                elif contrast(tag["words"], tag["color"]) < 4.5:
                    wrong.append(f"{name}: the tag {tag['name']} is hard to read")
                if tag["height"] < 16:
                    wrong.append(f"{name}: the tag {tag['name']} is too small to read")
        return wrong

    def checked_titles(rows):
        return [row["title"] for row in rows if row["checked"]]

    def box_of(title, tab=None):
        """The checkbox of the to-do with this title. Its name is the title."""
        return todo_section_on(tab or page).get_by_role("checkbox", name=title)

    def slip_id():
        return [i["id"] for i in saved()["items"] if i["title"] == PERMISSION_SLIP][0]

    # ----- Before any item -----

    def empty_start():
        page.evaluate("() => window.localStorage.clear()")
        reload()
        kept["requests_at_start"] = len(requests_seen)
        headings = page.get_by_role("heading", name=TODO_HEADING, exact=True).count()
        boxes = page.locator('input[type="checkbox"]').count()
        ok = headings == 1 and todos() == [] and boxes == 0
        return ok, (
            f"with nothing saved: headings that read \"{TODO_HEADING}\": {headings}; the "
            f"section says: {section_words()}; to-dos: {len(todos())}; checkboxes on the "
            f"page: {boxes}"
        )

    step("before any item is loaded the to-do list holds no to-do and the page holds "
         "no checkbox", empty_start)

    # ----- The samples: what the list holds (Done means 1, 2, 3 and 6) -----

    def list_as_saved():
        sample_button().click()
        page.get_by_role("list", name="Days of the week").wait_for()
        rows = todos()
        kept["first"] = rows
        data = saved()
        expected = expected_todos(data)
        headings = [
            text.strip() for text in page.get_by_role("heading", level=2).all_inner_texts()
        ]
        action = [i for i in data["items"] if i.get("actionNeeded") is True]
        ok = (
            week_line() == WEEK_LINE
            and shown(rows) == expected
            and len(rows) == 6
            and page.get_by_role("heading", name=TODO_HEADING, exact=True).count() == 1
            and data["checkedIds"] == []
        )
        return ok, (
            f"read straight after the one click on \"{BUTTON_WORDS}\", week on screen: "
            f"{week_line()}; headings on the page in order: {headings}; saved items: "
            f"{len(data['items'])}, of them action needed: {len(action)}; the to-do list "
            f"on screen, in order: {[' / '.join(row['lines']) for row in rows]}; the same "
            f"as worked out here from what is saved (action needed, a date, not \"not "
            f"applicable\", soonest first), lines, tag colors and checkmarks: "
            f"{'yes' if shown(rows) == expected else 'no'}"
        )

    step("after loading the samples the to-do list holds exactly the saved action items "
         "that have a date and are not \"Not applicable\", soonest first, each with its "
         "due day, its source and its child tags (owner ruling: every week, soonest "
         "first)", list_as_saved)

    def one_todo(title, wanted_words, due, child):
        rows = with_title(kept["first"], title)
        color = [hex_to_rgb(c["color"]) for c in saved()["children"] if c["name"] == child]
        row = rows[0] if rows else None
        tags = [(tag["name"], tag["color"]) for tag in row["tags"]] if row else []
        ok = (
            len(rows) == 1
            and all(words in title.lower() for words in wanted_words)
            and f"Due {due}" in row["lines"]
            and len(color) == 1 and tags == [(child, color[0])]
            and all(tag["shown"] for tag in row["tags"])
            and row["boxes"] == 1
        )
        return ok, (
            f"to-dos with the saved title \"{title}\": {len(rows)}; its lines on screen: "
            f"{' / '.join(row['lines']) if row else 'not found'}; its tags as (name, "
            f"color): {tags}; {child}'s saved color: {color}"
        )

    step("the to-do list shows the permission slip and $8 with the due date Friday, "
         "January 15 and Lily's tag in Lily's color (Done means 1; the saved title "
         "counts as a yes by the owner's ruling)",
         lambda: one_todo(PERMISSION_SLIP, ["permission slip", "$8"],
                          "Friday, January 15, 2027", "Lily"))

    step("the to-do list shows the 7th grade immunization records with the due date "
         "Friday, January 29 and Ava's tag in Ava's color (Done means 2; the saved "
         "title counts as a yes by the owner's ruling)",
         lambda: one_todo(IMMUNIZATION, ["immunization records"],
                          "Friday, January 29, 2027", "Ava"))

    def field_trip_apart():
        friday_15 = items_under(page, "Friday, January 15")
        next_arrow().click()
        wait_for_week(NEXT_WEEK_LINE)
        friday_22 = items_under(page, "Friday, January 22")
        rows = todos()
        trip = [i for i in friday_22 if i["title"] == FIELD_TRIP]
        slip = with_title(rows, PERMISSION_SLIP)
        ok = (
            len(trip) == 1 and [t["name"] for t in trip[0]["tags"]] == ["Lily"]
            and not with_title(rows, FIELD_TRIP)
            and not any("Science Discovery Museum" in row["text"] for row in rows)
            and len(slip) == 1 and "Due Friday, January 15, 2027" in slip[0]["lines"]
            and PERMISSION_SLIP not in [i["title"] for i in friday_22]
            and [i["title"] for i in friday_15].count(PERMISSION_SLIP) == 1
            and FIELD_TRIP not in [i["title"] for i in friday_15]
            and shown(rows) == shown(kept["first"])
        )
        previous_arrow().click()
        wait_for_week(WEEK_LINE)
        return ok, (
            f"in the week of January 11, under Friday, January 15: "
            f"{[i['title'] for i in friday_15]}; one click on the next arrow, under "
            f"Friday, January 22: {[i['title'] for i in friday_22]}; to-dos named like "
            f"the field trip itself: {len(with_title(rows, FIELD_TRIP))}; the permission "
            f"slip in the to-do list: {' / '.join(slip[0]['lines']) if slip else 'not found'}"
        )

    step("the field trip itself is in the weekly view under Friday, January 22 and is "
         "not a to-do; the permission slip is a separate line, due Friday, January 15 "
         "(Done means 3, trap 9)", field_trip_apart)

    def same_in_every_week():
        seen_weeks = []
        same = []
        for _ in range(2):
            previous_arrow().click()
        wait_for_week("Monday, December 28, 2026 to Sunday, January 3, 2027")
        for _ in range(8):
            rows = todos()
            seen_weeks.append(week_line())
            same.append(shown(rows) == shown(kept["first"]))
            next_arrow().click()
            page.wait_for_function(
                "line => document.querySelector('section[aria-labelledby=\"week-heading\"] p')"
                ".innerText.trim() !== line", arg=seen_weeks[-1])
        set_week("2027-01-11")
        reload()
        page.get_by_role("list", name="Days of the week").wait_for()
        back = shown(todos()) == shown(kept["first"])
        ok = all(same) and len(set(seen_weeks)) == 8 and back and week_line() == WEEK_LINE
        return ok, (
            f"the to-do list read in {len(seen_weeks)} weeks reached with the arrows, "
            f"from \"{seen_weeks[0]}\" to \"{seen_weeks[-1]}\": the same six to-dos in "
            f"the same order in each: {same}; back in the week of January 11 after a "
            f"reload, the same: {'yes' if back else 'no'}"
        )

    step("the to-do list does not change with the week on screen (owner ruling of "
         "December 29, 2026)", same_in_every_week)

    def undated_stay_in_reminders():
        data = saved()
        undated = [i["title"] for i in data["items"]
                   if i.get("actionNeeded") is True and not i.get("date")]
        reminders = [i["title"] for i in items_in_list(page, REMINDERS_WORD)]
        words = todo_section().inner_text()
        in_todo = [title for title in undated if title in words]
        ok = len(undated) == 2 and reminders == undated and not in_todo
        return ok, (
            f"saved action items with no date: {undated}; in the Reminders section: "
            f"{reminders}; of them named in the to-do section: {in_todo or 'none'}"
        )

    step("an action item with no date stays in Reminders only: the sneakers item and "
         "the sports physical are not in the to-do list (owner ruling of December 28, "
         "2026; item rules)", undated_stay_in_reminders)

    def no_not_applicable():
        data = saved()
        marked = [i for i in data["items"] if i.get("notApplicable") is True]
        marked_action = [i["title"] for i in marked if i.get("actionNeeded") is True]
        rows = todos()
        words = todo_section().inner_text()
        named = [i["title"] for i in marked if i["title"] in words]
        labels = todo_section().locator("[data-not-applicable-label]").count()
        greyed = [row["title"] for row in rows if row["strength"] < 1]
        untagged = [row["title"] for row in rows if not row["tags"]]
        # The one sample item that needs action and is "not applicable"
        # is still on the page, under its day, with its label.
        set_week("2027-02-01")
        reload()
        page.get_by_role("list", name="Days of the week").wait_for()
        monday = items_under(page, "Monday, February 1")
        in_week = [(i["title"], [one["text"] for one in i["not_applicable"]]) for i in monday]
        still_out = KINDERGARTEN not in todo_section().inner_text()
        set_week("2027-01-11")
        reload()
        page.get_by_role("list", name="Days of the week").wait_for()
        ok = (
            marked_action == [KINDERGARTEN]
            and not named and labels == 0 and NOT_APPLICABLE_WORDS not in words
            and not greyed and not untagged
            and (KINDERGARTEN, [NOT_APPLICABLE_WORDS]) in in_week
            and still_out
        )
        return ok, (
            f"saved items marked \"not applicable\": {[i['title'] for i in marked]}; of "
            f"them action needed: {marked_action}; of them named in the to-do section: "
            f"{named or 'none'}; \"Not applicable\" labels in the to-do section: {labels}; "
            f"greyed to-dos: {greyed or 'none'}; to-dos with no child tag: "
            f"{untagged or 'none'}; in the week of February 1, under Monday, February 1, "
            f"as (title, labels): {in_week}"
        )

    step("no item marked \"Not applicable\" is in the to-do list: kindergarten "
         "registration needs action, is \"Not applicable\", stays in the week with its "
         "label, and is not a to-do (Done means 6)", no_not_applicable)

    # ----- The checkboxes (Done means 4) -----

    def one_box_each():
        rows = todos()
        screen = widths()
        on_page = page.locator('input[type="checkbox"]').count()
        outside = checkboxes_outside_todo(page)
        by_name = [
            todo_section().get_by_role("checkbox", name=row["title"], exact=True).count()
            for row in rows
        ]
        bad = state_faults(rows) + fit_faults(rows, screen["screen"])
        sizes = sorted({f"{round(row['box']['width'])}x{round(row['box']['height'])}"
                        for row in rows if row["box"]})
        ok = (
            len(rows) == 6 and [row["boxes"] for row in rows] == [1] * 6
            and on_page == 6 and outside == 0
            and by_name == [1] * 6
            and not checked_titles(rows)
            and DONE_WORD not in todo_section().inner_text()
            and not bad
            and screen["page"] <= screen["screen"]
        )
        return ok, (
            f"to-dos: {len(rows)}; checkboxes in each: {[row['boxes'] for row in rows]}; "
            f"checkboxes on the whole page: {on_page}; outside the to-do section: "
            f"{outside}; checkboxes found by the title of their to-do: {by_name}; checked "
            f"at the start: {checked_titles(rows) or 'none'}; checkbox sizes in pixels: "
            f"{sizes}; faults: {bad or 'none'}; page {screen['page']}, screen "
            f"{screen['screen']}"
        )

    step(f"each to-do has one checkbox, named by its title, none is checked at the "
         f"start, and the list fits at {PHONE_WIDTH} pixels wide (Done means 4)",
         one_box_each)

    def checking_shows_done():
        box_of(PERMISSION_SLIP).click()
        todo_section().locator("[data-done-label]").first.wait_for()
        rows = todos()
        kept["checked_rows"] = rows
        data = saved()
        slip = with_title(rows, PERMISSION_SLIP)
        bad = state_faults(rows) + fit_faults(rows, widths()["screen"])
        ok = (
            checked_titles(rows) == [PERMISSION_SLIP]
            and len(slip) == 1 and slip[0]["done_words"] == [DONE_WORD]
            and slip[0]["crossed"] == [PERMISSION_SLIP] and slip[0]["mark"] == "yes"
            and data["checkedIds"] == [slip_id()]
            and shown(rows) == expected_todos(data, data["checkedIds"])
            and len(rows) == 6 and not bad
        )
        SCREENSHOT.parent.mkdir(exist_ok=True)
        page.screenshot(path=str(SCREENSHOT), full_page=True)
        return ok, (
            f"after one click on the checkbox of the permission slip: checked to-dos: "
            f"{checked_titles(rows)}; its lines: "
            f"{' / '.join(slip[0]['lines']) if slip else 'not found'}; the written word "
            f"beside the title: {slip[0]['done_words'] if slip else '?'}; words crossed "
            f"out: {slip[0]['crossed'] if slip else '?'}; the other five as before: "
            f"{'yes' if shown(rows) == expected_todos(data, data['checkedIds']) else 'no'}; "
            f"saved checkmarks: {data['checkedIds']}; faults: {bad or 'none'}; screenshot "
            f"taken with the checked to-do on screen"
        )

    step("checking a to-do shows it as done, with the written word \"Done\" and a "
         "crossed-out title, not by color alone, and only that to-do changes (Done "
         "means 4)", checking_shows_done)

    def unchecking_works():
        box_of(PERMISSION_SLIP).click()
        todo_section().locator("[data-done-label]").first.wait_for(state="detached")
        rows = todos()
        data = saved()
        bad = state_faults(rows)
        ok = (
            not checked_titles(rows) and shown(rows) == shown(kept["first"])
            and data["checkedIds"] == []
            and DONE_WORD not in todo_section().inner_text() and not bad
        )
        return ok, (
            f"after a second click on the same checkbox: checked to-dos: "
            f"{checked_titles(rows) or 'none'}; the list is as it was before the first "
            f"click: {'yes' if shown(rows) == shown(kept['first']) else 'no'}; the word "
            f"\"Done\" in the to-do section: "
            f"{'yes' if DONE_WORD in todo_section().inner_text() else 'no'}; saved "
            f"checkmarks: {data['checkedIds']}; faults: {bad or 'none'}"
        )

    step("unchecking works: the to-do is no longer shown as done, and the checkmark is "
         "no longer saved (Done means 4)", unchecking_works)

    def title_and_keyboard():
        # A click on the words of the title, not on the box.
        todo_section().get_by_text(IMMUNIZATION, exact=True).click()
        todo_section().locator("[data-done-label]").first.wait_for()
        by_title = checked_titles(todos())
        # The keyboard: the space bar on the box that has the focus.
        first = kept["first"][0]["title"]
        box_of(first).focus()
        page.keyboard.press("Space")
        todo_section().locator("[data-done-label]").nth(1).wait_for()
        by_key = checked_titles(todos())
        saved_two = saved()["checkedIds"]
        page.keyboard.press("Space")
        todo_section().locator("[data-done-label]").nth(1).wait_for(state="detached")
        box_of(IMMUNIZATION).click()
        todo_section().locator("[data-done-label]").first.wait_for(state="detached")
        end = checked_titles(todos())
        ok = (
            by_title == [IMMUNIZATION] and by_key == [first, IMMUNIZATION]
            and len(saved_two) == 2 and not end and saved()["checkedIds"] == []
        )
        return ok, (
            f"after a click on the words of the immunization to-do: checked "
            f"{by_title}; then the space bar on the checkbox of \"{first}\": checked "
            f"{by_key}, saved checkmarks: {saved_two}; the space bar again and one more "
            f"click: checked {end or 'none'}, saved checkmarks: {saved()['checkedIds']}"
        )

    step("a click on the title of a to-do checks it, and the space bar checks and "
         "unchecks the box that has the focus", title_and_keyboard)

    # ----- Close the tab, open the page again (Done means 5) -----

    def closed_tab_still_checked():
        context = page.context
        tab_errors = []

        def watch(tab):
            watch_network(tab)  # Task 24, try 1: for wait_for_quiet_network.
            # Changed in the sign-in branch check (December 29, 2026).
            # Before, every request of these tabs was written into
            # requests_seen. Now a request to one of Clerk's addresses is
            # left out here, the same way run_checks leaves it out for
            # the first page; it is counted and searched in
            # sign_in_checks instead. Everything else is as before.
            tab.on("request", lambda request: requests_seen.append((request.method, request.url))
                   if not is_clerk_address(request.url) else None)
            tab.on("websocket", lambda ws: requests_seen.append(("WEBSOCKET", ws.url))
                   if not is_clerk_address(ws.url) else None)
            tab.on("pageerror", lambda error: tab_errors.append(f"page error: {error}"))
            tab.on("console", lambda message: tab_errors.append(f"console error: {message.text}")
                   if message.type == "error" else None)

        def open_app(tab):
            tab.goto(URL, wait_until="load")
            # Task 24, try 1: was tab.wait_for_load_state("networkidle").
            wait_for_quiet_network(tab, 30000)
            tab.get_by_role("form", name="Add a child").wait_for()
            tab.get_by_role("list", name=TODO_HEADING, exact=True).wait_for()

        # The first tab leaves the app, so that after the second tab is
        # closed no tab of this browser shows the app.
        page.goto("about:blank")
        second = context.new_page()
        watch(second)
        open_app(second)
        before = checked_titles(todos_on(second))
        box_of(PERMISSION_SLIP, second).click()
        todo_section_on(second).locator("[data-done-label]").first.wait_for()
        in_second = checked_titles(todos_on(second))
        saved_second = saved_on(second)["checkedIds"]
        second.close()
        showing_app = [tab.url for tab in context.pages if tab.url.startswith(URL)]
        third = context.new_page()
        watch(third)
        open_app(third)
        rows = todos_on(third)
        data = saved_on(third)
        slip = with_title(rows, PERMISSION_SLIP)
        bad = state_faults(rows)
        ok = (
            not before and in_second == [PERMISSION_SLIP]
            and not showing_app
            and checked_titles(rows) == [PERMISSION_SLIP]
            and len(slip) == 1 and slip[0]["checked"] is True
            and slip[0]["done_words"] == [DONE_WORD]
            and slip[0]["crossed"] == [PERMISSION_SLIP]
            and data["checkedIds"] == saved_second and len(saved_second) == 1
            and shown(rows) == expected_todos(data, data["checkedIds"]) and len(rows) == 6
            and not bad and not tab_errors
        )
        detail = (
            f"in a second tab of the same browser: checked before the click: "
            f"{before or 'none'}; after one click on the checkbox of the permission "
            f"slip: {in_second}, saved checkmarks: {saved_second}; that tab was closed; "
            f"tabs still showing the app: {len(showing_app)}; the app opened again in a "
            f"new tab, with nothing clicked: checked {checked_titles(rows)}; the "
            f"permission slip there: {' / '.join(slip[0]['lines']) if slip else 'not found'}; "
            f"words crossed out: {slip[0]['crossed'] if slip else '?'}; saved checkmarks: "
            f"{data['checkedIds']}; the other five to-dos not checked: "
            f"{'yes' if checked_titles(rows) == [PERMISSION_SLIP] else 'no'}; browser "
            f"errors in the two tabs: {tab_errors or 'none'}; faults: {bad or 'none'}"
        )
        third.close()
        # The first tab comes back to the app for the checks that follow.
        page.goto(URL, wait_until="load")
        wait_for_quiet_network(page)
        page.get_by_role("form", name="Add a child").wait_for()
        return ok, detail

    step("I check the permission slip, close the browser tab, open the page again, and "
         "it is still checked (Done means 5)", closed_tab_still_checked)

    def reload_and_weeks_keep_it():
        reload()
        page.get_by_role("list", name=TODO_HEADING, exact=True).wait_for()
        after_reload = checked_titles(todos())
        next_arrow().click()
        wait_for_week(NEXT_WEEK_LINE)
        other_week = checked_titles(todos())
        previous_arrow().click()
        wait_for_week(WEEK_LINE)
        ok = after_reload == [PERMISSION_SLIP] and other_week == [PERMISSION_SLIP]
        return ok, (
            f"back in the first tab, after a reload: checked {after_reload}; with the "
            f"week of January 18 on screen: checked {other_week}"
        )

    step("the checkmark is also still there after a reload and when another week is on "
         "screen", reload_and_weeks_keep_it)

    # ----- The owner's ruling, choice (a): the family changes -----

    def change_grade(name, grade):
        page.get_by_role("button", name=f"Change {name}", exact=True).click()
        form = page.get_by_role("form", name=f"Change {name}")
        form.get_by_label("Grade").select_option(label=grade)
        form.get_by_role("button", name="Save changes").click()
        form.wait_for(state="detached")

    def titles(rows):
        return [row["title"] for row in rows]

    def grade_change_follows():
        before = todos()
        change_grade("Ava", "8th grade")
        eighth = todos()
        data_eighth = saved()
        labels = todo_section().locator("[data-not-applicable-label]").count()
        boxes = page.locator('input[type="checkbox"]').count()
        change_grade("Ava", "7th grade")
        back = todos()
        ok = (
            IMMUNIZATION in titles(before) and len(before) == 6
            and titles(eighth) == [t for t in titles(before) if t != IMMUNIZATION]
            and shown(eighth) == expected_todos(data_eighth, data_eighth["checkedIds"])
            and labels == 0 and boxes == 5
            and shown(back) == shown(before)
            and len(saved()["items"]) == 27
        )
        return ok, (
            f"with Ava in 7th grade: {len(before)} to-dos; with Ava changed to 8th grade "
            f"in the family list, no reload: {titles(eighth)}; \"Not applicable\" labels "
            f"in the to-do section: {labels}; checkboxes on the page: {boxes}; changed "
            f"back: the same as at first: {'yes' if shown(back) == shown(before) else 'no'}; "
            f"items saved: {len(saved()['items'])}"
        )

    step("a \"Not applicable\" item is never in the to-do list, also after a family "
         "change: with Ava in 8th grade the 7th grade immunization records leave the "
         "list at once; changed back, they return (owner rulings; item rules)",
         grade_change_follows)

    def removed_child_follows():
        before = todos()
        page.get_by_role("button", name="Remove Lily", exact=True).click()
        page.get_by_role("group", name="Remove Lily?").get_by_role("button", name="Yes, remove").click()
        family_row("Lily").wait_for(state="detached")
        after = todos()
        data = saved()
        labels = todo_section().locator("[data-not-applicable-label]").count()
        lily_tags = [row["title"] for row in after if "Lily" in [t["name"] for t in row["tags"]]]
        maple = [row["title"] for row in after if "Maple Grove Elementary" in row["lines"]]
        boxes = page.locator('input[type="checkbox"]').count()
        # Lily is added again, the way she is in the samples.
        form = page.get_by_role("form", name="Add a child")
        form.get_by_label("Name").fill("Lily")
        form.get_by_label("Grade").select_option(label="3rd grade")
        form.get_by_label("School").fill("Maple Grove Elementary")
        form.get_by_label("Color").select_option(label="Teal")
        form.get_by_role("button", name="Add child").click()
        family_row("Lily").wait_for()
        back = todos()
        kept["checked_after_family_change"] = checked_titles(back)
        ok = (
            shown(after) == expected_todos(data, data["checkedIds"])
            and len(after) == 4 and not lily_tags and not maple
            and labels == 0 and boxes == 4
            and all([t["name"] for t in row["tags"]] == ["Ava"] for row in after)
            and len(data["items"]) == 27
            and titles(back) == titles(before)
            # Lily is now the last child in the family list, so on an item
            # for both children her tag comes after Ava's. Which tags an
            # item has is compared, not their order.
            and [sorted(t["name"] for t in row["tags"]) for row in back]
            == [sorted(t["name"] for t in row["tags"]) for row in before]
        )
        return ok, (
            f"with Lily removed, no reload: to-dos {titles(after)}; to-dos from Maple "
            f"Grove Elementary, which no child attends now: {maple or 'none'}; to-dos "
            f"with Lily's tag: {lily_tags or 'none'}; tags on the rest: "
            f"{sorted({tuple(t['name'] for t in row['tags']) for row in after})}; \"Not "
            f"applicable\" labels in the to-do section: {labels}; checkboxes on the page: "
            f"{boxes}; items saved: {len(data['items'])}; with Lily added again: "
            f"{len(back)} to-dos, the same titles and tags as before: "
            f"{'yes' if titles(back) == titles(before) else 'no'}. As built, for the "
            f"owner to read (the Builder's question 7): the permission slip, checked "
            f"before Lily was removed, is "
            f"{'still checked' if PERMISSION_SLIP in checked_titles(back) else 'not checked'} "
            f"after she is added again"
        )

    step("with Lily removed, the to-dos of her school leave the list at once and no "
         "item is deleted; with Lily added again they return (owner ruling, choice "
         "(a); a school no child attends)", removed_child_follows)

    def samples_again_empty_the_checkmarks():
        had = saved()["checkedIds"]
        sample_button().click()
        page.get_by_role("group", name=QUESTION).get_by_role("button", name="Yes, replace").click()
        page.get_by_role("group", name=QUESTION).wait_for(state="detached")
        page.get_by_role("list", name="Days of the week").wait_for()
        rows = todos()
        ok = (
            len(had) == 1 and not checked_titles(rows) and saved()["checkedIds"] == []
            and shown(rows) == shown(kept["first"])
        )
        return ok, (
            f"saved checkmarks before: {had}; after \"{BUTTON_WORDS}\" and \"Yes, "
            f"replace\": checked to-dos: {checked_titles(rows) or 'none'}; saved "
            f"checkmarks: {saved()['checkedIds']}; the list is the first list again: "
            f"{'yes' if shown(rows) == shown(kept['first']) else 'no'}"
        )

    step("loading the samples again leaves no to-do checked (owner ruling of December "
         "28, 2026)", samples_again_empty_the_checkmarks)

    # ----- A made-up family and made-up items, so a typed-in answer would show -----

    def made_up_item(item_id, title, source, date, **more):
        item = {
            "id": item_id,
            "title": title,
            "date": date,
            "endDate": None,
            "startTime": None,
            "endTime": None,
            "kind": "deadline",
            "actionNeeded": True,
            "source": source,
            "forWhom": "all",
            "onlyIf": False,
            "onlyIfCondition": None,
            "originalSentence": f"{title} is a made-up to-do, written for this check only.",
            # No tag and no mark is saved. The page has to work them out.
            "childNames": [],
            "notApplicable": False,
            "conflictsWith": [],
        }
        item.update(more)
        return item

    LATE, UNDATED, PAY = "Made-up form due next year", "Made-up thing with no day", "Made-up fee due"
    WATCH, FAR, NINE = "Made-up evening to watch", "Made-up form for another school", "Made-up 9th grade form"
    BOOK, EARLY, SURVEY = "Made-up book to return", "Made-up slip due", "Made-up area survey"
    NO_SUCH, STORM, CAMP = "Made-up form due on a day that does not exist", "Made-up storm form", "Made-up camp forms"
    STORM_WORDS = "a made-up storm closes the school"

    def made_up_todos():
        birch, stone, district = "Birch Lane School", "Stone Bridge School", "Area Q Schools"
        data = {
            "children": [
                {"name": "Juno", "grade": "2", "school": birch, "color": "#BE185D"},
                {"name": "Milo", "grade": "5", "school": stone, "color": "#1D4ED8"},
            ],
            "districtSources": [district],
            # Saved out of date order on purpose.
            "items": [
                made_up_item("t-late", LATE, birch, "2032-01-05"),
                made_up_item("t-undated", UNDATED, birch, None, kind="reminder"),
                made_up_item("t-pay", PAY, birch, "2031-05-08"),
                made_up_item("t-watch", WATCH, birch, "2031-05-07", kind="event",
                             actionNeeded=False),
                made_up_item("t-far", FAR, "Far Hill School", "2031-05-07"),
                made_up_item("t-book", BOOK, stone, "2031-05-08", kind="reminder"),
                made_up_item("t-nine", NINE, stone, "2031-05-06", forWhom=["9"]),
                made_up_item("t-early", EARLY, stone, "2031-04-28", forWhom=["5"]),
                made_up_item("t-survey", SURVEY, district, "2031-05-09"),
                made_up_item("t-no-such", NO_SUCH, birch, "2031-02-31"),
                made_up_item("t-storm", STORM, stone, "2031-05-12",
                             onlyIf=True, onlyIfCondition=STORM_WORDS),
                made_up_item("t-camp", CAMP, birch, "2031-05-05", endDate="2031-05-07"),
            ],
            # One checkmark is saved ahead, for the to-do of next year.
            "checkedIds": ["t-late"],
        }
        page.evaluate("([key, text]) => window.localStorage.setItem(key, text)",
                      [STORAGE_KEY, json.dumps(data)])
        set_week("2031-05-05")
        reload()
        page.get_by_role("list", name="Days of the week").wait_for()
        # One change in the family section: Juno's color. The page then
        # works the tags and the marks out again by its plain code.
        page.get_by_role("button", name="Change Juno", exact=True).click()
        form = page.get_by_role("form", name="Change Juno")
        form.get_by_label("Color").select_option(label="Green")
        form.get_by_role("button", name="Save changes").click()
        form.wait_for(state="detached")
        rows = todos()
        kept["made_up"] = rows
        now = saved()
        juno = [hex_to_rgb(c["color"]) for c in now["children"] if c["name"] == "Juno"][0]
        milo = hex_to_rgb("#1D4ED8")
        wanted = [
            ([EARLY, "Due Monday, April 28, 2031", stone, "Milo"], [("Milo", milo)], False),
            ([CAMP, "Due Monday, May 5, 2031", birch, "Juno"], [("Juno", juno)], False),
            ([PAY, "Due Thursday, May 8, 2031", birch, "Juno"], [("Juno", juno)], False),
            ([BOOK, "Due Thursday, May 8, 2031", stone, "Milo"], [("Milo", milo)], False),
            ([SURVEY, "Due Friday, May 9, 2031", district, "Juno", "Milo"],
             [("Juno", juno), ("Milo", milo)], False),
            ([STORM, f"{ONLY_IF_WORDS} {STORM_WORDS}", "Due Monday, May 12, 2031", stone, "Milo"],
             [("Milo", milo)], False),
            ([f"{LATE} {DONE_WORD}", "Due Monday, January 5, 2032", birch, "Juno"],
             [("Juno", juno)], True),
        ]
        reminders = [i["title"] for i in items_in_list(page, REMINDERS_WORD)]
        words = todo_section().inner_text()
        left_out = [t for t in (UNDATED, WATCH, FAR, NINE, NO_SUCH) if t in words]
        screen = widths()
        bad = state_faults(rows) + fit_faults(rows, screen["screen"])
        box_count = page.locator('input[type="checkbox"]').count()
        ok = (
            week_line() == "Monday, May 5 to Sunday, May 11, 2031"
            and shown(rows) == wanted
            and shown(rows) == expected_todos(now, now["checkedIds"])
            and not left_out
            and reminders == [UNDATED, NO_SUCH]
            and juno != hex_to_rgb("#BE185D")
            and todo_section().locator("[data-not-applicable-label]").count() == 0
            and box_count == 7
            and checkboxes_outside_todo(page) == 0
            and now["checkedIds"] == ["t-late"] and len(now["items"]) == 12
            and not bad and screen["page"] <= screen["screen"]
        )
        return ok, (
            f"week on screen: {week_line()}; after one change in the family section "
            f"(Juno's color), with no reload, the to-do list in order: "
            f"{[' / '.join(row['lines']) for row in rows]}; as expected, lines, tag "
            f"colors and checkmarks: {'yes' if shown(rows) == wanted else 'no'}; made-up "
            f"items that must be left out and are named in the to-do section (no date, "
            f"no action, another school, 9th grade, a day that does not exist): "
            f"{left_out or 'none'}; in Reminders: {reminders}; checkboxes on the page: "
            f"{box_count}; faults: {bad or 'none'}; "
            f"page {screen['page']}, screen {screen['screen']}"
        )

    step("with a made-up family and made-up items saved out of order and with no mark: "
         "the to-do list holds only the action items with a real date that are for a "
         "child of the family, soonest first across weeks and years; a checkmark saved "
         "ahead shows as done (owner rulings, item rules)", made_up_todos)

    def made_up_check_and_reload():
        box_of(PAY).click()
        page.wait_for_function(
            "() => document.querySelectorAll('section[aria-labelledby=\"todo-heading\"] "
            "[data-done-label]').length === 2")
        clicked = checked_titles(todos())
        reload()
        page.get_by_role("list", name=TODO_HEADING, exact=True).wait_for()
        rows = todos()
        ids = saved()["checkedIds"]
        box_of(LATE).click()
        page.wait_for_function(
            "() => document.querySelectorAll('section[aria-labelledby=\"todo-heading\"] "
            "[data-done-label]').length === 1")
        end = checked_titles(todos())
        ok = (
            clicked == [PAY, LATE] and checked_titles(rows) == [PAY, LATE]
            and sorted(ids) == ["t-late", "t-pay"] and not state_faults(rows)
            and end == [PAY] and saved()["checkedIds"] == ["t-pay"]
        )
        return ok, (
            f"one click on \"{PAY}\": checked {clicked}; after a reload: checked "
            f"{checked_titles(rows)}, saved checkmarks: {ids}; one click on the to-do "
            f"that was saved as checked: checked {end}, saved checkmarks: "
            f"{saved()['checkedIds']}"
        )

    step("a made-up to-do can be checked, is still checked after a reload, and a to-do "
         "saved as checked can be unchecked", made_up_check_and_reload)

    def notes_for_the_owner():
        rows = kept.get("made_up", [])
        storm = with_title(rows, STORM)
        camp = with_title(rows, CAMP)
        book = with_title(rows, BOOK)
        # This line only writes down what was seen. It fails only when the
        # made-up to-dos could not be read at all, so there is nothing to
        # write down.
        return bool(rows), (
            f"as built, and for the owner to rule on. The Builder's question 5: an item "
            f"is a to-do when its saved \"action needed\" is yes, whatever its kind; the "
            f"made-up reminder with a date is "
            f"{'in' if book else 'not in'} the list. Question 6: the made-up \"only if\" "
            f"action item is {'in' if storm else 'not in'} the list"
            f"{', with the line ' + repr(storm[0]['only_if']) if storm else ''}. Question "
            f"8: the made-up action item that runs from May 5 to May 7 is listed "
            f"{len(camp)} time(s), as "
            f"{' / '.join(camp[0]['lines']) if camp else 'not found'}"
        )

    step("for the owner to read, not a check of the task: a reminder with a date, an "
         "\"only if\" action item, and an action item over several days in the to-do "
         "list", notes_for_the_owner)

    # ----- Nothing of a later task, and nothing sent anywhere -----

    def nothing_built_ahead():
        body = page.inner_text("body")
        paste = page.locator("textarea").count()
        passcode = page.locator('input[type="password"]').count()
        buttons = week_section().get_by_role("button").count()
        clear = body.count("Clear the app")
        outside = checkboxes_outside_todo(page)
        ok = paste == 0 and passcode == 0 and buttons == 2 and clear == 0 and outside == 0
        return ok, (
            f"paste boxes: {paste}; passcode boxes: {passcode}; buttons in the week "
            f"section: {buttons} (the two arrows); the words \"Clear the app\" on the "
            f"page: {clear}; checkboxes outside the to-do section: {outside}"
        )

    step("nothing is built ahead on screen: no paste box, no passcode box, no \"Clear "
         "the app\", and no checkbox outside the to-do list", nothing_built_ahead)

    def nothing_sent():
        sent = requests_seen[kept["requests_at_start"]:]
        api = [f"{method} {url}" for method, url in sent
               if urlsplit(url).path.startswith("/api")]
        not_get = [
            f"{method} {url}" for method, url in sent
            if method != "GET"
            and not (method == "WEBSOCKET" and urlsplit(url).path.startswith("/_next/"))
        ]
        other = [url for _, url in sent if is_other_address(url)]
        first_parts = sorted({urlsplit(url).path.split("/")[1] for _, url in sent
                              if urlsplit(url).path.startswith("/")})
        ok = not api and not not_get and not other
        return ok, (
            f"requests since the first Task 16 step, in all three tabs: {len(sent)}, all "
            f"of them page loads of this computer's own app (first part of each path: "
            f"{first_parts}); to an /api address: {api or 'none'}; not a plain GET: "
            f"{not_get or 'none'}; to another address: {other or 'none'}"
        )

    step("checking and unchecking a to-do, and changing the family, sends nothing to a "
         "server", nothing_sent)

    return results


# ---------------------------------------------------------------------
# Task 23: better words for eight messages.
# It clicks "Load sample newsletters", the checkboxes and the family
# section only. It types no passcode and sends no paste.
#   - Message 4 is read with an empty app.
#   - Message 22 is read after six made-up children are added in the
#     family section and a seventh is tried.
#   - Message 8 needs items that all have no date and no saved week. The
#     app's buttons cannot make that, so two made-up items are put into
#     the browser storage, the way the checks of Tasks 13 to 16 do.
#   - Messages 3, 5 and 14 show only when the browser refuses a save.
#     For those steps the save function of this one test page is made
#     to refuse every save (a stand-in for a full storage). A reload
#     takes the stand-in away again. No real storage is filled.
#   - Messages 11 and 12 are not read on screen: they are backup
#     messages and no click on the page makes them show.
# ---------------------------------------------------------------------

STORAGE_SENTENCE = "This can happen when the browser's storage is full or turned off."
MESSAGE_3 = ("The samples could not be saved on this device. You can still look at "
             "them now, but they may be gone when you reload the page. " + STORAGE_SENTENCE)
MESSAGE_4 = "No to-dos with a date yet. Things with no date are under Reminders."
MESSAGE_5 = ("The checkmark could not be saved on this device. Your last change may "
             "be lost when you reload the page. " + STORAGE_SENTENCE)
MESSAGE_8 = ("None of your items has a date, so there is no week to show. You can "
             "find them under Reminders.")
MESSAGE_11 = ("This child could not be added. Check the name, grade, school and "
              "color, then try again.")
MESSAGE_12 = ("This child could not be changed. Check the name, grade, school and "
              "color, then try again.")
MESSAGE_14 = ("Your change to the family could not be saved on this device. It may "
              "be lost when you reload the page. " + STORAGE_SENTENCE)
MESSAGE_22 = ("All six colors are in use, and each child needs their own. A color "
              "becomes free when the child who has it is removed.")
EIGHT_MESSAGES = {3: MESSAGE_3, 4: MESSAGE_4, 5: MESSAGE_5, 8: MESSAGE_8,
                  11: MESSAGE_11, 12: MESSAGE_12, 14: MESSAGE_14, 22: MESSAGE_22}
# Parts of the old words that are in no new message.
OLD_WORDS = ["Nothing to do.", "They will be gone", "It will be gone",
             "None of the items", "The family could not be saved",
             "Every color is already taken"]
NO_ITEMS_WORDS = "No items yet. Use the button above to load the samples."

# Makes every save of this page fail, the way a full storage does.
REFUSE_SAVES = """() => {
    Storage.prototype.setItem = function () {
        throw new DOMException("made-up for this check: the storage is full",
                               "QuotaExceededError");
    };
}"""


def message_words_checks(page, requests_seen):
    """The on-screen checks for Task 23. Returns a list of (name, passed, detail)."""
    results = []
    kept = {"requests_at_start": len(requests_seen)}

    def step(name, check):
        """Run one check. A crash in a check is a FAIL, not the end of the run."""
        try:
            passed, detail = check()
        except Exception as error:
            first_line = str(error).strip().splitlines()[0] if str(error).strip() else repr(error)
            passed, detail = False, f"could not finish: {first_line}"
        results.append((f"Task 23: {name}", bool(passed), detail))

    def one_line(text):
        return " ".join(text.split())

    def saved_text():
        return page.evaluate("key => window.localStorage.getItem(key)", STORAGE_KEY)

    def reload():
        page.reload(wait_until="load")
        wait_for_quiet_network(page)
        page.get_by_role("form", name="Add a child").wait_for()

    def empty_start():
        page.evaluate("() => window.localStorage.clear()")
        reload()

    def sample_section():
        return page.locator('section[aria-label="Sample newsletters"]')

    def week_section():
        return page.locator('section[aria-labelledby="week-heading"]')

    def todo_section():
        return page.locator('section[aria-labelledby="todo-heading"]')

    def family_section():
        return page.locator('section[aria-labelledby="family-heading"]')

    def add_form():
        return page.get_by_role("form", name="Add a child")

    def lines(section):
        return [one_line(part) for part in section.inner_text().splitlines() if part.strip()]

    def alerts(part=None):
        """The words of every alert that holds words, on the page or in one part."""
        found = (part or page).get_by_role("alert").all_inner_texts()
        return [one_line(text) for text in found if text.strip()]

    def children_rows():
        items = page.get_by_role("list", name="Children").get_by_role("listitem")
        return [
            " / ".join(part.strip() for part in text.splitlines() if part.strip())
            for text in items.all_inner_texts()
        ]

    def body():
        return one_line(page.inner_text("body"))

    def shown_of_eight():
        """The numbers of the eight messages whose words are on the page now."""
        text = body()
        return [number for number, words in EIGHT_MESSAGES.items() if words in text]

    def old_on_page():
        text = body()
        return [words for words in OLD_WORDS if words in text]

    def widths():
        return page.evaluate(
            """() => ({
                page: Math.max(
                    document.documentElement.scrollWidth,
                    document.body.scrollWidth
                ),
                screen: document.documentElement.clientWidth,
            })"""
        )

    def boxes():
        return todo_section().locator('input[type="checkbox"]')

    def load_samples():
        page.get_by_role("button", name=BUTTON_WORDS, exact=True).click()
        page.get_by_role("list", name="Days of the week").wait_for()

    # ----- Message 4: an empty app -----

    def message_4_empty_app():
        empty_start()
        todo = lines(todo_section())
        week = lines(week_section())
        said = alerts()
        fits = widths()
        ok = (
            todo == [TODO_HEADING, MESSAGE_4]
            and week == ["Week", NO_ITEMS_WORDS]
            and shown_of_eight() == [4]
            and not said and not old_on_page()
            and fits["page"] <= fits["screen"]
        )
        return ok, (
            f"with nothing saved, the to-do section reads: {todo}; the week section "
            f"reads: {week}; of the eight messages on the page: {shown_of_eight()}; "
            f"alerts with words: {said or 'none'}; old words on the page: "
            f"{old_on_page() or 'none'}; page {fits['page']}, screen {fits['screen']}"
        )

    step("message 4: an empty app says exactly the new words in the to-do section, "
         "and the week section still says its own unchanged line", message_4_empty_app)

    def none_with_samples_saved():
        load_samples()
        todo = lines(todo_section())
        said = alerts()
        ok = (
            shown_of_eight() == [] and not said and not old_on_page()
            and boxes().count() == 6
            and MESSAGE_4 not in todo
            and saved_text() is not None
        )
        return ok, (
            f"after \"Load sample newsletters\" with the save working: of the eight "
            f"messages on the page: {shown_of_eight() or 'none'}; alerts with words: "
            f"{said or 'none'}; to-dos with a checkbox: {boxes().count()}; the samples "
            f"are saved: {'yes' if saved_text() is not None else 'no'}; old words on "
            f"the page: {old_on_page() or 'none'}"
        )

    step("with the samples loaded and saved, none of the eight messages shows, as "
         "before", none_with_samples_saved)

    # ----- Message 22: six made-up children, then a seventh -----

    KIDS = ["Kid A", "Kid B", "Kid C", "Kid D", "Kid E", "Kid F"]

    def fill_add_form(name, color=None):
        form = add_form()
        form.get_by_label("Name").fill(name)
        form.get_by_label("Grade").select_option(label="2nd grade")
        form.get_by_label("School").fill("Hollow Oak School")
        if color is not None:
            form.get_by_label("Color").select_option(label=color)
        return form

    def color_in_form():
        return add_form().get_by_label("Color").locator("option:checked").inner_text().strip()

    def row_of(name):
        return page.get_by_role("list", name="Children").get_by_role("listitem") \
            .filter(has_text=name)

    def five_children_name_the_color():
        empty_start()
        colors = {}
        for name in KIDS[:5]:
            form = fill_add_form(name)
            colors[name] = color_in_form()
            form.get_by_role("button", name="Add child").click()
            row_of(name).wait_for()
        kept["colors"] = colors
        # A sixth child with the color Kid A has: one color is still free,
        # so the message names the color. It is not message 22.
        form = fill_add_form(KIDS[5], colors["Kid A"])
        form.get_by_role("button", name="Add child").click()
        said = alerts(add_form())
        wanted = f"Kid A already has {colors['Kid A']}. Choose a different color."
        ok = (
            len(children_rows()) == 5
            and len(set(colors.values())) == 5
            and said == [wanted]
            and 22 not in shown_of_eight()
        )
        return ok, (
            f"five made-up children added, with the colors {colors}; a sixth with "
            f"Kid A's color is refused with: {said}; message 22 on the page: "
            f"{'yes' if 22 in shown_of_eight() else 'no'}"
        )

    step("message 22 does not show while a color is free: with five children the "
         "taken color is named, as before", five_children_name_the_color)

    def message_22_seventh_child():
        colors = kept["colors"]
        free = [c for c in SIX_COLORS if c not in colors.values()]
        form = fill_add_form(KIDS[5], free[0])
        form.get_by_role("button", name="Add child").click()
        row_of(KIDS[5]).wait_for()
        colors[KIDS[5]] = free[0]
        tried = {}
        for color in SIX_COLORS:
            form = fill_add_form("Wren", color)
            form.get_by_role("button", name="Add child").click()
            tried[color] = alerts(add_form())
        rows = children_rows()
        children = json.loads(saved_text())["children"]
        fits = widths()
        ok = (
            len(free) == 1
            and sorted(colors.values()) == sorted(SIX_COLORS)
            and all(said == [MESSAGE_22] for said in tried.values())
            and len(rows) == 6 and len(children) == 6
            and not any("Wren" in text for text in rows)
            and not old_on_page()
            and fits["page"] <= fits["screen"]
        )
        different = {color: said for color, said in tried.items() if said != [MESSAGE_22]}
        return ok, (
            f"six made-up children hold {sorted(colors.values())}; a seventh, Wren, "
            f"tried with each of the six colors: the add form said exactly "
            f"\"{MESSAGE_22}\" {sum(1 for s in tried.values() if s == [MESSAGE_22])} "
            f"times out of 6; other answers: {different or 'none'}; children on "
            f"screen: {len(rows)}; saved: {len(children)}; old words on the page: "
            f"{old_on_page() or 'none'}; page {fits['page']}, screen {fits['screen']}"
        )

    step("message 22: with six children holding the six colors, a seventh gets "
         "exactly the new words under the add form, and is not added",
         message_22_seventh_child)

    def message_22_color_becomes_free():
        colors = kept["colors"]
        gone = "Kid C"
        page.get_by_role("button", name=f"Remove {gone}", exact=True).click()
        row_of(gone).get_by_role("group", name=f"Remove {gone}?") \
            .get_by_role("button", name="Yes, remove").click()
        row_of(gone).wait_for(state="detached")
        form = fill_add_form("Wren", colors[gone])
        form.get_by_role("button", name="Add child").click()
        row_of("Wren").wait_for()
        rows = children_rows()
        wren = [text for text in rows if "Wren" in text]
        said = alerts(add_form())
        ok = (
            len(rows) == 6
            and len(wren) == 1 and f"Color: {colors[gone]}" in wren[0]
            and not said and 22 not in shown_of_eight()
        )
        return ok, (
            f"after {gone}, who had {colors[gone]}, was removed with \"Remove\" and "
            f"\"Yes, remove\", Wren was added with {colors[gone]}: {wren}; children on "
            f"screen: {len(rows)}; alerts in the add form: {said or 'none'}"
        )

    step("message 22, last sentence: after the child who has a color is removed, "
         "that color is free and the new child is added", message_22_color_becomes_free)

    # ----- Message 8: made-up items that all have no date, and no saved week -----

    UNDATED_ONE, UNDATED_TWO, DATED = ("Made-up thing to bring", "Made-up note to keep",
                                       "Made-up day out")

    def made_up(item_id, title, date, action):
        return {
            "id": item_id, "title": title, "date": date, "endDate": None,
            "startTime": None, "endTime": None, "kind": "reminder",
            "actionNeeded": action, "source": "Hollow Oak School", "forWhom": "all",
            "onlyIf": False, "onlyIfCondition": None,
            "originalSentence": f"{title} is made up, written for this check only.",
            "childNames": [], "notApplicable": False, "conflictsWith": [],
        }

    def put_made_up(items):
        data = {
            "children": [{"name": "Wren", "grade": "2", "school": "Hollow Oak School",
                          "color": "#15803D"}],
            "districtSources": [],
            "items": items,
            "checkedIds": [],
        }
        page.evaluate("() => window.localStorage.clear()")
        page.evaluate("([key, text]) => window.localStorage.setItem(key, text)",
                      [STORAGE_KEY, json.dumps(data)])
        reload()

    def message_8_no_dated_item():
        put_made_up([made_up("m-1", UNDATED_ONE, None, True),
                     made_up("m-2", UNDATED_TWO, None, False)])
        week = lines(week_section())
        todo = lines(todo_section())
        reminders = [i["title"] for i in items_in_list(page, REMINDERS_WORD)]
        buttons = week_section().get_by_role("button").count()
        fits = widths()
        ok = (
            week == ["Week", MESSAGE_8]
            and todo == [TODO_HEADING, MESSAGE_4]
            and reminders == [UNDATED_ONE, UNDATED_TWO]
            and buttons == 0
            and not alerts() and not old_on_page()
            and fits["page"] <= fits["screen"]
        )
        return ok, (
            f"with two made-up items that have no date and no saved week, the week "
            f"section reads: {week}; the to-do section reads: {todo}; in Reminders: "
            f"{reminders}; buttons in the week section: {buttons}; old words on the "
            f"page: {old_on_page() or 'none'}; page {fits['page']}, screen "
            f"{fits['screen']}"
        )

    step("message 8: with items that all have no date, the week section says "
         "exactly the new words, and the items are under Reminders as it says",
         message_8_no_dated_item)

    def message_8_gone_with_a_dated_item():
        put_made_up([made_up("m-1", UNDATED_ONE, None, True),
                     made_up("m-3", DATED, "2031-05-08", False)])
        page.get_by_role("list", name="Days of the week").wait_for()
        week = lines(week_section())
        ok = 8 not in shown_of_eight() and week[1] == "Monday, May 5 to Sunday, May 11, 2031"
        return ok, (
            f"with one made-up item dated May 8, 2031 beside an undated one, the week "
            f"section starts: {week[:2]}; message 8 on the page: "
            f"{'yes' if 8 in shown_of_eight() else 'no'}"
        )

    step("message 8 does not show when one item has a date: the week shows, as "
         "before", message_8_gone_with_a_dated_item)

    # ----- Messages 3, 5 and 14: the browser refuses every save -----

    def message_3_samples_not_saved():
        empty_start()
        page.evaluate(REFUSE_SAVES)
        load_samples()
        said = alerts(sample_section())
        everywhere = alerts()
        fits = widths()
        ok = (
            said == [MESSAGE_3] and everywhere == [MESSAGE_3]
            and boxes().count() == 6
            and len(children_rows()) == 2
            and saved_text() is None
            and fits["page"] <= fits["screen"]
        )
        return ok, (
            f"with every save refused, after \"Load sample newsletters\" the alert "
            f"under the button reads: {said}; all alerts with words on the page: "
            f"{len(everywhere)}; the samples are still on screen: {boxes().count()} "
            f"to-dos, {len(children_rows())} children; saved on the device: "
            f"{'nothing' if saved_text() is None else 'something'}; page "
            f"{fits['page']}, screen {fits['screen']}"
        )

    step("message 3: when the samples cannot be saved, the alert under the button "
         "says exactly the new words, and the samples can still be looked at",
         message_3_samples_not_saved)

    def message_5_checkmark_not_saved():
        first = boxes().first
        first.click()
        after_check = alerts(todo_section())
        checked = first.is_checked()
        first.click()
        after_uncheck = alerts(todo_section())
        unchecked = not first.is_checked()
        ok = (
            after_check == [MESSAGE_5] and after_uncheck == [MESSAGE_5]
            and checked and unchecked
            and saved_text() is None
        )
        return ok, (
            f"with every save refused, after checking the first to-do the alert in "
            f"the to-do section reads: {after_check}; the box was checked on screen: "
            f"{'yes' if checked else 'no'}; after unchecking it again the alert reads "
            f"the same: {'yes' if after_uncheck == after_check else 'no, ' + str(after_uncheck)}"
        )

    step("message 5: when a checkmark cannot be saved, the alert in the to-do "
         "section says exactly the new words, for a check and for an uncheck",
         message_5_checkmark_not_saved)

    def message_14_family_not_saved():
        page.get_by_role("button", name="Remove Lily", exact=True).click()
        row_of("Lily").get_by_role("group", name="Remove Lily?") \
            .get_by_role("button", name="Yes, remove").click()
        row_of("Lily").wait_for(state="detached")
        after_remove = alerts(family_section())
        form = fill_add_form("Wren")
        form.get_by_role("button", name="Add child").click()
        row_of("Wren").wait_for()
        after_add = alerts(family_section())
        everywhere = alerts()
        text = body().lower()
        fits = widths()
        ok = (
            after_remove == [MESSAGE_14] and after_add == [MESSAGE_14]
            and everywhere == [MESSAGE_3, MESSAGE_5, MESSAGE_14]
            and "private window" not in text
            and not old_on_page()
            and saved_text() is None
            and fits["page"] <= fits["screen"]
        )
        return ok, (
            f"with every save refused, after one sample child was removed the alert "
            f"in the family section reads: {after_remove}; after a made-up child was "
            f"added it reads the same: {'yes' if after_add == after_remove else 'no, ' + str(after_add)}; "
            f"all alerts with words on the page are messages 3, 5 and 14, in that "
            f"order: {'yes' if everywhere == [MESSAGE_3, MESSAGE_5, MESSAGE_14] else 'no, ' + str(everywhere)}; "
            f"the words \"private window\" on the page: "
            f"{'yes' if 'private window' in text else 'no'}; old words on the page: "
            f"{old_on_page() or 'none'}; with all three showing: page {fits['page']}, "
            f"screen {fits['screen']}"
        )

    step("message 14: when a family change cannot be saved, the alert in the "
         "family section says exactly the new words, for a removal and for an add; "
         "no message says \"private window\"", message_14_family_not_saved)

    def gone_after_reload():
        reload()  # The stand-in that refused the saves is gone with the old page.
        todo = lines(todo_section())
        week = lines(week_section())
        said = alerts()
        ok = (
            not said
            and todo == [TODO_HEADING, MESSAGE_4]
            and week == ["Week", NO_ITEMS_WORDS]
            and page.get_by_role("list", name="Children").count() == 0
            and saved_text() is None
        )
        return ok, (
            f"after a reload: alerts with words: {said or 'none'}; the to-do section "
            f"reads: {todo}; the week section reads: {week}; children listed: "
            f"{page.get_by_role('list', name='Children').count()}; saved on the "
            f"device: {'nothing' if saved_text() is None else 'something'}"
        )

    step("after a reload the unsaved samples, checkmark and family change are gone, "
         "as messages 3, 5 and 14 warn, and the three alerts are gone too",
         gone_after_reload)

    def none_when_saves_work():
        load_samples()
        first = boxes().first
        first.click()
        page.get_by_role("button", name="Remove Lily", exact=True).click()
        row_of("Lily").get_by_role("group", name="Remove Lily?") \
            .get_by_role("button", name="Yes, remove").click()
        row_of("Lily").wait_for(state="detached")
        said = alerts()
        now = json.loads(saved_text())
        ok = (
            not said and shown_of_eight() == []
            and len(now["checkedIds"]) == 1
            and [child["name"] for child in now["children"]] == ["Ava"]
        )
        return ok, (
            f"with the saves working again: after loading the samples, checking one "
            f"to-do and removing one sample child: alerts with words: {said or 'none'}; "
            f"of the eight messages on the page: {shown_of_eight() or 'none'}; saved "
            f"checkmarks: {len(now['checkedIds'])}; saved children: "
            f"{[child['name'] for child in now['children']]}"
        )

    step("messages 3, 5 and 14 do not show when the saves work, as before",
         none_when_saves_work)

    def nothing_sent():
        sent = requests_seen[kept["requests_at_start"]:]
        api = [f"{method} {url}" for method, url in sent
               if urlsplit(url).path.startswith("/api")]
        not_get = [
            f"{method} {url}" for method, url in sent
            if method != "GET"
            and not (method == "WEBSOCKET" and urlsplit(url).path.startswith("/_next/"))
        ]
        other = [url for _, url in sent if is_other_address(url)]
        ok = not api and not not_get and not other
        return ok, (
            f"requests since the first Task 23 step: {len(sent)}; to an /api address: "
            f"{api or 'none'}; not a plain GET: {not_get or 'none'}; to another "
            f"address: {other or 'none'}"
        )

    step("reading the messages sends nothing to a server", nothing_sent)

    # Leave the browser storage empty, the way this block found it.
    try:
        page.evaluate("() => window.localStorage.clear()")
    except Exception:
        pass

    return results


# ---------------------------------------------------------------------
# Task 27: the three buttons for the saved copy. Signed out only.
# This check never signs up and never signs in, so it never sees or
# clicks the three buttons. It shows two things:
#   - signed out, the heading "Your saved copy", the three buttons and
#     the note are not on the page;
#   - nothing leaves early: while the page is opened, the samples are
#     loaded, the family is changed, a box is checked and the week is
#     changed, no request goes to the saved-copy route.
# It writes down every request of every tab of this browser, Clerk's
# included, and looks at the address of each one.
# Its last line shows that the list would hold such a request: the
# check itself asks for the route's address once, and the browser is
# told to answer that one request itself, so it never reaches the
# app's server and no database is used.
# ---------------------------------------------------------------------

SAVED_COPY_HEADING = "Your saved copy"
SAVED_COPY_BUTTONS = ["Save to my account", "Load my saved copy", "Delete my saved copy"]
SAVED_COPY_NOTE = "Use made-up names only. Do not save a real child or school."
SAVED_COPY_ROUTE = "/api/saved-copy"
SAVED_COPY_STEPS = ["opening the page", "loading the samples", "changing the family",
                    "checking a box", "changing the week"]


def saved_copy_checks(context, page):
    """The on-screen checks for Task 27. Returns a list of (name, passed, detail)."""
    results = []
    seen = []                  # Every request: (step, method, address).
    now = {"step": "before"}

    def step(name, check):
        """Run one check. A crash in a check is a FAIL, not the end of the run."""
        try:
            passed, detail = check()
        except Exception as error:
            first_line = str(error).strip().splitlines()[0] if str(error).strip() else repr(error)
            passed, detail = False, f"could not finish: {first_line}"
        results.append((f"Task 27: {name}", bool(passed), detail))

    def on_request(request):
        seen.append((now["step"], request.method, request.url))

    def on_socket(ws):
        seen.append((now["step"], "WEBSOCKET", ws.url))

    def is_to_route(url):
        return "saved-copy" in url

    def in_step(name):
        return [entry for entry in seen if entry[0] == name]

    def counted(name):
        entries = in_step(name)
        clerk = len([e for e in entries if is_clerk_address(e[2])])
        here = len([e for e in entries if not is_other_address(e[2])])
        route = len([e for e in entries if is_to_route(e[2])])
        return f"{name}: {len(entries)} requests ({here} to this computer, {clerk} to Clerk), " \
               f"{route} to the saved-copy route"

    def quiet():
        try:
            wait_for_quiet_network(page)
        except Exception:
            pass
        page.wait_for_timeout(1000)

    def saved():
        text = page.evaluate("key => window.localStorage.getItem(key)", STORAGE_KEY)
        return json.loads(text) if text else None

    def saved_week():
        return page.evaluate("key => window.localStorage.getItem(key)", WEEK_KEY)

    def week_section():
        return page.locator('section[aria-labelledby="week-heading"]')

    # Changed in Task 28, try 3. Before, the whole page was searched for
    # the heading, the three button names and the note of the saved copy.
    # The owner's privacy text of Task 28 now names the heading and the
    # three buttons in its second paragraph, for every visitor. So the
    # two privacy paragraphs are taken out before the search, each one
    # only when it is exactly the approved words of Task 28 in
    # work/tasks.md, and only once. A paragraph with other words stays in
    # and is searched. Everything else on the page is searched as before.
    def approved_privacy_paragraphs():
        tasks = (PROJECT / "work" / "tasks.md").read_text(encoding="utf-8")
        task = tasks[tasks.index("### Task 28:"):]
        task = task[:task.index("\n### ", 1)]
        return [
            re.search(rf'^  - {which} paragraph: "(.*)"$', task, re.MULTILINE).group(1)
            for which in ("First", "Second")
        ]

    def without_privacy_words(text, in_markup=False):
        for words in approved_privacy_paragraphs():
            text = text.replace(words, " ", 1)
            if in_markup:
                # The page's markup holds each paragraph a second time:
                # Next.js sends the page's words to the browser as data
                # inside a script, with every quotation mark written
                # with backslashes. That copy is taken out too, only
                # when it is the whole approved paragraph, and only once.
                as_data = json.dumps(json.dumps(words, ensure_ascii=False)[1:-1],
                                     ensure_ascii=False)[1:-1]
                if as_data != words:
                    text = text.replace(as_data, " ", 1)
                else:
                    text = text.replace(words, " ", 1)
        return text

    def on_page_now():
        """What of the saved copy is on the page, seen or not."""
        body = without_privacy_words(" ".join(page.inner_text("body").split()))
        markup = without_privacy_words(" ".join(page.locator("body").inner_html().split()),
                                       in_markup=True)
        every = [SAVED_COPY_HEADING] + SAVED_COPY_BUTTONS + [SAVED_COPY_NOTE]
        return {
            "headings": page.get_by_role("heading", name=SAVED_COPY_HEADING, exact=True).count(),
            "buttons": {
                name: page.get_by_role("button", name=name, exact=True).count()
                for name in SAVED_COPY_BUTTONS
            },
            "sections": page.locator('section[aria-labelledby="saved-copy-heading"]').count(),
            "words_seen": [words for words in every if words in body],
            "words_in_markup": [words for words in every if words in markup],
        }

    def nothing_of_it(found):
        return (
            found["headings"] == 0 and found["sections"] == 0
            and all(count == 0 for count in found["buttons"].values())
            and not found["words_seen"] and not found["words_in_markup"]
        )

    def told(found):
        return (
            f"headings that read \"{SAVED_COPY_HEADING}\": {found['headings']}; buttons: "
            f"{found['buttons']}; saved-copy sections: {found['sections']}; of its words "
            f"seen on the page: {found['words_seen'] or 'none'}; of its words anywhere in "
            f"the page's markup: {found['words_in_markup'] or 'none'}"
        )

    context.on("request", on_request)
    page.on("websocket", on_socket)
    try:
        # ----- Opening the page, signed out -----

        def signed_out_nothing_shown():
            page.set_viewport_size({"width": PHONE_WIDTH, "height": PHONE_HEIGHT})
            page.evaluate("() => window.localStorage.clear()")
            now["step"] = "opening the page"
            page.reload(wait_until="load")
            page.get_by_role("form", name="Add a child").wait_for()
            # The "Sign up" button is drawn by the sign-in service once it
            # has decided that nobody is signed in.
            page.get_by_role("button", name=SIGN_UP_WORDS, exact=True).wait_for(timeout=20000)
            quiet()
            sessions = sorted(c["name"] for c in context.cookies()
                              if c["name"].startswith("__session"))
            sign_in = page.get_by_role("button", name=SIGN_IN_WORDS, exact=True).count()
            sign_up = page.get_by_role("button", name=SIGN_UP_WORDS, exact=True).count()
            privacy = page.get_by_role("heading", name="Signing in and your privacy",
                                       exact=True).count()
            found = on_page_now()
            ok = sign_in == 1 and sign_up == 1 and not sessions and privacy == 1 \
                and nothing_of_it(found)
            return ok, (
                f"the sign-in service has answered and nobody is signed in (buttons \"Sign in\": "
                f"{sign_in}, \"Sign up\": {sign_up}; session cookies: {sessions or 'none'}); "
                f"the rest of the page is there (heading \"Signing in and your privacy\": "
                f"{privacy}); {told(found)}"
            )

        step("signed out, the page shows no heading \"Your saved copy\", none of the three "
             "buttons and not the note (Done means 1)", signed_out_nothing_shown)

        # ----- The four things a visitor does -----

        def the_four_actions():
            now["step"] = "loading the samples"
            page.get_by_role("button", name=BUTTON_WORDS, exact=True).click()
            page.get_by_role("list", name="Days of the week").wait_for()
            quiet()
            after_samples = saved()

            now["step"] = "changing the family"
            page.get_by_role("button", name="Change Ava", exact=True).click()
            form = page.get_by_role("form", name="Change Ava")
            form.get_by_label("Grade").select_option(label="8th grade")
            form.get_by_role("button", name="Save changes").click()
            page.get_by_role("list", name="Children").get_by_role("listitem") \
                .filter(has_text="Ava").get_by_text("8th grade").wait_for()
            quiet()
            after_family = saved()

            now["step"] = "checking a box"
            box = page.locator('section[aria-labelledby="todo-heading"]') \
                .get_by_role("checkbox", name=PERMISSION_SLIP)
            box.check()
            quiet()
            after_box = saved()

            now["step"] = "changing the week"
            page.get_by_role("button", name=NEXT_WORDS, exact=True).click()
            week_section().locator("p").first.filter(has_text=NEXT_WEEK_LINE).wait_for()
            quiet()
            week_after_next = saved_week()
            page.get_by_role("button", name=PREVIOUS_WORDS, exact=True).click()
            week_section().locator("p").first.filter(has_text=WEEK_LINE).wait_for()
            quiet()
            week_after_previous = saved_week()
            now["step"] = "after the four actions"

            done = (
                after_samples is not None and len(after_samples["items"]) == 27
                and [c["grade"] for c in after_samples["children"]] == ["3", "7"]
                and [c["grade"] for c in after_family["children"]] == ["3", "8"]
                and after_family["checkedIds"] == [] and len(after_box["checkedIds"]) == 1
                and week_after_next == "2027-01-18" and week_after_previous == "2027-01-11"
            )
            to_route = [entry for entry in seen if is_to_route(entry[2])]
            # The list is not blind: opening the page alone makes requests.
            ok = done and not to_route and len(in_step("opening the page")) > 0
            return ok, (
                f"each action really happened (items saved after the samples: "
                f"{len(after_samples['items']) if after_samples else 'none'}; Ava's saved grade "
                f"after the change: {after_family['children'][1]['grade']}; checkmarks saved "
                f"after the click: {len(after_box['checkedIds'])}; saved week after \"Next "
                f"week\": {week_after_next}, after \"Previous week\": {week_after_previous}); "
                f"requests written down, Clerk's included: "
                + "; ".join(counted(name) for name in SAVED_COPY_STEPS)
                + f"; requests to the saved-copy route in all of it: {len(to_route)}"
                + (f" ({[(e[0], e[1]) for e in to_route]})" if to_route else "")
            )

        step("nothing leaves early: opening the page, loading the samples, changing the "
             "family, checking a box and changing the week send no request to the "
             "saved-copy route (Done means 3, extra job 3)", the_four_actions)

        def still_nothing_shown():
            found = on_page_now()
            return nothing_of_it(found), "after the four actions, still signed out: " + told(found)

        step("signed out, with the samples on screen, the page still shows nothing of the "
             "saved copy", still_nothing_shown)

        # ----- The list would hold a request to the route -----

        def the_list_sees_the_route():
            now["step"] = "the check's own request"
            answered_by_browser = []

            def answer_here(route):
                answered_by_browser.append(route.request.method)
                route.fulfill(status=200, content_type="application/json",
                              body='{"made-up": true}')

            page.route("**" + SAVED_COPY_ROUTE, answer_here)
            try:
                status = page.evaluate(
                    "address => fetch(address, {method: 'GET'}).then(r => r.status)",
                    SAVED_COPY_ROUTE,
                )
            finally:
                page.unroute("**" + SAVED_COPY_ROUTE, answer_here)
            mine = [entry for entry in in_step("the check's own request") if is_to_route(entry[2])]
            earlier = [entry for entry in seen
                       if is_to_route(entry[2]) and entry[0] != "the check's own request"]
            ok = len(mine) == 1 and mine[0][1] == "GET" and not earlier \
                and answered_by_browser == ["GET"] and status == 200
            return ok, (
                f"one made-up GET for {SAVED_COPY_ROUTE}, sent by this check and answered by "
                f"the browser itself, not by the app (answered here: {answered_by_browser}, "
                f"status {status}); the list wrote it down {len(mine)} time(s); requests to "
                f"the route written down before it: {len(earlier)}"
            )

        step("the list of requests does see a request to the saved-copy route when one is "
             "made: the check's own made-up request is written down", the_list_sees_the_route)
    finally:
        context.remove_listener("request", on_request)
        page.remove_listener("websocket", on_socket)
    return results


# ---------------------------------------------------------------------
# Sign-in branch check (December 29, 2026). Not a task and not a try:
# the owner ordered it for the branch clerk-sign-in, where optional
# sign-in with Clerk was added.
# It never signs up and never signs in. It types nothing into Clerk's
# window: it clicks "Sign up", reads what opened, and closes it. It
# opens no address itself other than this computer; what the page and
# Clerk's window load by themselves is written down, with names only.
# ---------------------------------------------------------------------

WIDE_WIDTH = 1280
SIGN_IN_WORDS = "Sign in"
SIGN_UP_WORDS = "Sign up"
# Names the earlier blocks of this file give to made-up children.
MADE_UP_NAMES = ["Juno", "Milo", "Zed", "Wren", "Lily", "Ava"]


def resolve_sent(sent_away):
    """Turn every request that left this computer into a record of names."""
    records = []
    for entry in sent_away:
        if "socket" in entry:
            records.append(sent_record(entry["stage"], "WEBSOCKET", entry["socket"], "websocket"))
            continue
        request = entry["request"]
        try:
            headers = request.all_headers()  # What the browser really sent, cookies too.
        except Exception:
            headers = dict(request.headers)
        try:
            body = request.post_data
        except Exception:
            body = "[a body that could not be read as text]"
        records.append(sent_record(entry["stage"], request.method, request.url,
                                   request.resource_type, headers, body))
    return records


def sent_table(records):
    """The lines of the table of what left this computer. Names only."""
    groups = {}
    for record in records:
        key = (record["stage"], record["host"], record["method"], record["path"], record["kind"])
        group = groups.setdefault(key, {"count": 0, "query": set(), "headers": set(),
                                        "cookies": set(), "body": set()})
        group["count"] += 1
        for part in ("query", "headers", "cookies", "body"):
            group[part].update(record[part])
    lines = ["What left this computer in this run (names only; a value that could be "
             "a key, a token or an account name is never printed):"]
    if not groups:
        lines.append("  nothing")
    for key in sorted(groups):
        stage_name, host, method, path, kind = key
        group = groups[key]
        lines.append(f"  [{stage_name}] {method} {host}{path} ({kind}) x {group['count']}")
        for part, words in (("query", "fields in the address"), ("headers", "headers"),
                            ("cookies", "cookies"), ("body", "fields in the body")):
            if group[part]:
                lines.append(f"      {words}: {', '.join(sorted(group[part]))}")
    return lines


def sign_in_checks(context, page, sent_away, stage, first_cookies=None, responses_seen=None):
    """The on-screen checks for the sign-in branch.

    Returns (results, records): the list of (name, passed, detail), and
    one record for every request of the whole run that left this computer.
    """
    results = []
    kept = {}

    def step(name, check):
        """Run one check. A crash in a check is a FAIL, not the end of the run."""
        try:
            passed, detail = check()
        except Exception as error:
            first_line = str(error).strip().splitlines()[0] if str(error).strip() else repr(error)
            passed, detail = False, f"could not finish: {first_line}"
        results.append((f"Sign-in check: {name}", bool(passed), detail))

    def quiet():
        """Wait until the page has stopped sending, then a little longer."""
        try:
            wait_for_quiet_network(page)
        except Exception:
            pass
        page.wait_for_timeout(1500)

    def saved():
        text = page.evaluate("key => window.localStorage.getItem(key)", STORAGE_KEY)
        return json.loads(text) if text else None

    def sign_in_button():
        return page.get_by_role("button", name=SIGN_IN_WORDS, exact=True)

    def sign_up_button():
        return page.get_by_role("button", name=SIGN_UP_WORDS, exact=True)

    def clerk_window():
        return page.locator('[class*="cl-modalContent"], [class*="cl-signUp-root"]').first

    def session_cookies():
        return sorted(c["name"] for c in context.cookies() if c["name"].startswith("__session"))

    def left_in(stage_name):
        """How many requests left this computer in one step, by host."""
        counts = {}
        for entry in sent_away:
            if entry["stage"] != stage_name:
                continue
            url = entry.get("socket") or entry["request"].url
            host = masked_host(urlsplit(url).hostname)
            counts[host] = counts.get(host, 0) + 1
        return counts or "none"

    def widths():
        return page.evaluate(
            """() => ({
                page: Math.max(
                    document.documentElement.scrollWidth,
                    document.body.scrollWidth
                ),
                screen: document.documentElement.clientWidth,
            })"""
        )

    # ----- A load with nothing saved, signed out -----

    def empty_start():
        page.set_viewport_size({"width": PHONE_WIDTH, "height": PHONE_HEIGHT})
        page.evaluate("() => window.localStorage.clear()")
        stage["name"] = "1. a load with nothing saved, signed out"
        page.reload(wait_until="load")
        page.get_by_role("form", name="Add a child").wait_for()
        sign_up_button().wait_for(timeout=20000)
        quiet()
        sessions = session_cookies()
        ok = sign_in_button().count() == 1 and sign_up_button().count() == 1 and not sessions
        return ok, (
            f'buttons named "Sign in": {sign_in_button().count()}; named "Sign up": '
            f"{sign_up_button().count()}; session cookies in the browser: {sessions or 'none'}; "
            f"requests that left this computer during this load: "
            f"{left_in(stage['name'])}"
        )

    step("the page loads signed out, with nothing saved, and shows both account buttons",
         empty_start)

    # ----- Task 28: the two paragraphs of the privacy text, on screen -----
    #
    # Changed in Task 28, try 2. Before, this was the Task 24 line "the
    # paragraph under "Signing in and your privacy" shows exactly the
    # approved words (Done means 1)". It read the approved words from
    # Task 24 in work/tasks.md, wanted exactly one paragraph under the
    # heading, compared that one paragraph with them, and looked for the
    # four old pieces of Task 24 on the page. The owner replaced those
    # words with the two paragraphs of Task 28. The line is as strict as
    # before: it now reads the two approved paragraphs from Task 28,
    # wants exactly two paragraphs under the heading, compares each one
    # character for character, and looks for the old pieces of Task 24
    # and of Task 28 on the page. Signed out, as every line of this check.

    def privacy_words_on_screen():
        # The approved words are read from Task 28 in work/tasks.md, not
        # typed again here. Each paragraph is one line of the task. The
        # words hold quotation marks of their own, so a line is read from
        # its first quotation mark to its last.
        tasks = (PROJECT / "work" / "tasks.md").read_text(encoding="utf-8")
        task = tasks[tasks.index("### Task 28:"):]
        task = task[:task.index("\n### ", 1)]
        approved = [
            re.search(rf'^  - {which} paragraph: "(.*)"$', task, re.MULTILINE).group(1)
            for which in ("First", "Second")
        ]
        section = page.locator('section[aria-labelledby="privacy-heading"]')
        heading = section.locator("h2").inner_text().strip()
        paragraphs = section.locator("p")
        count = paragraphs.count()
        shown = [" ".join(paragraphs.nth(i).inner_text().split()) for i in range(count)]
        visible = [paragraphs.nth(i).is_visible() for i in range(count)]
        looks = [paragraphs.nth(i).get_attribute("class") for i in range(count)]
        body = " ".join(page.inner_text("body").split())
        old = [words for words in (
            # Task 24: the pieces the owner replaced then.
            "the service that runs the sign-in",
            "Clerk also gets some details",
            "Clerk sets cookies in your browser.",
            "One of them marks this browser",
            # Task 28: the sentences the owner replaced now. The old
            # sentence about the device began with a capital letter; in
            # the approved words it follows "If you do not sign in, ".
            "for now it changes nothing in the app",
            "Nothing is sent until you click",
            # Added in Task 28, try 3: the try 2 sentence the owner replaced.
            "are not sent anywhere until you click",
            "never go to Clerk",
            "Every part of the app works without an account",
            "Your children, your items and your checkmarks stay on this device.",
        ) if words in body]

        def compared(i):
            if i >= count:
                return f"paragraph {i + 1}: not on the page"
            a, b = shown[i], approved[i]
            first_difference = next(
                (n for n, (x, y) in enumerate(zip(a, b)) if x != y),
                None if len(a) == len(b) else min(len(a), len(b)),
            )
            return (
                f"paragraph {i + 1} equals the approved words: {a == b} ({len(a)} characters "
                f"on screen, {len(b)} approved; first difference at: {first_difference}); it "
                f"starts \"{a[:58]}\" and ends \"{a[-60:]}\""
            )

        size = widths()
        ok = (heading == "Signing in and your privacy" and count == 2
              and shown == approved and all(visible) and len(set(looks)) == 1
              and not old and size["page"] <= size["screen"])
        return ok, (
            f"heading: \"{heading}\"; paragraphs under it: {count}; {compared(0)}; "
            f"{compared(1)}; both can be seen: {all(visible) if visible else False}; both "
            f"have the same look: {len(set(looks)) == 1} ({sorted(set(str(x) for x in looks))}); "
            f"old sentences on the page: {old or 'none'}; page is "
            f"{size['page']} pixels wide, screen is {size['screen']}"
        )

    results_before = len(results)
    step("signed out, the two paragraphs under \"Signing in and your privacy\" show exactly "
         "the approved words of Task 28 in work/tasks.md, character for character "
         "(Done means 1)", privacy_words_on_screen)
    # This one line belongs to Task 28, not to the sign-in branch check.
    name, passed, detail = results[results_before]
    results[results_before] = (name.replace("Sign-in check: ", "Task 28: ", 1), passed, detail)

    def buttons_at(width):
        page.set_viewport_size({"width": width, "height": PHONE_HEIGHT})
        page.evaluate("() => window.scrollTo(0, 0)")
        page.wait_for_timeout(300)
        seen = {}
        ok = True
        for words, button in ((SIGN_IN_WORDS, sign_in_button()), (SIGN_UP_WORDS, sign_up_button())):
            count = button.count()
            visible = count == 1 and button.is_visible()
            box = button.bounding_box() if visible else None
            in_header = page.locator("header").get_by_role("button", name=words, exact=True).count()
            fits = bool(box) and box["x"] >= 0 and box["x"] + box["width"] <= width \
                and box["y"] >= 0 and box["y"] + box["height"] <= PHONE_HEIGHT
            tall = bool(box) and box["height"] >= 44
            ok = ok and count == 1 and visible and in_header == 1 and fits and tall
            seen[words] = (
                f"{count} on the page, {in_header} in the header, "
                + (f"visible, left edge {round(box['x'])}, right edge "
                   f"{round(box['x'] + box['width'])}, top {round(box['y'])}, "
                   f"{round(box['height'])} tall" if box else "not visible")
            )
        size = widths()
        ok = ok and size["page"] <= size["screen"]
        return ok, (
            f"at {width} pixels wide: \"Sign in\": {seen[SIGN_IN_WORDS]}; \"Sign up\": "
            f"{seen[SIGN_UP_WORDS]}; page is {size['page']} pixels wide, screen is "
            f"{size['screen']}"
        )

    step(f'"Sign in" and "Sign up" both show at phone width ({PHONE_WIDTH} pixels), inside '
         "the screen, each at least 44 pixels tall", lambda: buttons_at(PHONE_WIDTH))
    step(f'"Sign in" and "Sign up" both show at a wide width ({WIDE_WIDTH} pixels), inside '
         "the screen, each at least 44 pixels tall", lambda: buttons_at(WIDE_WIDTH))

    # ----- The app, used signed out, while the requests are written down -----

    def load_samples():
        page.set_viewport_size({"width": PHONE_WIDTH, "height": PHONE_HEIGHT})
        stage["name"] = '2. after "Load sample newsletters"'
        page.get_by_role("button", name=BUTTON_WORDS, exact=True).click()
        page.get_by_role("list", name="Days of the week").wait_for()
        quiet()
        data = saved()
        ok = data is not None and len(data["items"]) > 0 and len(data["children"]) == 2
        return ok, (
            f"saved after the click: {len(data['items']) if data else 0} items, children "
            f"{[c['name'] for c in data['children']] if data else []}; requests that left "
            f"this computer in this step: {left_in(stage['name'])}"
        )

    step('signed out, "Load sample newsletters" works', load_samples)

    def check_a_todo():
        stage["name"] = "3. after checking a to-do"
        box = page.locator('section[aria-labelledby="todo-heading"] input[type="checkbox"]').first
        box.check()
        quiet()
        data = saved()
        ok = box.is_checked() and len(data["checkedIds"]) == 1
        return ok, (
            f"the first to-do is checked on screen: {box.is_checked()}; saved checkmarks: "
            f"{len(data['checkedIds'])}; requests that left this computer in this step: "
            f"{left_in(stage['name'])}"
        )

    step("signed out, checking a to-do works and is saved", check_a_todo)

    def change_the_family():
        stage["name"] = "4. after changing the family"
        page.get_by_role("button", name="Change Ava", exact=True).click()
        form = page.get_by_role("form", name="Change Ava")
        form.get_by_label("Grade").select_option(label="8th grade")
        form.get_by_role("button", name="Save changes").click()
        form.wait_for(state="detached")
        quiet()
        data = saved()
        grades = {c["name"]: c["grade"] for c in data["children"]}
        kept["saved"] = data
        ok = str(grades.get("Ava")) == "8"
        return ok, (
            f"saved grades after Ava was changed to 8th grade: {grades}; requests that left "
            f"this computer in this step: {left_in(stage['name'])}"
        )

    step("signed out, changing the family works and is saved", change_the_family)

    # ----- "Sign up" opens Clerk's window; nothing is typed; it is closed -----

    def sign_up_opens():
        page.evaluate("() => window.scrollTo(0, 0)")
        kept["before_window"] = saved()
        stage["name"] = '5. after "Sign up" was clicked, with Clerk\'s window open'
        sign_up_button().click()
        window = clerk_window()
        window.wait_for(state="visible", timeout=20000)
        quiet()
        classes = page.evaluate(
            """() => {
                const found = new Set();
                for (const el of document.querySelectorAll('[class*="cl-"]')) {
                    for (const name of el.classList) {
                        if (/^cl-(modal|signUp|signIn)/.test(name)) found.add(name);
                    }
                }
                return [...found].sort().slice(0, 12);
            }"""
        )
        title = page.locator('[class*="cl-headerTitle"]')
        heading = title.first.inner_text().strip() if title.count() else "(no title found)"
        inputs = page.locator('[class*="cl-"] input').evaluate_all(
            "els => els.map(e => ({name: e.name, type: e.type, filled: e.value.length > 0}))"
        )
        kept["inputs"] = inputs
        frames = sorted({
            masked_host(urlsplit(frame.url).hostname)
            for frame in page.frames if frame.url and is_other_address(frame.url)
        })
        is_sign_up = any(name.startswith("cl-signUp") for name in classes)
        on_this_page = urlsplit(page.url).hostname in THIS_COMPUTER
        ok = window.is_visible() and is_sign_up and on_this_page
        return ok, (
            f"a window opened on the page itself: {window.is_visible()}; the page is still "
            f"this computer's app (path {urlsplit(page.url).path}): {on_this_page}; Clerk's "
            f"marks on it: {classes}; its title: \"{heading}\"; its boxes to type in: "
            f"{[(i['name'], i['type']) for i in inputs]}; frames from another address inside "
            f"the page: {frames or 'none'}; requests that left this computer in this step: "
            f"{left_in(stage['name'])}"
        )

    step('"Sign up" opens Clerk\'s window on the page', sign_up_opens)

    def close_window():
        typed = [i["name"] for i in kept.get("inputs", []) if i["filled"]]
        stage["name"] = "6. after Clerk's window was closed"
        close = page.locator('[class*="cl-modalCloseButton"]')
        if close.count():
            close.first.click()
            way = "its own close button"
        else:
            page.reload(wait_until="load")
            way = "a reload of the page, because no close button was found"
        page.locator('[class*="cl-modalContent"]').first.wait_for(state="detached")
        page.get_by_role("form", name="Add a child").wait_for()
        sign_up_button().wait_for(timeout=20000)
        quiet()
        same = saved() == kept.get("before_window")
        sessions = session_cookies()
        days = page.get_by_role("list", name="Days of the week").count()
        ok = not typed and same and not sessions and days == 1 \
            and sign_in_button().is_visible() and sign_up_button().is_visible()
        return ok, (
            f"closed with {way}; boxes with something typed in them: {typed or 'none'}; "
            f"what is saved on the device is the same as before the window: {same}; the "
            f"week is still on screen: {days == 1}; both account buttons show again: "
            f"{sign_in_button().is_visible() and sign_up_button().is_visible()}; session "
            f"cookies in the browser: {sessions or 'none'}; requests that left this "
            f"computer in this step: {left_in(stage['name'])}"
        )

    step("Clerk's window closes with nothing typed, nobody is signed in, and the app is "
         "as it was", close_window)

    # ----- What left this computer, in the whole run -----

    stage["name"] = "7. the end of the run"
    records = []
    try:
        records = resolve_sent(sent_away)
    except Exception as error:
        results.append(("Sign-in check: the requests that left this computer could be read",
                        False, f"could not finish: {error}"))

    def cookies_kept():
        found = sorted({
            f"{masked_cookie(c['name'])} (for {masked_host(c['domain'].lstrip('.'))})"
            for c in context.cookies()
        })
        return True, f"cookies the browser holds at the end, names only: {found or 'none'}"

    def cookies_after_first_load():
        # Which cookie names any answer of the whole run set with a
        # "set-cookie" header, and from which host. Names only.
        by_header = {}
        for response in responses_seen or []:
            try:
                lines = response.header_values("set-cookie")
            except Exception:
                continue
            host = urlsplit(response.url).hostname
            place = "this computer" if host in THIS_COMPUTER else masked_host(host)
            for line in lines:
                by_header.setdefault(line.split("=", 1)[0].strip(), set()).add(place)
        told = []
        for cookie in sorted(first_cookies or [], key=lambda c: c["name"]):
            domain = cookie["domain"].lstrip(".")
            place = "this computer" if domain in THIS_COMPUTER else masked_host(domain)
            setter = by_header.get(cookie["name"])
            how = (f"set by a response header from {sorted(setter)}" if setter
                   else "set by script on the page (no response header in this run set it)")
            lasts = ("until the browser closes" if cookie.get("expires", -1) in (-1, 0)
                     else f"about {round((cookie['expires'] - time.time()) / 86400)} days")
            told.append(f"{masked_cookie(cookie['name'])}: kept for {place}; {how}; script can read it: "
                        f"{not cookie.get('httpOnly')}; lasts {lasts}")
        first = "0. the first load of the run, signed out"
        return True, (
            f"cookies in the browser after the first load, before any click, names only: "
            f"{told or 'none'}; requests that left this computer during that first load: "
            f"{left_in(first)}; answers read for set-cookie headers: {len(responses_seen or [])}"
        )

    step("for the record: the cookies in the browser after the first load, signed out, "
         "and who set each", cookies_after_first_load)

    def storage_names():
        # Names only, never a value. One of Clerk's names ends with the
        # address of the owner's Clerk account; that ending is left out.
        def masked(name):
            return re.sub(r"^(__clerk_protect_st:).*$", r"\g<1>[instance]...", name)

        page.evaluate("() => window.localStorage.clear()")
        page.reload(wait_until="load")
        page.get_by_role("form", name="Add a child").wait_for()
        sign_up_button().wait_for(timeout=20000)
        quiet()
        local = sorted(masked(n) for n in page.evaluate("() => Object.keys(window.localStorage)"))
        session = sorted(masked(n) for n in page.evaluate("() => Object.keys(window.sessionStorage)"))
        clerk = [n for n in local if n.startswith("__clerk_")]
        other = [n for n in local if not n.startswith("__clerk_")]
        return True, (
            f"after the storage was emptied and the page loaded again, with no click: names "
            f"in the browser's storage that start with __clerk_: {clerk or 'none'}; other "
            f"names there: {other or 'none'}; names in the storage that ends with the tab: "
            f"{session or 'none'}"
        )

    step("for the record: the names Clerk's script saves in the browser's storage, with "
         "no click", storage_names)

    step("for the record: the cookies in the browser at the end of the run", cookies_kept)

    def no_app_words():
        data = kept.get("saved") or saved() or {"children": [], "items": [], "checkedIds": []}
        long_words = set()
        names = set(MADE_UP_NAMES)

        def gather(value):
            if isinstance(value, dict):
                for inner in value.values():
                    gather(inner)
            elif isinstance(value, list):
                for inner in value:
                    gather(inner)
            elif isinstance(value, str) and " " in value.strip() and len(value.strip()) >= 8:
                long_words.add(value.strip())

        gather(data)
        for child in data.get("children", []):
            names.add(child["name"])
        for some_id in list(data.get("checkedIds", [])) + [i.get("id", "") for i in data.get("items", [])]:
            if len(some_id) >= 8:
                names.add(some_id)
        hits = []
        for record in records:
            for words in words_found_in(record["text"], sorted(long_words), sorted(names)):
                hits.append(f"\"{words}\" in a {record['method']} to {record['host']}"
                            f"{record['path']} ({record['stage']})")
        clerk = [r for r in records if r["clerk"]]
        ok = bool(records) and not hits
        return ok, (
            f"requests searched: {len(records)} that left this computer in the whole run, "
            f"{len(clerk)} of them to Clerk; searched in the address, the headers, the "
            f"cookies and the body of each for {len(long_words)} titles, sentences and "
            f"school names and {len(names)} child names and item ids taken from what is "
            f"saved on the device; found: {sorted(set(hits)) or 'none'}"
        )

    step("no child name, item title, checkmark or newsletter text is in anything sent "
         "to Clerk or to any other address", no_app_words)

    def telemetry_off():
        sent = sorted({f"{r['method']} {r['host']}{r['path']}" for r in records if r["telemetry"]})
        return not sent, f"requests to Clerk's telemetry address: {sent or 'none'}"

    step("Clerk's telemetry is off: no request goes to its telemetry address", telemetry_off)

    SENT_TABLE[:] = sent_table(records)

    # Leave the browser storage empty and the screen at phone size.
    try:
        page.set_viewport_size({"width": PHONE_WIDTH, "height": PHONE_HEIGHT})
        page.evaluate("() => window.localStorage.clear()")
    except Exception:
        pass

    return results, records


def run_checks():
    """Open the app in Chrome and return a list of (name, passed, detail)."""
    errors = []           # Errors the browser showed.
    other_addresses = []  # Requests that went somewhere other than this computer or Clerk.
    popups = []           # Browser pop-ups ("OK" and "Cancel" boxes) the page opened.
    requests_seen = []    # Every request the browser sent, Clerk's left out: (method, address).
    # Sign-in branch check: every request, of every tab, that left this
    # computer, with the step it was sent in.
    sent_away = []
    stage = {"name": "0. the first load of the run, signed out"}
    records = []
    responses_seen = []   # Answers kept so their set-cookie header names can be read.
    first_cookies = []    # The cookies in the browser after the first load.

    def on_dialog(dialog):
        # The question before a removal is on the page itself. If the page
        # ever opens a browser pop-up, write it down and answer "Cancel".
        popups.append(f"{dialog.type}: {dialog.message}")
        dialog.dismiss()

    def on_console(message):
        if message.type == "error":
            errors.append(f"console error: {message.text}")

    # Changed in the sign-in branch check (December 29, 2026), by the
    # owner's order. Before, on_request and on_websocket wrote every
    # request into requests_seen, and every request to a host other than
    # this computer into other_addresses. Now a request to one of Clerk's
    # addresses goes into neither list: the task checks further up keep
    # their meaning ("what the app itself does sends nothing to a
    # server"), and Clerk's requests are counted, listed and searched
    # for the app's own words in sign_in_checks. A request to any host
    # that is neither this computer nor Clerk's is treated as before.
    def on_request(request):
        if is_clerk_address(request.url):
            return
        requests_seen.append((request.method, request.url))
        if is_other_address(request.url):
            other_addresses.append(request.url)

    def on_websocket(ws):
        if is_other_address(ws.url):
            sent_away.append({"stage": stage["name"], "socket": ws.url})
        if is_clerk_address(ws.url):
            return
        requests_seen.append(("WEBSOCKET", ws.url))
        if is_other_address(ws.url):
            other_addresses.append(ws.url)

    def on_any_response(response):
        if is_other_address(response.url) or not urlsplit(response.url).path.startswith("/_next/"):
            responses_seen.append(response)

    def on_any_request(request):
        # Every tab of this browser, so the tabs of the Task 16 check too.
        if is_other_address(request.url):
            sent_away.append({"stage": stage["name"], "request": request})

    with sync_playwright() as p:
        # The Chrome already installed on this computer. Nothing is downloaded.
        browser = p.chromium.launch(channel="chrome", headless=True)
        try:
            # Changed in Task 16, try 1. Before, the page was opened with
            # browser.new_page(viewport=...). Chrome then refuses a second
            # tab beside it ("Please use browser.new_context()"), and the
            # Task 16 check "close the browser tab, open the page again"
            # needs a second and a third tab that share the same browser
            # storage. The page is now opened in a context made by hand,
            # with the same phone-size screen. Nothing else is different.
            context = browser.new_context(
                viewport={"width": PHONE_WIDTH, "height": PHONE_HEIGHT}
            )
            context.on("request", on_any_request)
            context.on("response", on_any_response)
            page = context.new_page()
            watch_network(page)  # Task 24, try 1: for wait_for_quiet_network.
            page.on("console", on_console)
            page.on("pageerror", lambda error: errors.append(f"page error: {error}"))
            page.on("request", on_request)
            page.on("websocket", on_websocket)
            page.on("dialog", on_dialog)

            response = page.goto(URL, wait_until="load")
            # Wait until the page has finished loading its scripts and data.
            # Task 24, try 1: was page.wait_for_load_state("networkidle").
            wait_for_quiet_network(page, 30000)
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

            # Sign-in branch check: give Clerk's script time to finish its
            # first work, then write down the cookies, before any click.
            try:
                page.get_by_role("button", name=SIGN_UP_WORDS, exact=True).wait_for(timeout=20000)
                wait_for_quiet_network(page)
            except Exception:
                pass
            page.wait_for_timeout(2000)
            first_cookies = context.cookies()

            # A check that waits for something on screen gives up after 5 seconds.
            page.set_default_timeout(5000)
            stage["name"] = "0b. the earlier checks (family, samples, week, to-dos, messages)"
            task_results = family_checks(page)
            # The screenshot is one of the family steps. If that step did not
            # work, take the picture now, of whatever is on screen.
            shot = [r for r in task_results if r[0] == "Task 10: screenshot"]
            if not (shot and shot[0][1]):
                SCREENSHOT.parent.mkdir(exist_ok=True)
                page.screenshot(path=str(SCREENSHOT), full_page=True)
            task_results = [r for r in task_results if r[0] != "Task 10: screenshot" or not r[1]]
            # Task 11 comes after Task 10, and starts by emptying the storage.
            task_results += sample_checks(page, requests_seen)
            # Task 12 comes after Task 11, and also starts by emptying the storage.
            task_results += week_arrow_checks(page, requests_seen)
            # Task 13 comes after Task 12, and also starts by emptying the storage.
            task_results += tag_and_sentence_checks(page, requests_seen)
            # Task 14 comes after Task 13, and also starts by emptying the storage.
            task_results += conflict_flag_checks(page, requests_seen)
            # Task 15 comes after Task 14, and also starts by emptying the storage.
            task_results += reminders_and_labels_checks(page, requests_seen)
            # Task 16 comes after Task 15, and also starts by emptying the storage.
            task_results += todo_checks(page, requests_seen)
            # Task 23 comes after Task 16, and also starts by emptying the storage.
            task_results += message_words_checks(page, requests_seen)
            # Task 27 comes after Task 23, and also starts by emptying the
            # storage. Signed out; it clicks none of the three buttons.
            task_results += saved_copy_checks(context, page)
            # The sign-in branch check comes last, and also starts by
            # emptying the storage. Every block above ran signed out.
            sign_in_results, records = sign_in_checks(
                context, page, sent_away, stage, first_cookies, responses_seen)
            task_results += sign_in_results
        finally:
            browser.close()

    has_words = "Backpack Brief" in visible_text
    fits = widths["page"] <= widths["screen"]
    # Sign-in branch check: where the requests of the whole run went.
    clerk_hosts = {}
    not_clerk = {}
    for record in records:
        if record["clerk"]:
            clerk_hosts[record["host"]] = clerk_hosts.get(record["host"], 0) + 1
        else:
            place = f"{record['host']}{record['path']}"
            not_clerk[place] = not_clerk.get(place, 0) + 1
    # A request the page-level list caught but the records missed still counts.
    missed = sorted({
        f"{masked_host(urlsplit(url).hostname)}{masked_path(urlsplit(url).path)}"
        for url in other_addresses
    } - set(not_clerk))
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
        # Changed in the sign-in branch check (December 29, 2026), by the
        # owner's order. Before, this check was named "No request goes to
        # any address other than this computer", passed only when
        # other_addresses was empty, and printed each such address in
        # full. Now it allows Clerk's addresses, fails for any other host
        # that is not this computer, and prints hosts and paths only,
        # with the name of the owner's Clerk account left out.
        (
            "Requests go only to this computer and Clerk's addresses",
            not not_clerk and not missed,
            f"to Clerk's addresses: {clerk_hosts or 'none'}; to any other address that is "
            f"not this computer: {dict(sorted(not_clerk.items())) or 'none'}"
            + (f"; also seen: {missed}" if missed else ""),
        ),
    ] + task_results + [
        (
            "Tasks 10 and 11: the page opened no browser pop-up; the question before "
            "a removal, and before the samples replace what is saved, is on the page "
            "itself",
            not popups,
            "none" if not popups else "; ".join(popups),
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
    # Sign-in branch check: the table of what left this computer.
    for line in SENT_TABLE:
        print(line)
    print(f"Screenshot saved: {SCREENSHOT.relative_to(PROJECT)}")
    print("The app was stopped.")
    return 0 if all(passed for _, passed, _ in results) else 1


if __name__ == "__main__":
    sys.exit(main())
