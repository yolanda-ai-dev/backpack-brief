// The Reminders section: the items that have no date.
//
// An item with no date belongs to no day, so it is not in the weekly
// view. It is shown here, the same way as an item in the week, with no
// date beside it.
//
// Which items have no date is plain code in lib/week.ts. This file
// decides nothing about an item.

import type { Child } from "../lib/child";
import type { ConflictItem } from "../lib/conflicts";
import { itemsWithNoDate } from "../lib/week";
import { ItemCard } from "./WeekView";

export default function RemindersSection({
  items,
  family,
}: {
  // All the items. Only the ones with no date are shown here.
  items: ConflictItem[];
  // The family list. A tag gets its color from the child in this list.
  family: Child[];
}) {
  const reminders = itemsWithNoDate(items);

  return (
    <section aria-labelledby="reminders-heading" className="mt-10 w-full">
      <h2 id="reminders-heading" className="text-2xl font-bold tracking-tight">
        Reminders
      </h2>

      {reminders.length === 0 ? (
        <p className="mt-2">No reminders.</p>
      ) : (
        <>
          <p className="mt-1 text-sm">Things to keep in mind. The newsletter gives no date for them.</p>
          <ul aria-label="Reminders" className="mt-3 space-y-4 rounded-xl bg-tile p-4">
            {reminders.map((item) => (
              // An item with no date is on no day, so it clashes with nothing.
              <ItemCard key={item.id} item={item} family={family} clashes={[]} />
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
