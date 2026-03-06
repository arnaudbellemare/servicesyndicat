import { describe, it, expect } from "vitest";
import { initSentry, captureException } from "./sentry";

describe("sentry", () => {
  it("initSentry does not throw", () => {
    expect(() => initSentry()).not.toThrow();
  });

  it("captureException does not throw", () => {
    expect(() => captureException(new Error("test"))).not.toThrow();
  });
});
