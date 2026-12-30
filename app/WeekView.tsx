// The weekly view: one week on screen, Monday to Sunday, with each item
// under its day.
//
// Each item shows its title, its time when it has one, the name of the
// school or district it came from, a tag for each child it is for (the
// child's name, in that child's color), a "Conflict" flag that names the
// other item when it clashes with one, and the sentence from the
// newsletter it came from. An item that only happens if something else
// happens first shows the label "Only if" and its condition. An item
// that fits no child in the family list is greyed out and shows the
// label "Not applicable" in place of a child tag. Two arrows move the
// view back one week and forward one week.
//
// Which item is on which day, and which week comes before or after, is
// plain code in lib/week.ts. Which children an item is for is worked out
// by lib/childTags.ts, and which items clash is worked out by
// lib/conflicts.ts, before the items get here. This file decides
// neither. The page above decides which week is on screen and remembers
// it.

import type { Child } from "../lib/child";
import type { ConflictItem } from "../lib/conflicts";
import { conflictTitles, tagsOfItem, timeWords } from "../lib/itemDisplay";
import type { OtherItem } from "../lib/itemDisplay";
import { dayLabel, daysOfWeek, itemsOnDay, nextWeek, previousWeek, weekLabel } from "../lib/week";

// The look of the two arrows. They are tall enough to tap on a phone.
const arrowLook =
  "min-h-11 rounded-lg border border-line bg-surface px-3 py-2 text-base font-medium shadow-sm";

export default function WeekView({
  items,
  family,
  monday,
  onWeekChange,
}: {
  // The items to show, each with the names of the children it is for
  // and the ids of the items it clashes with.
  items: ConflictItem[];
  // The family list. A tag gets its color from the child in this list.
  family: Child[];
  // The Monday of the week on screen, or null when there is no week to show.
  monday: string | null;
  // Called with the Monday of the new week when an arrow is clicked.
  onWeekChange: (monday: string) => void;
}) {

  return (
    <section aria-labelledby="week-heading" className="mt-6 w-full max-w-2xl">
      <h2 id="week-heading" className="border-l-4 border-accent pl-3 text-xl font-semibold tracking-tight">
        Week
      </h2>

      {monday === null || items.length === 0 ? (
        <p className="mt-2">
          {items.length === 0
            ? "No items yet. Use the button above to load the samples."
            : "None of your items has a date, so there is no week to show. You can find them under Reminders."}
        </p>
      ) : (
        <>
          {/* Which week is on screen, with its first and last date. */}
          <p aria-live="polite" className="mt-1 font-medium">
            {weekLabel(monday)}
          </p>

          {/* The two arrows. Each moves the view by one week. */}
          <div className="mt-2 flex flex-wrap gap-2">
            <button
              type="button"
              className={arrowLook}
              onClick={() => onWeekChange(previousWeek(monday))}
            >
              <span aria-hidden="true">&larr; </span>
              Previous week
            </button>
            <button
              type="button"
              className={arrowLook}
              onClick={() => onWeekChange(nextWeek(monday))}
            >
              Next week
              <span aria-hidden="true"> &rarr;</span>
            </button>
          </div>

          <ol aria-label="Days of the week" className="mt-3 space-y-3">
            {daysOfWeek(monday).map((day) => {
              const dayItems = itemsOnDay(items, day);
              return (
                <li key={day} className="rounded-xl border border-line bg-surface p-4 shadow-sm">
                  <h3 className="text-lg font-semibold">{dayLabel(day)}</h3>
                  {dayItems.length === 0 ? (
                    <p className="mt-1 text-sm">Nothing on this day.</p>
                  ) : (
                    <ul aria-label={`Items on ${dayLabel(day)}`} className="mt-3 space-y-4">
                      {dayItems.map((item) => (
                        <ItemCard
                          key={item.id}
                          item={item}
                          family={family}
                          clashes={conflictTitles(item, dayItems)}
                        />
                      ))}
                    </ul>
                  )}
                </li>
              );
            })}
          </ol>
        </>
      )}
    </section>
  );
}

// One item on screen, as one line of a list. The weekly view uses it
// for the items under a day, and the Reminders section uses it for the
// items with no date, so an item looks the same in both places.
export function ItemCard({
  item,
  family,
  clashes,
}: {
  item: ConflictItem;
  // The family list. A tag gets its color from the child in this list.
  family: Child[];
  // The items this item clashes with on the day it is shown under.
  clashes: OtherItem[];
}) {
  const tags = tagsOfItem(item, family);
  const time = timeWords(item);
  // "Not applicable" means the item fits no child in the family list.
  // lib/childTags.ts works that out. This file only shows it.
  const forNobody = item.notApplicable === true;

  return (
    // A "Not applicable" item stays on the page, greyed out.
    <li className={forNobody ? "min-w-0 break-words opacity-70" : "min-w-0 break-words"}>
      <p className="font-medium">{item.title}</p>

      {/* The "Only if" label: the item only happens when its condition
          comes true, so it is not a firm date. The words "Only if" are
          written and the box has a dashed edge, so color is never the
          only sign. */}
      {item.onlyIf === true && (
        <p
          data-only-if-label={item.onlyIfCondition ?? ""}
          className="mt-2 rounded-lg border-2 border-dashed border-gray-500 px-2 py-1.5 text-sm"
        >
          <strong className="mr-1 rounded bg-gray-800 px-1.5 py-0.5 text-white">Only if</strong>{" "}
          {item.onlyIfCondition}
        </p>
      )}

      {time !== null && <p className="text-sm">{time}</p>}
      <p className="text-sm">{item.source}</p>

      {/* One tag for each child the item is for. The child's name is
          written on the tag, so the color is never the only sign. */}
      {!forNobody && tags.length > 0 && (
        <p className="mt-1 flex flex-wrap gap-1">
          {tags.map((tag) => (
            <span
              key={tag.name}
              data-child-tag={tag.name}
              className="rounded-full px-2.5 py-0.5 text-sm font-medium text-white"
              style={{ backgroundColor: tag.color }}
            >
              {tag.name}
            </span>
          ))}
        </p>
      )}

      {/* The "Not applicable" label, where the child tags would be. The
          words are written, so the grey is never the only sign. */}
      {forNobody && (
        <p className="mt-1 text-sm">
          <strong data-not-applicable-label className="rounded border border-current px-1.5 py-0.5">
            Not applicable
          </strong>
        </p>
      )}

      {/* The conflict flag: one line for each item this item clashes
          with on this day. The word "Conflict" is written, so the red
          is never the only sign. */}
      {clashes.map((other) => (
        <p
          key={other.id}
          data-conflict-flag={other.title}
          className="mt-2 rounded-lg border-2 border-red-700 px-2 py-1.5 text-sm"
        >
          <strong className="mr-1 rounded bg-red-700 px-1.5 py-0.5 text-white">Conflict</strong>{" "}
          with {other.title}
        </p>
      ))}

      {/* The sentence the item came from, word for word. */}
      <p className="mt-1 text-sm">
        <span className="font-medium">From the newsletter: </span>
        <q>{item.originalSentence}</q>
      </p>
    </li>
  );
}
