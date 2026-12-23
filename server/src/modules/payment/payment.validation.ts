import { z } from "zod";

export const initiatePaymentSchema = z.object({
  enrollmentId: z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid enrollment ID"),
});

export type InitiatePaymentInput = z.infer<typeof initiatePaymentSchema>;
