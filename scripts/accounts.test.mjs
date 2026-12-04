import { expect, test } from "bun:test";
import { canDeleteMember, canSignUpAs, signInBlock } from "../src/lib/session.ts";

test("a pending account cannot sign in until an Admin approves it", () => {
  expect(signInBlock("pending")).not.toBeNull();
  expect(signInBlock("approved")).toBeNull();
});

test("rejected and suspended accounts cannot sign in", () => {
  expect(signInBlock("rejected")).not.toBeNull();
  expect(signInBlock("suspended")).not.toBeNull();
});

test("only Sales Agent and Vendor can create an account", () => {
  expect(canSignUpAs("Sales Agent")).toBe(true);
  expect(canSignUpAs("Vendor")).toBe(true);
  expect(canSignUpAs("Admin")).toBe(false);
});

test("only rejected accounts can be permanently deleted", () => {
  expect(canDeleteMember({ status: "rejected", role: "Vendor" })).toBe(true);
  expect(canDeleteMember({ status: "suspended", role: "Vendor" })).toBe(false);
  expect(canDeleteMember({ status: "approved", role: "Sales Agent" })).toBe(false);
  expect(canDeleteMember({ status: "pending", role: "Sales Agent" })).toBe(false);
});
