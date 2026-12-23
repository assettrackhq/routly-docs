import { defineCollection } from 'astro:content';
import { docsLoader } from '@astrojs/starlight/loaders';
import { docsSchema } from '@astrojs/starlight/schema';
import { z } from 'astro/zod';

export const collections = {
  docs: defineCollection({
    loader: docsLoader(),
    schema: docsSchema({
      extend: z.object({
        roles: z.array(z.enum(['Integrator', 'Dispatcher', 'Everyone'])).default([]),
        lastChecked: z.coerce.date().optional(),
        earlyAccess: z.boolean().default(false),
      }),
    }),
  }),
};
