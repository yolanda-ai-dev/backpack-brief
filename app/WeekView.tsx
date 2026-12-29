// The weekly view: one week on screen, Monday to Sunday, with each item
// under its day.
//
// For now each item shows its title and the name of the school or
// district it came from. Later tasks add the week arrows, the child
// tags, the original sentence, and the conflict flag.
//
// Which week is shown, and which item is on which day, is plain code in
// lib/week.ts.

import type { Item } from "../lib/item";
import { dayLabel, daysOfWeek, itemsOnDay, openingWeek, weekLabel } from "../lib/week";

export default function WeekView({ items }: { items: Item[] }) {
  // The Monday of the week to show, worked out from the items.
  const monday = openingWeek(items);

  return (
    <section aria-labelledby="week-heading" className="mt-6 w-full max-w-2xl">
      <h2 id="week-heading" className="text-xl font-semibold">
        Week
      </h2>

      {monday === null ? (
        <p className="mt-2">
          {items.length === 0
            ? "No items yet. Use the button above to load the samples."
            : "None of the items has a date."}
        </p>
      ) : (
        <>
          <p className="mt-1 font-medium">{weekLabel(monday)}</p>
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
