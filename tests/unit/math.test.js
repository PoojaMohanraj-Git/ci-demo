// UNIT TEST: checks one small function on its own, no browser.
import { describe, it, expect } from "vitest";
import { add } from "../../src/math.js";

describe("add()", () => {
  it("adds two positive numbers", () => {
    expect(add(2, 3)).toBe(5);
  });

  it("adds negative numbers", () => {
    expect(add(-4, 1)).toBe(-3);
  });

  it("adds zero", () => {
    expect(add(7, 0)).toBe(7);
  });
});
