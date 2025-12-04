import { z } from 'zod';

export const createClientSchema = z.object({
  body: z.object({
    firstName: z.string().min(1, 'First name is required'),
    lastName: z.string().min(1, 'Last name is required'),
    email: z.string().email('Invalid email format'),
    phone: z.string().optional(),
    company: z.string().optional(),
    address: z.string().optional(),
    city: z.string().optional(),
    state: z.string().optional(),
    zipCode: z.string().optional(),
    country: z.string().optional(),
    notes: z.string().optional(),
    operatorId: z.string().uuid().optional(),
  }),
});

export const updateClientSchema = z.object({
  body: z.object({
    firstName: z.string().min(1).optional(),
    lastName: z.string().min(1).optional(),
    phone: z.string().optional(),
    company: z.string().optional(),
    address: z.string().optional(),
    city: z.string().optional(),
    state: z.string().optional(),
    zipCode: z.string().optional(),
    country: z.string().optional(),
    notes: z.string().optional(),
    operatorId: z.string().uuid().optional(),
  }),
  params: z.object({
    id: z.string().uuid('Invalid client ID'),
  }),
});

export const assignProductSchema = z.object({
  body: z.object({
    productId: z.string().uuid('Invalid product ID'),
    notes: z.string().optional(),
  }),
  params: z.object({
    id: z.string().uuid('Invalid client ID'),
  }),
});

export const addCommentSchema = z.object({
  body: z.object({
    content: z.string().min(1, 'Comment content is required'),
  }),
  params: z.object({
    id: z.string().uuid('Invalid client ID'),
  }),
});

