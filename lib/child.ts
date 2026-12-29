// The shape of one child in the family list.
//
// The parent types these four things in for each child. This file only
// describes the fields. It holds no names and no answers.

import type { Grade } from "./item";

export type Child = {
  // The child's name, for example "Sam". It is shown on the child's tags.
  name: string;

  // The child's grade: "K" for kindergarten, "1" to "12" for the others.
  grade: Grade;

  // The name of the child's school. It must be written the same way as
  // the source of that school's newsletter items.
  school: string;

  // The color of the child's tags, for example "#2563eb".
  color: string;
};
