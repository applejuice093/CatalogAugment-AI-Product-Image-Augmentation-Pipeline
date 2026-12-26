import { describe, expect, it } from "vitest";
import {
  qualityQueueQuerySchema,
  qualityReviewBodySchema,
} from "../server/validators/quality.schema.ts";

describe("qualityReviewBodySchema", () => {
  it("accepts notes within the length limits", () => {
    const res = qualityReviewBodySchema.safeParse({
      decision: "REJECT",
      reviewNotes: "Edges look soft",
      rejectionReason: "Foreground altered",
    });
    expect(res.success).toBe(true);
  });

  it("rejects overly long review notes and rejection reasons", () => {
    expect(
      qualityReviewBodySchema.safeParse({ decision: "PASS", reviewNotes: "x".repeat(2001) }).success
    ).toBe(false);
    expect(
      qualityReviewBodySchema.safeParse({ decision: "REJECT", rejectionReason: "x".repeat(501) }).success
    ).toBe(false);
  });
});

describe("qualityQueueQuerySchema", () => {
  it("coerces query strings and applies defaults", () => {
    expect(qualityQueueQuerySchema.parse({})).toEqual({ limit: 50, offset: 0 });
    expect(qualityQueueQuerySchema.parse({ limit: "10", offset: "20" })).toEqual({ limit: 10, offset: 20 });
  });

  it("rejects fractional, negative and out-of-range pagination values", () => {
    expect(qualityQueueQuerySchema.safeParse({ limit: "2.5" }).success).toBe(false);
    expect(qualityQueueQuerySchema.safeParse({ offset: "-1" }).success).toBe(false);
    expect(qualityQueueQuerySchema.safeParse({ limit: "101" }).success).toBe(false);
  });
});
