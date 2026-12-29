"""Browser check for Backpack Brief.

What it does, in order:
  1. Starts the app on this computer with "npm run dev" on port 3000.
  2. Opens the app in the real Chrome browser, at phone width (375 pixels).
  3. Runs four checks on the whole page, then the on-screen checks of
     each task that changed what the visitor sees (so far: Task 10, the
     family section). Prints PASS or FAIL for each one.
  4. Saves one screenshot in tmp/browser_check.png.
  5. Stops the app, even if something went wrong on the way.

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
        page.wait_for_load_state("networkidle")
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

    def other_parts_kept_then_remove():
        # Put a made-up item, district name and checkmark into what is
        # saved, the way later tasks will, to see that removing a child
        # leaves them alone.
        data = saved()
        data["items"] = [{
            "id": "made-up-1",
            "title": "Made-up kite day",
            "source": CHILD_TWO["school"],
            "originalSentence": "Kite day is a made-up event.",
        }]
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
        ok = (
            len(all_rows) == 1
            and CHILD_TWO["name"] in all_rows[0]
            and "6th grade" in all_rows[0]
            and [child["name"] for child in now["children"]] == [CHILD_TWO["name"]]
            and now["items"] == data["items"]
            and now["districtSources"] == data["districtSources"]
            and now["checkedIds"] == data["checkedIds"]
        )
        return ok, (
            f"list shows: {' ; '.join(all_rows)}; saved children: "
            f"{[child['name'] for child in now['children']]}; other saved parts kept: "
            f"{len(now['items'])} item, district {now['districtSources']}, "
            f"checkmarks {now['checkedIds']}"
        )

    step(
        "a child can be removed, the other child stays, and the other saved parts "
        "are kept (Done means 3)",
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


def run_checks():
    """Open the app in Chrome and return a list of (name, passed, detail)."""
    errors = []           # Errors the browser showed.
    other_addresses = []  # Requests that went somewhere other than this computer.
    popups = []           # Browser pop-ups ("OK" and "Cancel" boxes) the page opened.

    def on_dialog(dialog):
        # The question before a removal is on the page itself. If the page
        # ever opens a browser pop-up, write it down and answer "Cancel".
        popups.append(f"{dialog.type}: {dialog.message}")
        dialog.dismiss()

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
            page.on("dialog", on_dialog)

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

            # A check that waits for something on screen gives up after 5 seconds.
            page.set_default_timeout(5000)
            task_results = family_checks(page)
            # The screenshot is one of the family steps. If that step did not
            # work, take the picture now, of whatever is on screen.
            shot = [r for r in task_results if r[0] == "Task 10: screenshot"]
            if not (shot and shot[0][1]):
                SCREENSHOT.parent.mkdir(exist_ok=True)
                page.screenshot(path=str(SCREENSHOT), full_page=True)
            task_results = [r for r in task_results if r[0] != "Task 10: screenshot" or not r[1]]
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
    ] + task_results + [
        (
            "Task 10: the page opened no browser pop-up; the question before a "
            "removal is on the page itself",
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
    print(f"Screenshot saved: {SCREENSHOT.relative_to(PROJECT)}")
    print("The app was stopped.")
    return 0 if all(passed for _, passed, _ in results) else 1


if __name__ == "__main__":
    sys.exit(main())
