import { expect, test } from "bun:test";
import { canDeleteMember, canSignUpAs, shippingType, signInBlock } from "../src/lib/session.ts";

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

test("only rejected and suspended accounts can be permanently deleted", () => {
  expect(canDeleteMember({ status: "rejected", role: "Vendor" })).toBe(true);
  expect(canDeleteMember({ status: "suspended", role: "Vendor" })).toBe(true);
  expect(canDeleteMember({ status: "suspended", role: "Admin" })).toBe(false);
  expect(canDeleteMember({ status: "approved", role: "Sales Agent" })).toBe(false);
  expect(canDeleteMember({ status: "pending", role: "Sales Agent" })).toBe(false);
});

test("shipping type defaults to Standard Shipping", () => {
  expect(shippingType(undefined)).toBe("Standard Shipping");
  expect(shippingType("Overnight")).toBe("Standard Shipping");
  expect(shippingType("Express Shipping")).toBe("Express Shipping");
});
