import { z } from "zod";
import { defineCollection, defineConfig, fields } from "v0-cms/config";

export default defineConfig({
  collections: {
    development: defineCollection({
      label: "Development",
      body: false,
      schema: z.object({
        title: z.string().min(1),
        district: z.string(),
        introduction: z.string(),
        levels: z.number().int().min(2).max(60),
        handover: z.string(),
        floorPremium: z.number().nonnegative(),
        exterior: fields.image(),
        interior: fields.image(),
        terrace: fields.image(),
      }),
    }),
    residences: defineCollection({
      label: "Residence layouts",
      body: false,
      schema: z.object({
        title: z.string(),
        bedrooms: z.number().int().min(1).max(3),
        area: z.number().positive(),
        price: z.number().positive(),
        description: z.string(),
      }),
    }),
    finishes: defineCollection({
      label: "Finish collections",
      body: false,
      schema: z.object({
        title: z.string(),
        materials: z.string(),
        premium: z.number().nonnegative(),
        swatch: z.string().regex(/^#[0-9a-fA-F]{6}$/),
      }),
    }),
  },
});
