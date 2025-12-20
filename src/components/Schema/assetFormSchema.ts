import { z } from 'zod';

// Asset Form Schema
export const assetFormSchema = z.object({
  assetName: z.string().min(1, 'Asset Name is required'),
  modelName: z.string().optional(),
  category: z.string().optional(),
  assetType: z.string().optional(),
  uniqueId: z.string().min(1, 'Unique ID is required'),
  assignedFrom: z.string().optional(),
  amount: z
    .string()
    .optional()
    .refine(
      (val) => !val || /^\d+(\.\d{1,2})?$/.test(val),
      'Amount must be a valid number'
    ),
  identificationName: z.string().optional(),
  identificationType: z.string().optional(),
  assignedTo: z.string().optional(),
  maintainedBy: z.string().optional(),
  assignedBy: z.string().optional(),
  remark: z.string().optional(),
  images: z.array(z.any()).optional().default([]),
});

export type AssetFormSchemaType = z.infer<typeof assetFormSchema>;

