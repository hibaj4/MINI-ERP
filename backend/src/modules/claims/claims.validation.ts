import { z } from 'zod';
import { ClaimStatus } from '@prisma/client';

export const createClaimSchema = z.object({
  body: z.object({
    title: z.string().min(1, 'Title is required'),
    description: z.string().min(1, 'Description is required'),
  }),
});

export const updateClaimSchema = z.object({
  body: z.object({
    title: z.string().min(1).optional(),
    description: z.string().min(1).optional(),
    status: z.nativeEnum(ClaimStatus).optional(),
  }),
  params: z.object({
    id: z.string().uuid('Invalid claim ID'),
  }),
});

export const assignClaimSchema = z.object({
  body: z.object({
    assigneeId: z.string().uuid('Invalid assignee ID'),
  }),
  params: z.object({
    id: z.string().uuid('Invalid claim ID'),
  }),
});

export const updateStatusSchema = z.object({
  body: z.object({
    status: z.nativeEnum(ClaimStatus),
  }),
  params: z.object({
    id: z.string().uuid('Invalid claim ID'),
  }),
});

export const addCommentSchema = z.object({
  body: z.object({
    content: z.string().min(1, 'Comment content is required'),
  }),
  params: z.object({
    id: z.string().uuid('Invalid claim ID'),
  }),
});

