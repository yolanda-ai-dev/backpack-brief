// The weekly view: one week on screen, Monday to Sunday, with each item
// under its day.
//
// Each item shows its title and the name of the school or district it
// came from. Two arrows move the view back one week and forward one
// week. Later tasks add the child tags, the original sentence, and the
// conflict flag.
//
// Which item is on which day, and which week comes before or after, is
// plain code in lib/week.ts. The page above decides which week is on
// screen and remembers it.

import type { Item } from "../lib/item";
import { dayLabel, daysOfWeek, itemsOnDay, nextWeek, previousWeek, weekLabel } from "../lib/week";

// The look of the two arrows. They are tall enough to tap on a phone.
const arrowLook = "min-h-11 rounded border border-gray-400 px-3 py-2 text-base font-medium";

export default function WeekView({
  items,
  monday,
  onWeekChange,
}: {
  // The items to show.
  items: Item[];
  // The Monday of the week on screen, or null when there is no week to show.
  monday: string | null;
  // Called with the Monday of the new week when an arrow is clicked.
  onWeekChange: (monday: string) => void;
}) {

  return (
    <section aria-labelledby="week-heading" className="mt-6 w-full max-w-2xl">
      <h2 id="week-heading" className="text-xl font-semibold">
        Week
      </h2>

      {monday === null || items.length === 0 ? (
        <p className="mt-2">
          {items.length === 0
            ? "No items yet. Use the button above to load the samples."
            : "None of the items has a date."}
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
                <li key={day} className="rounded border border-gray-400 p-3">
                  <h3 className="font-semibold">{dayLabel(day)}</h3>
                  {dayItems.length === 0 ? (
                    <p className="mt-1 text-sm">Nothing on this day.</p>
                  ) : (
                    <ul aria-label={`Items on ${dayLabel(day)}`} className="mt-2 space-y-2">
                      {dayItems.map((item) => (
                        <li key={item.id} className="min-w-0 break-words">
                          <p className="font-medium">{item.title}</p>
                          <p className="text-sm">{item.source}</p>
                        </li>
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
