import { describe, expect, it } from "vitest";
import { createDatasetSchema } from "../server/validators/dataset.schema.ts";

describe("createDatasetSchema", () => {
  it("trims the dataset name and rejects whitespace-only names", () => {
    const ok = createDatasetSchema.parse({ name: "  Summer Catalog  " });
    expect(ok.name).toBe("Summer Catalog");
    expect(ok.version).toBe("1.0.0");
    expect(createDatasetSchema.safeParse({ name: "   " }).success).toBe(false);
  });

  it("accepts split ratios that sum to 1, including defaults", () => {
    expect(createDatasetSchema.safeParse({ name: "A" }).success).toBe(true);
    expect(
      createDatasetSchema.safeParse({
        name: "A",
        splitConfig: { trainRatio: 0.8, valRatio: 0.1, testRatio: 0.1 },
      }).success
    ).toBe(true);
    // 0.7 + 0.2 + 0.1 is not exactly 1 in floating point; tolerance must allow it
    expect(
      createDatasetSchema.safeParse({
        name: "A",
        splitConfig: { trainRatio: 0.7, valRatio: 0.2, testRatio: 0.1 },
      }).success
    ).toBe(true);
  });

  it("rejects split ratios that do not sum to 1", () => {
    const res = createDatasetSchema.safeParse({
      name: "A",
      splitConfig: { trainRatio: 0.9, valRatio: 0.5, testRatio: 0.5 },
    });
    expect(res.success).toBe(false);
  });

  it("fills in default ratios for a partial split config that still sums to 1", () => {
    const res = createDatasetSchema.safeParse({ name: "A", splitConfig: { randomSeed: 7 } });
    expect(res.success).toBe(true);
    if (res.success) {
      expect(res.data.splitConfig?.trainRatio).toBe(0.7);
      expect(res.data.splitConfig?.randomSeed).toBe(7);
    }
  });
});
