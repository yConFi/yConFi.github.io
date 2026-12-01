// Colecciones de contenido (API de Astro 7: loader glob + z de astro/zod).
// https://docs.astro.build/en/guides/content-collections/

import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Las listas de valores están en src/data/valores.ts, para que los tests puedan
// usarlas sin arrastrar `astro:content`.
import { CATEGORIAS_RETO, DIFICULTADES, ESTADOS_PROYECTO, PLATAFORMAS, SERIES, SISTEMAS } from './data/valores';

/**
 * Campos opcionales comunes (handoff del Laboratorio). Ninguno es obligatorio:
 * las relaciones se derivan del contenido y solo se escriben para excepciones.
 */
const comunes = {
  /** Otras formas de nombrarlo, solo para la búsqueda. */
  aliases: z.array(z.string().min(1)).optional(),
  /** Última actualización real, si la hubo. */
  actualizado: z.coerce.date().optional(),
  /**
   * Estado de la traducción del CUERPO. Sin el campo se entiende 'source': solo
   * está en castellano, y la página en inglés lo avisa.
   */
  translationStatus: z.enum(['source', 'partial', 'complete']).optional(),
  /** Relaciones escritas a mano: solo excepciones que no se pueden derivar. */
  relations: z
    .array(
      z.object({
        kind: z.enum(['walkthrough', 'technique', 'tool', 'option', 'dictionary', 'project', 'source']),
        id: z.string().min(1),
        label: z.string().optional(),
      }),
    )
    .optional(),
};

const walkthroughs = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/walkthroughs' }),
  schema: z
    .object({
    titulo: z.string().min(1),
    plataforma: z.enum(PLATAFORMAS),
    dificultad: z.enum(DIFICULTADES),
    /** Sistema operativo de la máquina. Los retos (con `categoria`) no lo llevan. */
    so: z.enum(SISTEMAS).optional(),
    /** Solo en retos tipo CTF (OSINT…): cambia la estructura de secciones y sustituye al sistema. */
    categoria: z.enum(CATEGORIAS_RETO).optional(),
    fecha: z.coerce.date(),
    tecnicas: z.array(z.string().min(1)).min(1),
    resumen: z.string().min(1),
    /** Opcional: solo si la máquina pertenece a una serie, con su nivel (Tier 0, Tier 1…). */
    serie: z
      .object({
        nombre: z.enum(SERIES),
        tier: z.number().int().min(0),
      })
      .optional(),
    /** true = no se publica (solo visible con `npm run dev`). */
    borrador: z.boolean(),
    ...comunes,
  })
    .refine((d) => Boolean(d.so) !== Boolean(d.categoria), {
      message: 'Un walkthrough lleva `so` (máquina) o `categoria` (reto), uno de los dos y no ambos.',
    }),
});

const proyectos = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/proyectos' }),
  schema: z.object({
    titulo: z.string().min(1),
    resumen: z.string().min(1),
    tecnologias: z.array(z.string().min(1)).min(1),
    estado: z.enum(ESTADOS_PROYECTO),
    /** Opcional: solo si se conoce la fecha real. */
    fecha: z.coerce.date().optional(),
    /** Opcional: repositorio público. */
    repositorio: z.url().optional(),
    /** Opcional: web pública donde se puede probar. */
    demo: z.url().optional(),
    /** true si fue un trabajo en equipo: la página lo dice siempre de forma visible. */
    equipo: z.boolean().optional(),
    /** true = no se publica (solo visible con `npm run dev`). */
    borrador: z.boolean(),
    ...comunes,
  }),
});

// Solo certificaciones ya obtenidas: un archivo por certificación.
const certificaciones = defineCollection({
  loader: glob({ pattern: '**/*.{yml,yaml}', base: './src/content/certificaciones' }),
  schema: z.object({
    titulo: z.string().min(1),
    /** Entidad que la emite (INE Security, CompTIA…). */
    emisor: z.string().min(1),
    /** Fecha de obtención. */
    fecha: z.coerce.date(),
    /** Opcional: enlace público para verificarla (Credly, página del emisor…). */
    credencial: z.url().optional(),
    /** true = no se publica (solo visible con `npm run dev`). */
    borrador: z.boolean(),
  }),
});

export const collections = { walkthroughs, proyectos, certificaciones };
