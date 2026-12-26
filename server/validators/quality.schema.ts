import { z } from "zod";

export const qualityAssessParamSchema = z.object({
  resultId: z.string().min(1, "resultId is required"),
});

export const qualityReviewBodySchema = z.object({
  decision: z.enum(["PASS", "REJECT", "NEEDS_REVIEW", "APPROVED"]),
  reviewNotes: z.string().max(2000, "Review notes cannot exceed 2000 characters").optional(),
  rejectionReason: z.string().max(500, "Rejection reason cannot exceed 500 characters").optional(),
});

export const qualityQueueQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(100).default(50),
  offset: z.coerce.number().int().min(0).default(0),
});
