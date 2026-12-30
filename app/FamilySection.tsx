"use client";

// The family section of the page.
//
// Here the parent adds, changes, and removes children. Each child has a
// name, a grade, a school, and a color. The list is kept in the
// browser's own storage, so it is still there after the page is
// reloaded. Nothing here is sent to a server or to the AI.
//
// The rules (which grades and colors exist, what counts as a mistake)
// are plain code in lib/family.ts. The family itself is held and saved
// by BackpackApp, which hands it in here. That way the weekly view and
// this section always show the same family.

import { useId, useState, useSyncExternalStore } from "react";
import type { FormEvent } from "react";
import type { Child } from "../lib/child";
import {
  COLOR_CHOICES,
  GRADES,
  addChild,
  changeChild,
  checkForm,
  colorName,
  emptyForm,
  formFromChild,
  gradeLabel,
  isColor,
  isGrade,
  removeChild,
} from "../lib/family";
import type { ChildForm } from "../lib/family";

// What BackpackApp hands in: the family as it is now, and a function to
// call with the new family after a change. That function saves the new
// family and returns true when the save worked.
type FamilyProps = {
  family: Child[];
  onFamilyChange: (nextChildren: Child[]) => boolean;
};

// The look shared by the text boxes and the pick lists.
const boxLook =
  "mt-1 block w-full min-w-0 rounded-lg border border-line bg-surface px-3 py-2 text-base";

// The look shared by the buttons. They are tall enough to tap on a phone.
const buttonLook =
  "min-h-11 rounded-lg border border-line bg-surface px-4 py-2 text-base font-medium shadow-sm hover:border-accent";

// The color shown when a saved color cannot be read.
const FALLBACK_COLOR = "#6b7280";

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

export default function FamilySection({ family, onFamilyChange }: FamilyProps) {
  const inBrowser = useSyncExternalStore(listenToNothing, yesInBrowser, notOnServer);

  return (
    <section aria-labelledby="family-heading" className="mt-6 w-full max-w-2xl">
      <h2 id="family-heading" className="border-l-4 border-accent pl-3 text-xl font-semibold tracking-tight">
        Family
      </h2>
      {inBrowser ? (
        <FamilyEditor family={family} onFamilyChange={onFamilyChange} />
      ) : (
        <p className="mt-2">Loading your family...</p>
      )}
    </section>
  );
}

