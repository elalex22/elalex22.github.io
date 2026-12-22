import { getCollection, type CollectionEntry } from 'astro:content';

export type Proyecto = CollectionEntry<'proyectos'>;

const porOrden = (a: Proyecto, b: Proyecto) =>
  a.data.orden - b.data.orden || (b.data.date?.getTime() ?? 0) - (a.data.date?.getTime() ?? 0);

export async function listar(tipo: 'case' | 'brief') {
  return (await getCollection('proyectos', (p) => p.data.tipo === tipo)).sort(porOrden);
}

export const urlDe = (p: Proyecto) => `/work/${p.id}/`;
