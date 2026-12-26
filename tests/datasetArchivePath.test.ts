import { describe, expect, it, vi } from "vitest";
import type { AugmentationResultRepository } from "../server/repositories/AugmentationResultRepository.ts";
import type { DatasetRepository } from "../server/repositories/DatasetRepository.ts";
import type { ProductRepository } from "../server/repositories/ProductRepository.ts";
import type { QualityAssessmentRepository } from "../server/repositories/QualityAssessmentRepository.ts";
import { DatasetService } from "../server/services/dataset/datasetService.ts";

function serviceWithItems(items: Array<Record<string, unknown>>) {
  const repo = {
    findById: vi.fn().mockResolvedValue({
      id: "ds-1",
      userId: "user-1",
      name: "Test",
      version: "1.0.0",
      splitConfig: {},
      totalProducts: 1,
      totalImages: items.length,
    }),
    findItemsByDatasetId: vi.fn().mockResolvedValue(items),
  } as unknown as DatasetRepository;
  return new DatasetService(
    repo,
    {} as ProductRepository,
    {} as AugmentationResultRepository,
    {} as QualityAssessmentRepository
  );
}

const item = (id: string, sku: string, imagePath: string, split = "train") => ({
  id,
  datasetId: "ds-1",
  productId: "prod-1",
  sku,
  split,
  imagePath,
  isOriginal: true,
  metadata: null,
  product: { name: "P" },
});

describe("DatasetService archive paths", () => {
  it("keeps ordinary SKUs unchanged in the ZIP entry name", async () => {
    const manifest = await serviceWithItems([item("abcdef1234", "RUN-01", "prod-1/orig.png")]).getDatasetManifest("ds-1", "user-1");
    expect(manifest.records[0].archivePath).toBe("images/train/RUN-01_abcdef12.png");
  });

  it("strips path separators and traversal segments from user-provided SKUs", async () => {
    const manifest = await serviceWithItems([
      item("abcdef1234", "../../etc/passwd", "prod-1/orig.PNG", "val"),
      item("12345678zz", "..", "prod-1/noext"),
    ]).getDatasetManifest("ds-1", "user-1");

    const paths = manifest.records.map((r) => r.archivePath);
    expect(paths[0]).toBe("images/val/etc_passwd_abcdef12.png");
    expect(paths[1]).toBe("images/train/sku_12345678.png");
    for (const p of paths) {
      expect(p.split("/")).toHaveLength(3);
      expect(p).not.toContain("..");
    }
  });
});
