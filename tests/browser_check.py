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
        page.wait_for_load_state("networkidle")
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

    def lines_on(day):
        """The items under one day: "title | source" for each."""
        items = page.get_by_role("list", name=f"Items on {day}", exact=True)
        if items.count() == 0:
            return []
        return [
            " | ".join(part.strip() for part in text.splitlines() if part.strip())
            for text in items.get_by_role("listitem").all_inner_texts()
        ]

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
        page.wait_for_load_state("networkidle")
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
        in_saved = [
            (i["title"], i["date"], i["startTime"]) for i in saved()["items"]
            if "early release" in i["title"].lower()
        ]
        ok = (
            len(on_screen) == 1
            and on_screen[0].endswith("under Wednesday, January 13")
            and in_body == 1
            and len(in_saved) == 1
            and in_saved[0][1:] == ("2027-01-13", "12:15")
        )
        return ok, (
            f"on screen: {on_screen}; the words \"early release\" are on the whole page "
            f"{in_body} time(s); saved: {in_saved}; Wednesday holds: "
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


def run_checks():
    """Open the app in Chrome and return a list of (name, passed, detail)."""
    errors = []           # Errors the browser showed.
    other_addresses = []  # Requests that went somewhere other than this computer.
    popups = []           # Browser pop-ups ("OK" and "Cancel" boxes) the page opened.
    requests_seen = []    # Every request the browser sent: (method, address).

    def on_dialog(dialog):
        # The question before a removal is on the page itself. If the page
        # ever opens a browser pop-up, write it down and answer "Cancel".
        popups.append(f"{dialog.type}: {dialog.message}")
        dialog.dismiss()

    def on_console(message):
        if message.type == "error":
            errors.append(f"console error: {message.text}")

    def on_request(request):
        requests_seen.append((request.method, request.url))
        if is_other_address(request.url):
            other_addresses.append(request.url)

    def on_websocket(ws):
        requests_seen.append(("WEBSOCKET", ws.url))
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
            # Task 11 comes after Task 10, and starts by emptying the storage.
            task_results += sample_checks(page, requests_seen)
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
    print(f"Screenshot saved: {SCREENSHOT.relative_to(PROJECT)}")
    print("The app was stopped.")
    return 0 if all(passed for _, passed, _ in results) else 1


if __name__ == "__main__":
    sys.exit(main())
