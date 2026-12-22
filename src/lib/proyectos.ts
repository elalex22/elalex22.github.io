import { getCollection, type CollectionEntry } from 'astro:content';

export type Proyecto = CollectionEntry<'proyectos'>;

const porOrden = (a: Proyecto, b: Proyecto) =>
  a.data.orden - b.data.orden || (b.data.date?.getTime() ?? 0) - (a.data.date?.getTime() ?? 0);

export async function listar(tipo: 'case' | 'brief') {
  return (await getCollection('proyectos', (p) => p.data.tipo === tipo)).sort(porOrden);
}

export const fechaDe = (p: Proyecto) =>
  p.data.date?.toLocaleDateString('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' });

/** "Finance. In progress, phase 1 of 5 done" */
export function contextoDe(p: Proyecto) {
  const { dominio, contexto, estado } = p.data;
  return [dominio, [estado === 'en-curso' && 'In progress', contexto].filter(Boolean).join(', ')].filter(Boolean).join('. ');
}

export const urlDe = (p: Proyecto) => `/work/${p.id}/`;