// The list of children and the two forms. It is only shown in the
// browser, so it can read what is saved on the device straight away.
function FamilyEditor({ family, onFamilyChange }: FamilyProps) {
  // The family as it is now, handed in by BackpackApp.
  const children = family;

  // The form for a new child.
  const [newForm, setNewForm] = useState<ChildForm>(() => emptyForm(family));
  const [newMessage, setNewMessage] = useState<string | null>(null);

  // Which child is being changed (its place in the list), or null for none.
  const [changingIndex, setChangingIndex] = useState<number | null>(null);
  const [changeForm, setChangeForm] = useState<ChildForm | null>(null);
  const [changeMessage, setChangeMessage] = useState<string | null>(null);

  // Which child the parent is being asked about ("Remove this child?"), or
  // null when no question is open.
  const [removingIndex, setRemovingIndex] = useState<number | null>(null);

  // true when the last save did not work.
  const [saveFailed, setSaveFailed] = useState(false);

  // Hand the new family to BackpackApp, which keeps it on screen and
  // saves it on the device. No item is removed there. The child tags
  // and the conflicts of the items are worked out again for the new family.
  function keep(nextChildren: Child[]) {
    const saved = onFamilyChange(nextChildren);
    setSaveFailed(!saved);
  }

  function handleAdd(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const message = checkForm(newForm, children);
    const nextChildren = addChild(children, newForm);
    if (message !== null || nextChildren === null) {
      setNewMessage(
        message ??
          "This child could not be added. Check the name, grade, school and color, then try again.",
      );
      return;
    }
    keep(nextChildren);
    setNewForm(emptyForm(nextChildren));
    setNewMessage(null);
  }

  function startChange(index: number) {
    setRemovingIndex(null);
    setChangingIndex(index);
    setChangeForm(formFromChild(children[index]));
    setChangeMessage(null);
  }

  function stopChange() {
    setChangingIndex(null);
    setChangeForm(null);
    setChangeMessage(null);
  }

  function handleChange(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (changingIndex === null || changeForm === null) return;
    const others = removeChild(children, changingIndex);
    const message = checkForm(changeForm, others);
    const nextChildren = changeChild(children, changingIndex, changeForm);
    if (message !== null || nextChildren === null) {
      setChangeMessage(
        message ??
          "This child could not be changed. Check the name, grade, school and color, then try again.",
      );
      return;
    }
    keep(nextChildren);
    stopChange();
  }

  // "Remove" does not remove anything yet. It only asks the question.
  function askRemove(index: number) {
    stopChange();
    setRemovingIndex(index);
  }

  // The parent said no: close the question and remove nothing.
  function sayNoToRemove() {
    setRemovingIndex(null);
  }

  // The parent said yes: now the child is removed.
  function sayYesToRemove(index: number) {
    setRemovingIndex(null);
    keep(removeChild(children, index));
  }

  return (
    <div>
      <p className="mt-1 text-sm">
        Add each child with a name, a grade, a school, and a color. The list is saved on this
        device only.
      </p>

      {saveFailed && (
        <p role="alert" className="mt-3 rounded border border-red-700 p-3 text-sm">
          Your change to the family could not be saved on this device. It may be lost when you
          reload the page. This can happen when the browser&apos;s storage is full or turned off.
        </p>
      )}

      {children.length === 0 ? (
        <p className="mt-4">No children yet. Add your first child below.</p>
      ) : (
        <ul aria-label="Children" className="mt-4 space-y-3">
          {children.map((child, index) => (
            <li key={`${index}-${child.name}`} className="rounded-xl border border-line bg-surface p-4 shadow-sm">
              {changingIndex === index && changeForm !== null ? (
                <form onSubmit={handleChange} aria-label={`Change ${child.name}`} noValidate>
                  <ChildFields form={changeForm} onChange={setChangeForm} />
                  {changeMessage !== null && (
                    <p role="alert" className="mt-3 text-sm font-medium text-red-700 dark:text-red-400">
                      {changeMessage}
                    </p>
                  )}
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button type="submit" className={buttonLook}>
                      Save changes
                    </button>
                    <button type="button" className={buttonLook} onClick={stopChange}>
                      Cancel
                    </button>
                  </div>
                </form>
              ) : (
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex min-w-0 items-start gap-3">
                    {/* The dot shows the child's color. The color is also written in words. */}
                    <span
                      aria-hidden="true"
                      className="mt-1 inline-block h-5 w-5 shrink-0 rounded-full"
                      style={{ backgroundColor: isColor(child.color) ? child.color : FALLBACK_COLOR }}
                    />
                    <div className="min-w-0 break-words">
                      <p className="font-semibold">{child.name}</p>
                      <p className="text-sm">{gradeLabel(child.grade)}</p>
                      <p className="text-sm">{child.school}</p>
                      <p className="text-sm">Color: {colorName(child.color)}</p>
                    </div>
                  </div>
                  {removingIndex === index ? (
                    // The question asked before a child is removed.
                    <div role="group" aria-label={`Remove ${child.name}?`}>
                      <p className="font-medium">Remove {child.name}?</p>
                      <div className="mt-2 flex flex-wrap gap-2">
                        <button
                          type="button"
                          className={buttonLook}
                          onClick={() => sayYesToRemove(index)}
                        >
                          Yes, remove
                        </button>
                        <button type="button" className={buttonLook} onClick={sayNoToRemove}>
                          No, keep
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        className={buttonLook}
                        aria-label={`Change ${child.name}`}
                        onClick={() => startChange(index)}
                      >
                        Change
                      </button>
                      <button
                        type="button"
                        className={buttonLook}
                        aria-label={`Remove ${child.name}`}
                        onClick={() => askRemove(index)}
                      >
                        Remove
                      </button>
                    </div>
                  )}
                </div>
              )}
            </li>
          ))}
        </ul>
      )}

      <form
        onSubmit={handleAdd}
        aria-label="Add a child"
        noValidate
        className="mt-6 rounded-xl border border-line bg-surface p-4 shadow-sm"
      >
        <h3 className="text-lg font-semibold">Add a child</h3>
        <ChildFields form={newForm} onChange={setNewForm} />
        {newMessage !== null && (
          <p role="alert" className="mt-3 text-sm font-medium text-red-700 dark:text-red-400">
            {newMessage}
          </p>
        )}
        <button type="submit" className={`${buttonLook} mt-3`}>
          Add child
        </button>
      </form>
    </div>
  );
}

