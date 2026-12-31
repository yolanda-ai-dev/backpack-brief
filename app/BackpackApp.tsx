"use client";

// The part of the home page that works with what is saved on the device.
//
// It holds the saved data (the family, the district list, the items and
// the checkmarks) in one place, and gives it to the sections of the
// page: the "Load sample newsletters" button, the weekly view, the
// to-do list, the Reminders section, and the family section. It also
// remembers which week is on screen. When one of them changes something, the change is
// kept here and saved on the device, so every section shows the same
// thing without a reload.
//
// Nothing here is sent to a server or to the AI.

import { Suspense, useState, useSyncExternalStore } from "react";
import type { Child } from "../lib/child";
import { dataFromSamples, hasSomethingSaved, withFamily } from "../lib/appData";
import type { SampleFile } from "../lib/appData";
import { SAMPLE_OPENING_DAY } from "../lib/sampleSettings";
import { loadData, loadWeek, saveData, saveWeek } from "../lib/storage";
import type { SavedData } from "../lib/storage";
import { isChecked, todoItems, toggleChecked } from "../lib/todo";
import { mondayOf, weekToShow } from "../lib/week";
// The results saved ahead of time. Loading them never calls the AI.
import sampleResults from "../samples/sample-results.json";
import { SignedInOnly } from "./AccountButtons";
import FamilySection from "./FamilySection";
import RemindersSection from "./RemindersSection";
import SavedCopySection from "./SavedCopySection";
import TodoSection from "./TodoSection";
import WeekView from "./WeekView";

// The look of the buttons. They are tall enough to tap on a phone.
const buttonLook =
  "min-h-11 rounded-xl border border-line bg-surface px-4 py-2 text-base font-medium shadow-sm hover:border-accent";

// The look of the main button: one strong color, so it is easy to find.
const mainButtonLook =
  "min-h-12 w-full rounded-xl bg-button px-5 py-3 text-base font-semibold text-button-text shadow-sm hover:opacity-90 sm:w-auto";

// These three small functions tell React whether the page is running in
// the browser. While the page is being prepared on the server there is
// no browser storage, so the answer there is "no".
function listenToNothing() {
  return () => {};
}
function yesInBrowser() {
  return true;
}
function notOnServer() {
  return false;
}

export default function BackpackApp() {
  const inBrowser = useSyncExternalStore(listenToNothing, yesInBrowser, notOnServer);
  if (!inBrowser) return <p className="mt-6">Loading what is saved on this device...</p>;
  return <LoadedApp />;
}

