import { z } from 'zod'

export const RegisterSchema = z.object({
  name:     z.string().min(2).max(100),
  email:    z.string().email(),
  password: z.string().min(8).regex(/[A-Z]/, 'Needs uppercase').regex(/[0-9]/, 'Needs number'),
  role:     z.enum(['COLLECTOR', 'ARTIST']),
})

export const ArtworkSchema = z.object({
  title:       z.string().min(2).max(255),
  description: z.string().min(10),
  medium:      z.string().min(2).max(100),
  dimensions:  z.string().max(100),
  year:        z.number().int().min(1800).max(new Date().getFullYear()).optional(),
  price:       z.number().positive(),
  category:    z.enum(['WATER_COLOR','OIL_PAINTING','ACRYLIC_PAINTING','INK_PAINTING','PASTEL_PAINTING','TRADITIONAL_PAINTING','MIXED_MEDIA_PAINTING']),
  artStyle:    z.string().max(255).optional(),
  tags:        z.array(z.string()).optional(),
  featureRequested: z.boolean().optional(),
})