// The four things the parent fills in for one child: name, grade,
// school, and color. The same four boxes are used to add a child and to
// change one.
function ChildFields({
  form,
  onChange,
}: {
  form: ChildForm;
  onChange: (next: ChildForm) => void;
}) {
  // A different id for each form on the page, so each label points at
  // its own box.
  const id = useId();

  // A saved color that is not one of the choices still gets a line in
  // the pick list, so changing a child does not silently change its color.
  const colorIsAChoice = COLOR_CHOICES.some(
    (choice) => choice.value.toLowerCase() === form.color.toLowerCase(),
  );
  const colorValue = colorIsAChoice
    ? COLOR_CHOICES.find((choice) => choice.value.toLowerCase() === form.color.toLowerCase())!.value
    : form.color;

  return (
    <div className="mt-2 grid grid-cols-1 gap-3 sm:grid-cols-2">
      <div className="min-w-0">
        <label htmlFor={`${id}-name`} className="text-sm font-medium">
          Name
        </label>
        <input
          id={`${id}-name`}
          type="text"
          autoComplete="off"
          maxLength={40}
          className={boxLook}
          value={form.name}
          onChange={(event) => onChange({ ...form, name: event.target.value })}
        />
      </div>

      <div className="min-w-0">
        <label htmlFor={`${id}-grade`} className="text-sm font-medium">
          Grade
        </label>
        <select
          id={`${id}-grade`}
          className={boxLook}
          value={isGrade(form.grade) ? form.grade : ""}
          onChange={(event) => onChange({ ...form, grade: event.target.value })}
        >
          <option value="">Choose a grade</option>
          {GRADES.map((grade) => (
            <option key={grade} value={grade}>
              {gradeLabel(grade)}
            </option>
          ))}
        </select>
      </div>

      <div className="min-w-0">
        <label htmlFor={`${id}-school`} className="text-sm font-medium">
          School
        </label>
        <input
          id={`${id}-school`}
          type="text"
          autoComplete="off"
          maxLength={80}
          className={boxLook}
          value={form.school}
          onChange={(event) => onChange({ ...form, school: event.target.value })}
          aria-describedby={`${id}-school-hint`}
        />
        <p id={`${id}-school-hint`} className="mt-1 text-xs">
          Write the school&apos;s full name, the same way every time.
        </p>
      </div>

      <div className="min-w-0">
        <label htmlFor={`${id}-color`} className="text-sm font-medium">
          Color
        </label>
        <div className="flex items-center gap-2">
          <span
            aria-hidden="true"
            className="mt-1 inline-block h-6 w-6 shrink-0 rounded-full"
            style={{ backgroundColor: isColor(form.color) ? form.color : FALLBACK_COLOR }}
          />
          <select
            id={`${id}-color`}
            className={boxLook}
            value={colorValue}
            onChange={(event) => onChange({ ...form, color: event.target.value })}
          >
            {!colorIsAChoice && <option value={form.color}>{form.color}</option>}
            {COLOR_CHOICES.map((choice) => (
              <option key={choice.value} value={choice.value}>
                {choice.name}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
}