// Everything below the page title. It is only shown in the browser, so
// it can read what is saved on the device straight away.
function LoadedApp() {
  // What is saved on this device, read once when the page opens.
  const [data, setData] = useState<SavedData>(() => loadData());

  // The week the parent last had on screen (its Monday), read once when
  // the page opens. null when no week was ever saved on this device.
  const [savedWeek, setSavedWeek] = useState<string | null>(() => loadWeek());

  // true while the page is asking "Replace what is saved?".
  const [asking, setAsking] = useState(false);

  // true when the last save of the samples did not work.
  const [saveFailed, setSaveFailed] = useState(false);

  // Goes up by one each time the samples are loaded. The family section
  // starts fresh when it changes, so an open form does not linger.
  const [timesLoaded, setTimesLoaded] = useState(0);

  // Keep new data on screen and save it on the device.
  // Returns true when it was saved.
  function keep(next: SavedData): boolean {
    setData(next);
    return saveData(next);
  }

  // Put another week on screen and remember it on the device, so the
  // same week is shown again after a reload.
  function showWeek(monday: string) {
    setSavedWeek(monday);
    saveWeek(monday);
  }

  // The family section calls this when a child is added, changed or
  // removed. The items stay, and their tags, "not applicable" marks and
  // conflicts are worked out again for the new family.
  function handleFamilyChange(children: Child[]): boolean {
    return keep(withFamily(data, children));
  }

  // The to-do list calls this when a checkbox is clicked. The item is
  // checked off, or unchecked again, and the checkmarks are saved on
  // the device. Returns true when they were saved.
  function handleToggle(id: string): boolean {
    return keep({ ...data, checkedIds: toggleChecked(data.checkedIds, id) });
  }

  // Replace the family and the items with the samples.
  function loadSamples() {
    const saved = keep(dataFromSamples(sampleResults as unknown as SampleFile));
    setSaveFailed(!saved);
    // The sample button names its own opening week.
    const sampleWeek = mondayOf(SAMPLE_OPENING_DAY);
    if (sampleWeek !== null) showWeek(sampleWeek);
    setAsking(false);
    setTimesLoaded(timesLoaded + 1);
  }

  // The "Your saved copy" section calls this after the person said yes
  // to loading their saved copy. The copy replaces the family, the
  // district list, the items and the checkmarks, on screen and on the
  // device. The week on screen is not changed. Returns true when the
  // copy was saved on the device.
  function handleCopyLoaded(copy: SavedData): boolean {
    const saved = keep(copy);
    setAsking(false);
    // The family section starts fresh, so an open form does not linger.
    setTimesLoaded((times) => times + 1);
    return saved;
  }

  // The button. When something is already saved, ask first.
  function handleLoadClick() {
    if (hasSomethingSaved(data)) {
      setAsking(true);
    } else {
      loadSamples();
    }
  }

  // The numbers for the "At a glance" row.
  const todosLeft = todoItems(data.items).filter(
    (item) => !isChecked(data.checkedIds, item.id),
  ).length;
  const conflictFlags = data.items.filter(
    (item) => Array.isArray(item.conflictsWith) && item.conflictsWith.length > 0,
  ).length;

  return (
    <>
      <section aria-label="Sample newsletters" className="mt-8 w-full">
        <button type="button" className={mainButtonLook} onClick={handleLoadClick}>
          Load sample newsletters
        </button>
        <p className="mt-2 text-sm text-muted">
          Sample data: three made-up newsletters from two schools and a district.
        </p>

        {asking && (
          // The question asked before anything saved is replaced.
          <div
            role="group"
            aria-label="Replace what is saved with the samples?"
            className="mt-3 rounded-xl bg-tile p-4"
          >
            <p className="font-medium">Replace what is saved with the samples?</p>
            <p className="mt-1 text-sm">
              Your children, your items and your checkmarks on this device will be replaced by the
              sample family and the sample items.
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              <button type="button" className={buttonLook} onClick={loadSamples}>
                Yes, replace
              </button>
              <button type="button" className={buttonLook} onClick={() => setAsking(false)}>
                No, keep mine
              </button>
            </div>
          </div>
        )}

        {saveFailed && (
          <p role="alert" className="mt-3 rounded border border-red-700 p-3 text-sm">
            The samples could not be saved on this device. You can still look at them now, but they
            may be gone when you reload the page. This can happen when the browser&apos;s storage
            is full or turned off.
          </p>
        )}
      </section>

      {/* Four numbers about what is on this device. Shown once there is
          something to count. */}
      {(data.items.length > 0 || data.children.length > 0) && (
        <dl aria-label="At a glance" className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {[
            { label: "Children", value: data.children.length, look: "bg-violet-50 dark:bg-violet-950", ink: "text-violet-700 dark:text-violet-300" },
            { label: "Items", value: data.items.length, look: "bg-sky-50 dark:bg-sky-950", ink: "text-sky-700 dark:text-sky-300" },
            { label: "To-dos left", value: todosLeft, look: "bg-teal-50 dark:bg-teal-950", ink: "text-teal-700 dark:text-teal-300" },
            { label: "Conflict flags", value: conflictFlags, look: "bg-rose-50 dark:bg-rose-950", ink: "text-red-700 dark:text-red-300" },
          ].map((fact) => (
            <div key={fact.label} className={`rounded-2xl p-4 ${fact.look}`}>
              <dt className="text-sm text-muted">{fact.label}</dt>
              <dd className={`mt-1 text-3xl font-extrabold tracking-tight ${fact.ink}`}>{fact.value}</dd>
            </div>
          ))}
        </dl>
      )}

      {/* On a wide screen the week is on the left, and the to-do list
          and the reminders are on the right. On a phone they stack. */}
      <div className="lg:grid lg:grid-cols-5 lg:gap-10">
        <div className="min-w-0 lg:col-span-3">
          <WeekView
            items={data.items}
            family={data.children}
            monday={weekToShow(savedWeek, data.items)}
            onWeekChange={showWeek}
          />
        </div>

        <div className="min-w-0 lg:col-span-2">
          {/* The action items of every week, each with a checkbox. */}
          <TodoSection
            items={data.items}
            family={data.children}
            checkedIds={data.checkedIds}
            onToggle={handleToggle}
          />

          {/* The items with no date. They are under no day of any week. */}
          <RemindersSection items={data.items} family={data.children} />
        </div>
      </div>

      <FamilySection key={timesLoaded} family={data.children} onFamilyChange={handleFamilyChange} />

      {/* The saved copy, for a person who is signed in only. The
          "signed in" part waits for the sign-in service, so it sits
          inside Suspense. Signed out, nothing is shown here. */}
      <Suspense fallback={null}>
        <SignedInOnly>
          <SavedCopySection data={data} onLoaded={handleCopyLoaded} />
        </SignedInOnly>
      </Suspense>
    </>
  );
}
