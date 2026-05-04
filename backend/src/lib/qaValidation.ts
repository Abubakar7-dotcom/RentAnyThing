import { z } from 'zod';

/**
 * Q&A validation schemas
 */

export const createQuestionSchema = z.object({
  listingId: z.string().uuid('Invalid listing ID'),
  question: z
    .string()
    .min(10, 'Question must be at least 10 characters')
    .max(1000, 'Question must be at most 1000 characters'),
});

export const answerQuestionSchema = z.object({
  answer: z
    .string()
    .min(10, 'Answer must be at least 10 characters')
    .max(2000, 'Answer must be at most 2000 characters'),
});

export type CreateQuestionInput = z.infer<typeof createQuestionSchema>;
export type AnswerQuestionInput = z.infer<typeof answerQuestionSchema>;
