import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Ficha de un proyecto. strictObject: un campo mal escrito hace fallar la compilación.
const proyectos = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/proyectos' }),
  schema: ({ image }) =>
    z
      .strictObject({
        title: z.string(),
        description: z.string(),
        tipo: z.enum(['case', 'brief']), // case: página propia. brief: una línea en "More work"
        repo: z.url(),
        estado: z.enum(['terminado', 'en-curso']).default('terminado'),
        categories: z.array(z.string()).default([]),
        destacado: z.boolean().default(false), // true: aparece en la portada
        orden: z.number().default(99), // de menor a mayor; a igualdad, primero lo más reciente
        date: z.coerce.date().optional(),
        image: image().optional(),
        imageAlt: z.string().optional(),
        pregunta: z.string().optional(),
        resultado: z.string().optional(), // una frase para el listado /work/; si falta, sale la descripción
        figura: z.enum(['trafico', 'equipo', 'impago']).optional(), // ver components/figuras/Figura.astro
        notas: z.array(z.string()).default([]),
        enlaces: z.array(z.strictObject({ texto: z.string(), url: z.url() })).default([]),
      })
      .refine((p) => p.tipo !== 'case' || p.pregunta, {
        path: ['pregunta'],
        message: 'Un proyecto de tipo "case" necesita el campo "pregunta".',
      })
      .refine((p) => p.tipo !== 'brief' || !p.destacado, {
        path: ['destacado'],
        message: 'Solo un proyecto de tipo "case" puede ser destacado.',
      })
      .refine((p) => !p.image || p.imageAlt, {
        path: ['imageAlt'],
        message: 'Si hay "image", describe la imagen en "imageAlt".',
      }),
});

export const collections = { proyectos };
