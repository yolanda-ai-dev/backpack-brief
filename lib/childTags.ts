// Match grades to children.
//
// Every item says where it came from (its source) and who it is for
// ("all", or a list of grades). Every child has a school and a grade.
// This file puts the two together: it gives each item the names of the
// children it is for, or marks it "not applicable" when it is for none.
//
// This is plain code. It does not ask the AI and it does not use the
// network, so the same list always gives the same result.
//
// This file holds no dates, no names, and no answers. It only compares
// the items and the children it is given.

import type { Item } from "./item";
import type { Child } from "./child";

// An item with its child tags added.
export type TaggedItem = Item & {
  // The names of the children the item is for, in family-list order.
  childNames: string[];

  // true when the item is for none of the children. It then has no
  // child name.
  notApplicable: boolean;
};

// true when two names are the same, not counting capital letters or
// spaces at the ends.
function sameName(nameA: string, nameB: string): boolean {
  return nameA.trim().toLowerCase() === nameB.trim().toLowerCase();
}

// The rule: is this one item for this one child?
// districtSources is the list of source names that are a district, not
// a school.
export function isForChild(item: Item, child: Child, districtSources: string[]): boolean {
  // Step 1: the place. A district item reaches every school. A school
  // item reaches only the children at that school.
  const fromDistrict = districtSources.some((name) => sameName(name, item.source));
  if (!fromDistrict && !sameName(item.source, child.school)) return false;

  // Step 2: the grade. "all" means every grade. A list of grades means
  // the child's grade must be in the list.
  if (item.forWhom === "all") return true;
  return item.forWhom.includes(child.grade);
}

// Take the items and the family list, and return a new list where every
// item has its child names and its "not applicable" mark.
// The order stays the same. The lists given are not changed.
export function tagItems(items: Item[], children: Child[], districtSources: string[]): TaggedItem[] {
  return items.map((item) => {
    const childNames = children
      .filter((child) => isForChild(item, child, districtSources))
      .map((child) => child.name);

    return {
      ...item,
      childNames,
      notApplicable: childNames.length === 0,
    };
  });
}
