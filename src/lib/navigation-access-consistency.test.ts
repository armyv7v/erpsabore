import { describe, expect, it } from "vitest";
import { canAccessPath } from "@/lib/access-control";
import { mobileNavigation, navigationSections } from "@/lib/navigation";
import type { AppRole } from "@/lib/types/erp";

const navItems = [
  ...navigationSections.flatMap((section) => section.items),
  ...mobileNavigation,
];

describe("navigation and access-control stay consistent", () => {
  for (const item of navItems) {
    for (const role of item.roles as AppRole[]) {
      it(`${role} can open nav href ${item.href} (${item.label})`, () => {
        expect(canAccessPath(role, item.href)).toBe(true);
      });
    }
  }
});
