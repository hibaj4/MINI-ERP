import { z } from 'zod';
import { LeadStatus } from '@prisma/client';

export const createLeadSchema = z.object({
  body: z.object({
    firstName: z.string().min(1, 'First name is required'),
    lastName: z.string().min(1, 'Last name is required'),
    email: z.string().email('Invalid email format').optional().or(z.literal('')),
    phone: z.string().optional(),
    company: z.string().optional(),
    status: z.nativeEnum(LeadStatus).optional(),
    notes: z.string().optional(),
    productIds: z.array(z.string().uuid()).optional(),
  }),
});

export const updateLeadSchema = z.object({
  body: z.object({
    firstName: z.string().min(1).optional(),
    lastName: z.string().min(1).optional(),
    email: z.string().email().optional().or(z.literal('')),
    phone: z.string().optional(),
    company: z.string().optional(),
    status: z.nativeEnum(LeadStatus).optional(),
    notes: z.string().optional(),
    productIds: z.array(z.string().uuid()).optional(),
  }),
  params: z.object({
    id: z.string().uuid('Invalid lead ID'),
  }),
});

export const assignLeadSchema = z.object({
  body: z.object({
    operatorId: z.string().uuid('Invalid operator ID'),
  }),
  params: z.object({
    id: z.string().uuid('Invalid lead ID'),
  }),
});

export const convertLeadSchema = z.object({
  params: z.object({
    id: z.string().uuid('Invalid lead ID'),
  }),
  body: z.object({
    address: z.string().optional(),
    city: z.string().optional(),
    state: z.string().optional(),
    zipCode: z.string().optional(),
    country: z.string().optional(),
  }),
});

export const addCommentSchema = z.object({
  body: z.object({
    content: z.string().min(1, 'Comment content is required'),
  }),
  params: z.object({
    id: z.string().uuid('Invalid lead ID'),
  }),
});

