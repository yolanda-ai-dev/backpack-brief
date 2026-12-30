// The to-do list: the action items, each with a checkbox.
//
// It shows the action items of every week, soonest first, so it does
// not change when the week on screen changes. Each to-do shows its
// title, the day it is due, the name of the school or district it came
// from, and a tag for each child it is for. A checked to-do shows the
// word "Done" and its title is crossed out. A to-do that only happens
// if something else happens first shows "Only if" and its condition.
//
// Which items are in the list is plain code in lib/todo.ts. The page
// above keeps the checkmarks and saves them on the device. This file
// decides nothing about an item.

import { useState } from "react";
import type { Child } from "../lib/child";
import type { ConflictItem } from "../lib/conflicts";
import { tagsOfItem } from "../lib/itemDisplay";
import { dueWords, isChecked, todoItems } from "../lib/todo";

export default function TodoSection({
  items,
  family,
  checkedIds,
  onToggle,
}: {
  // All the items. Only the action items with a date are shown here.
  items: ConflictItem[];
  // The family list. A tag gets its color from the child in this list.
  family: Child[];
  // The ids of the items that are checked off.
  checkedIds: string[];
  // Called with the id of a to-do when its checkbox is clicked.
  // Returns true when the new checkmarks were saved on the device.
  onToggle: (id: string) => boolean;
}) {
  // true when the last checkmark could not be saved on the device.
  const [saveFailed, setSaveFailed] = useState(false);

  const todos = todoItems(items);

  return (
    <section aria-labelledby="todo-heading" className="mt-6 w-full max-w-2xl">
      <h2 id="todo-heading" className="border-l-4 border-accent pl-3 text-xl font-semibold tracking-tight">
        To-do list
      </h2>

      {todos.length === 0 ? (
        <p className="mt-2">No to-dos with a date yet. Things with no date are under Reminders.</p>
      ) : (
        <>
          <p className="mt-1 text-sm">Things to do from every week, soonest first.</p>
          <ul aria-label="To-do list" className="mt-3 space-y-4 rounded-xl border border-line bg-surface p-4 shadow-sm">
            {todos.map((item) => {
              const done = isChecked(checkedIds, item.id);
              const due = dueWords(item);
              const tags = tagsOfItem(item, family);
              const boxId = `todo-${item.id}`;
              return (
                <li key={item.id} data-todo-done={done ? "yes" : "no"} className="min-w-0 break-words">
                  {/* The checkbox and the title. A click on the title
                      also checks the box. The row is tall enough to tap
                      on a phone. */}
                  <div className="flex min-h-11 items-start gap-3">
                    <input
                      id={boxId}
                      type="checkbox"
                      className="mt-1 h-6 w-6 shrink-0 accent-teal-700"
                      checked={done}
                      onChange={() => setSaveFailed(!onToggle(item.id))}
                    />
                    <label htmlFor={boxId} className="min-w-0 font-medium">
                      {/* A done to-do is crossed out, and the word
                          "Done" is written, so the look is never the
                          only sign. */}
                      <span className={done ? "line-through" : ""}>{item.title}</span>
                      {done && (
                        <>
                          {" "}
                          <strong
                            data-done-label
                            className="rounded border border-current px-1.5 py-0.5 text-sm"
                          >
                            Done
                          </strong>
                        </>
                      )}
                    </label>
                  </div>

                  {/* A to-do that only happens if something else happens
                      first shows "Only if" and its condition, the same
                      way as in the week, so it is not read as firm. */}
                  {item.onlyIf === true && (
                    <p
                      data-only-if-label={item.onlyIfCondition ?? ""}
                      className="mt-1 rounded border-2 border-dashed border-gray-500 px-2 py-1 text-sm"
                    >
                      <strong className="mr-1 rounded bg-gray-800 px-1.5 py-0.5 text-white">Only if</strong>{" "}
                      {item.onlyIfCondition}
                    </p>
                  )}

                  {due !== null && <p className="text-sm">Due {due}</p>}
                  <p className="text-sm">{item.source}</p>

                  {/* One tag for each child the to-do is for, the same
                      way as in the week. */}
                  {tags.length > 0 && (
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
                </li>
              );
            })}
          </ul>
        </>
      )}

      {saveFailed && (
        <p role="alert" className="mt-3 rounded border border-gray-700 p-3 text-sm">
          The checkmark could not be saved on this device. Your last change may be lost when you
          reload the page. This can happen when the browser&apos;s storage is full or turned off.
        </p>
      )}
    </section>
  );
}
