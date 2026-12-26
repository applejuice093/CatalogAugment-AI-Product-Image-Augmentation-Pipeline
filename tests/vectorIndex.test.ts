import { describe, expect, it } from "vitest";
import type { IndexedCatalogItem } from "../server/services/evaluation/types.ts";
import { VectorIndex } from "../server/services/evaluation/vectorIndex.ts";

describe("VectorIndex Unit Tests", () => {
  it("indexes items and accurately ranks candidate vectors by cosine similarity", () => {
    const index = new VectorIndex();

    // Create 3 simple 4-dimensional unit vectors
    const item1: IndexedCatalogItem = {
      id: "item-1",
      productId: "prod-shoe",
      sku: "SHOE-001",
      imagePath: "shoe.png",
      isAugmented: false,
      augmentationType: "original",
      embedding: [1, 0, 0, 0],
    };

    const item2: IndexedCatalogItem = {
      id: "item-2",
      productId: "prod-shirt",
      sku: "SHIRT-001",
      imagePath: "shirt.png",
      isAugmented: false,
      augmentationType: "original",
      embedding: [0, 1, 0, 0],
    };

    const item3: IndexedCatalogItem = {
      id: "item-3",
      productId: "prod-hat",
      sku: "HAT-001",
      imagePath: "hat.png",
      isAugmented: false,
      augmentationType: "original",
      embedding: [0.7071, 0.7071, 0, 0],
    };

    index.addAll([item1, item2, item3]);
    expect(index.size()).toBe(3);

    // Query close to item 1
    const query = [0.95, 0.05, 0, 0];
    const results = index.search(query, 2);

    expect(results).toHaveLength(2);
    expect(results[0].productId).toBe("prod-shoe");
    expect(results[0].similarityScore).toBeCloseTo(0.95, 2);
    expect(results[1].productId).toBe("prod-hat");
  });
});

describe("VectorIndex robustness", () => {
  const make = (id: string, embedding: number[]): IndexedCatalogItem => ({
    id,
    productId: id,
    sku: id,
    imagePath: `${id}.png`,
    isAugmented: false,
    augmentationType: "original",
    embedding,
  });

  it("skips indexed embeddings whose dimension differs from the query", () => {
    const index = new VectorIndex();
    index.addAll([make("good", [1, 0, 0]), make("wrong-dim", [1, 0]), make("other", [0, 1, 0])]);

    const results = index.search([1, 0, 0], 5);

    expect(results.map((r) => r.itemId)).toEqual(["good", "other"]);
    expect(results.every((r) => Number.isFinite(r.similarityScore))).toBe(true);
  });

  it("returns no results for topK <= 0 and all results for a non-finite topK", () => {
    const index = new VectorIndex();
    index.addAll([make("a", [1, 0]), make("b", [0, 1]), make("c", [0.5, 0.5])]);

    expect(index.search([1, 0], 0)).toHaveLength(0);
    expect(index.search([1, 0], -2)).toHaveLength(0);
    expect(index.search([1, 0], Number.NaN)).toHaveLength(3);
    expect(index.search([1, 0], 2.9)).toHaveLength(2);
  });
});
