import { z } from 'zod'

export const registerSchema = z.object({
  name: z.string().min(2).max(100),
  email: z.string().email(),
  password: z.string().min(8).regex(/[A-Z]/, 'Need uppercase').regex(/[0-9]/, 'Need number'),
  role: z.enum(['COLLECTOR', 'ARTIST']),
})

export const artworkSchema = z.object({
  title: z.string().min(2).max(255),
  description: z.string().min(10),
  medium: z.string().min(2).max(100),
  dimensions: z.string().min(1).max(100),
  year: z.number().int().min(1800).max(new Date().getFullYear()).optional(),
  price: z.number().positive(),
  category: z.enum(['WATER_COLOR','OIL_PAINTING','ACRYLIC_PAINTING','INK_PAINTING','PASTEL_PAINTING','TRADITIONAL_PAINTING','MIXED_MEDIA_PAINTING']),
  artStyle: z.string().max(255).optional(),
  tags: z.array(z.string()).optional(),
  featureRequested: z.boolean().optional(),
})

export const orderSchema = z
  .object({
    artworkId: z.string().min(8).max(64).optional(),
    artworkIds: z.array(z.string().min(8).max(64)).min(1).max(50).optional(),
    shippingName: z.string().min(2),
    shippingEmail: z.string().email(),
    shippingAddress: z.string().min(5),
    shippingCity: z.string().min(2),
    shippingCountry: z.string().min(2),
    shippingPhone: z.string().optional(),
    notes: z.string().optional(),
  })
  .refine((d) => !!(d.artworkId || (d.artworkIds && d.artworkIds.length > 0)), {
    message: 'Provide artworkId or artworkIds',
    path: ['artworkId'],
  })

export const cartCheckoutSchema = z.object({
  shippingName: z.string().min(2),
  shippingEmail: z.string().email(),
  shippingAddress: z.string().min(5),
  shippingCity: z.string().min(2),
  shippingCountry: z.string().min(2),
  shippingPhone: z.string().optional(),
  notes: z.string().optional(),
})
