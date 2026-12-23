import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Ficha de un proyecto. strictObject: un campo mal escrito hace fallar la compilación.
const proyectos = defineCollection({
  // Los archivos que empiezan por _ (la plantilla) no se publican: Astro no los ignora por su cuenta
  loader: glob({ pattern: ['**/*.md', '!**/_*'], base: './src/content/proyectos' }),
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
        dominio: z.string().optional(), // sector: Mobility, Industry, Finance...
        contexto: z.string().optional(), // de dónde sale o cómo va, p. ej. "phase 1 of 5 done"
        cifra: z.string().optional(), // la cifra grande; si falta, sale la descripción
        cifraTexto: z.string().optional(), // qué significa la cifra, seguido de ella: "lower error than..."
        frase: z.string().optional(), // una frase para la tarjeta de la portada; si falta, sale la pregunta
        tecnologias: z.array(z.string()).max(5).default([]), // de 3 a 5, solo las que usa el código del repo
        figura: z.enum(['trafico', 'equipo', 'impago']).optional(), // ver components/figuras/Figura.astro y Miniatura.astro
        notas: z.array(z.string()).default([]),
        enlaces: z.array(z.strictObject({ texto: z.string(), url: z.url(), nota: z.string().optional() })).default([]),
      })
      .refine((p) => p.tipo !== 'case' || p.pregunta, {
        path: ['pregunta'],
        message: 'Un proyecto de tipo "case" necesita el campo "pregunta".',
      })
      .refine((p) => !p.cifra || p.cifraTexto, {
        path: ['cifraTexto'],
        message: 'Si hay "cifra", explica qué significa en "cifraTexto".',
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
