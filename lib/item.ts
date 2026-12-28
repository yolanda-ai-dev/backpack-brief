// The shape of one item.
//
// An item is one thing pulled out of a newsletter: an event, a deadline,
// or a reminder. The AI returns a list of items in this shape. The plain
// code (duplicates, child tags, conflicts) reads items in this shape.
//
// This file only describes the fields. It holds no dates and no answers.

// The three kinds of item.
// - "event":    something that happens (a concert, a field trip, no school).
// - "deadline": something that is due (a permission slip, a form).
// - "reminder": something to keep in mind, often with no date.
export type ItemKind = "event" | "deadline" | "reminder";

// One school grade, written as text.
// "K" is kindergarten. "1" to "12" are 1st grade to 12th grade.
export type Grade =
  | "K"
  | "1"
  | "2"
  | "3"
  | "4"
  | "5"
  | "6"
  | "7"
  | "8"
  | "9"
  | "10"
  | "11"
  | "12";

// Who an item is for.
// - "all" means every student of the source. For a school, that is the
//   whole school. For the district, that is every school.
// - A list of grades means only those grades, for example ["3"] or ["K"].
export type ForWhom = "all" | Grade[];

export type Item = {
  // A short name that is different for every item, for example "maple-04".
  id: string;

  // A few words that say what the item is, for example "Family Math Night".
  title: string;

  // The day of the item, written like "2027-01-14".
  // null means the item has no date.
  date: string | null;

  // The last day, for an item that runs over several days, written the
  // same way. null means the item is on one day only, or has no date.
  endDate: string | null;

  // When it starts, on a 24-hour clock, written like "18:30".
  // null means no start time was given.
  startTime: string | null;

  // When it ends, written the same way. null means no end time was given.
  endTime: string | null;

  // Event, deadline, or reminder. See ItemKind above.
  kind: ItemKind;

  // true when the parent has to do something (sign, pay, send, bring).
  // false when the item is only something to know about.
  actionNeeded: boolean;

  // The name of the school or district whose newsletter the item came
  // from, for example "Maple Grove Elementary".
  source: string;

  // Who the item is for: "all", or a list of grades. See ForWhom above.
  forWhom: ForWhom;

  // true when the item only happens if something else happens first.
  // false for an ordinary, firm item.
  onlyIf: boolean;

  // The condition, in words, when onlyIf is true.
  // null when onlyIf is false.
  onlyIfCondition: string | null;

  // The sentence from the newsletter that the item came from,
  // copied word for word.
  originalSentence: string;
};
