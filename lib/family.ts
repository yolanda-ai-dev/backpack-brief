// The plain code behind the family section of the page.
//
// It knows the grades a parent can choose, the colors a parent can
// choose, how to check what the parent typed, and how to add, change and
// remove a child in the family list.
//
// Nothing here talks to the browser, to a server, or to the AI. The same
// input always gives the same result. This file holds no child's name
// and no school's name.

import type { Child } from "./child";
import type { Grade } from "./item";

// Every grade a parent can choose, in school order.
// "K" is kindergarten. "1" to "12" are 1st grade to 12th grade.
export const GRADES: Grade[] = [
  "K",
  "1",
  "2",
  "3",
  "4",
  "5",
  "6",
  "7",
  "8",
  "9",
  "10",
  "11",
  "12",
];

// One color a parent can choose: a name in words, and the color itself.
export type ColorChoice = {
  name: string;
  value: string;
};

// The six colors a parent can choose from. Each one is dark enough that
// white words can be read on top of it. Red and orange are left out on
// purpose: they are kept free for the conflict flag.
export const COLOR_CHOICES: ColorChoice[] = [
  { name: "Teal", value: "#0F766E" },
  { name: "Purple", value: "#7C3AED" },
  { name: "Blue", value: "#1D4ED8" },
  { name: "Green", value: "#15803D" },
  { name: "Pink", value: "#BE185D" },
  { name: "Brown", value: "#78350F" },
];

// What the parent has typed and chosen in the form, before it is checked.
// Everything is text here. An empty text means "nothing chosen yet".
export type ChildForm = {
  name: string;
  grade: string;
  school: string;
  color: string;
};

// true when the text is one of the grades in GRADES.
export function isGrade(text: string): text is Grade {
  return (GRADES as string[]).includes(text);
}

// The words shown for a grade: "Kindergarten", "1st grade", "7th grade".
// A grade this file does not know is shown as it is.
export function gradeLabel(grade: string): string {
  if (!isGrade(grade)) return grade;
  if (grade === "K") return "Kindergarten";
  if (grade === "1") return "1st grade";
  if (grade === "2") return "2nd grade";
  if (grade === "3") return "3rd grade";
  return `${grade}th grade`;
}

// true when the text is a color written like "#2563eb": a # sign and
// six letters or digits.
export function isColor(text: string): boolean {
  return /^#[0-9a-fA-F]{6}$/.test(text);
}

// true when two colors are the same, whether written in big or small letters.
function sameColor(a: string, b: string): boolean {
  return a.toLowerCase() === b.toLowerCase();
}

// The name in words for a color, for example "Teal". A color that is not
// one of the choices is shown as it is written.
export function colorName(color: string): string {
  const choice = COLOR_CHOICES.find((entry) => sameColor(entry.value, color));
  return choice ? choice.name : color;
}

// The first color no child in the family has yet. The form starts on
// this color, so a new child gets a different color without the parent
// having to think about it. When every color is taken, it is the first one.
export function firstFreeColor(children: Child[]): string {
  const free = COLOR_CHOICES.find(
    (choice) => !children.some((child) => sameColor(child.color, choice.value)),
  );
  return (free ?? COLOR_CHOICES[0]).value;
}

// An empty form for a new child, already set to a free color.
export function emptyForm(children: Child[]): ChildForm {
  return { name: "", grade: "", school: "", color: firstFreeColor(children) };
}

// The form filled in with a child who is already in the list.
export function formFromChild(child: Child): ChildForm {
  return {
    name: child.name,
    grade: child.grade,
    school: child.school,
    color: child.color,
  };
}

// Check what the parent typed.
//
// Returns a short message in plain words when something is missing or
// wrong, and null when everything is fine.
//
// "others" is the rest of the family: every child except the one being
// changed. Two children cannot have the same name, because their tags
// could not be told apart. Two children cannot have the same color
// either. A child who is being changed keeps their own color: only a
// color that another child has is refused.
export function checkForm(form: ChildForm, others: Child[]): string | null {
  const name = form.name.trim();
  const school = form.school.trim();

  if (name === "") return "Type the child's name.";
  if (!isGrade(form.grade)) return "Choose a grade.";
  if (school === "") return "Type the name of the child's school.";
  if (!isColor(form.color)) return "Choose a color.";

  const taken = others.some((child) => child.name.trim().toLowerCase() === name.toLowerCase());
  if (taken) return `There is already a child named ${name}. Use a different name.`;

  const owner = others.find((child) => sameColor(child.color, form.color));
  if (owner) {
    // Is any color in the list still free? If not, say so plainly.
    const oneIsFree = COLOR_CHOICES.some(
      (choice) => !others.some((child) => sameColor(child.color, choice.value)),
    );
    if (!oneIsFree) return "All six colors are in use, and each child needs their own. A color becomes free when the child who has it is removed.";

    // Name the color in words when it is one of the choices.
    const isAChoice = COLOR_CHOICES.some((choice) => sameColor(choice.value, form.color));
    const words = isAChoice ? colorName(form.color) : "that color";
    return `${owner.name} already has ${words}. Choose a different color.`;
  }

  return null;
}

// Turn a checked form into a child. Spaces at the start and the end of
// the name and the school are dropped.
// Returns null when the form does not pass checkForm.
export function childFromForm(form: ChildForm, others: Child[]): Child | null {
  if (checkForm(form, others) !== null) return null;
  if (!isGrade(form.grade)) return null;
  return {
    name: form.name.trim(),
    grade: form.grade,
    school: form.school.trim(),
    color: form.color,
  };
}

// The family without the child at one place in the list.
// The list given is not changed. A new list is returned.
export function removeChild(children: Child[], index: number): Child[] {
  return children.filter((_, place) => place !== index);
}

// Add a child at the end of the family.
// Returns the new list, or null when the form does not pass checkForm.
export function addChild(children: Child[], form: ChildForm): Child[] | null {
  const child = childFromForm(form, children);
  if (child === null) return null;
  return [...children, child];
}

// Replace the child at one place in the list with what is in the form.
// Returns the new list, or null when the form does not pass checkForm
// or there is no child at that place.
export function changeChild(children: Child[], index: number, form: ChildForm): Child[] | null {
  if (index < 0 || index >= children.length) return null;
  const child = childFromForm(form, removeChild(children, index));
  if (child === null) return null;
  return children.map((old, place) => (place === index ? child : old));
}
