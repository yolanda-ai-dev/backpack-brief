// The plain code behind what one item shows on screen: its child tags
// with their colors, and its time in words.
//
// This file decides nothing about who an item is for. That is worked
// out by lib/childTags.ts, which puts the children's names on the item.
// This file only looks up each name in the family list to find the
// child's color.
//
// This is plain code. It does not ask the AI and it does not use the
// network, so the same input always gives the same result.
//
// This file holds no dates, no names, and no answers.

import type { Child } from "./child";
import { isColor } from "./family.ts";

// One tag on an item: the child's name and the child's color.
export type ChildTag = {
  name: string;
  color: string;
};

// The color of a tag when a child's saved color cannot be read.
// It is a grey dark enough for white words.
export const TAG_FALLBACK_COLOR = "#4b5563";

// The tags of one item, in family-list order.
//
// The item carries the names of the children it is for. Each name is
// looked up in the family list as it is now, so a tag always has the
// color the child has today. A name that is no longer in the family
// list gives no tag. An item with no names gives an empty list.
export function tagsOfItem(item: { childNames?: unknown }, children: Child[]): ChildTag[] {
  const names = Array.isArray(item.childNames) ? item.childNames : [];
  return children
    .filter((child) => names.includes(child.name))
    .map((child) => ({
      name: child.name,
      color: isColor(child.color) ? child.color : TAG_FALLBACK_COLOR,
    }));
}

// Turn a time on a 24-hour clock, like "18:30", into words: "6:30 PM".
// null when the time is missing or cannot be read.
export function timeLabel(time: string | null): string | null {
  if (typeof time !== "string") return null;
  const parts = /^(\d{1,2}):(\d{2})$/.exec(time.trim());
  if (parts === null) return null;

  const hours = Number(parts[1]);
  const minutes = parts[2];
  if (hours > 23 || Number(minutes) > 59) return null;

  // Before noon is AM, from noon on is PM.
  const half = hours < 12 ? "AM" : "PM";
  // On a 12-hour clock, hour 0 and hour 12 are both written as 12.
  const hourOnClock = hours % 12 === 0 ? 12 : hours % 12;
  return `${hourOnClock}:${minutes} ${half}`;
}

// The time of an item in words: "12:15 PM", or "6:00 PM to 7:30 PM"
// when it also has an end time. null when the item has no start time.
export function timeWords(item: { startTime: string | null; endTime: string | null }): string | null {
  const start = timeLabel(item.startTime);
  if (start === null) return null;
  const end = timeLabel(item.endTime);
  return end === null ? start : `${start} to ${end}`;
}
