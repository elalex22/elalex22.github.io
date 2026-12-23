// Cálculos del mapa de tráfico. Los usan la página (al compilar) y el navegador.
export interface Trafico {
  sensores: number[][]; // x1, y1, x2, y2... en metros
  real: (number | null)[][]; // [hora][sensor], vehículos por hora
  gat: number[][];
  pers: number[][];
}
export type Vista = 'dif' | 'gat' | 'pers';

export const HORA_INICIAL = 20; // la hora con más tráfico del día, no la más favorable al modelo
export const TOPE = { dif: 300, error: 500 }; // veh/h a partir de los que el color ya no cambia

export const textoHora = (h: number) => `${String(h).padStart(2, '0')}:15`;

// Segunda frase del pie de la figura: explica los colores de la vista elegida
export const titulos: Record<Vista, string> = {
  dif: 'Green: my graph attention network (GAT) was closer. Orange: persistence, the simplest forecast, was closer.',
  gat: 'Error of my graph attention network (GAT), sensor by sensor: the brighter the line, the bigger the miss.',
  pers: 'Error of persistence, the simplest forecast, sensor by sensor: the brighter the line, the bigger the miss.',
};
export const leyendas: Record<Vista, [string, string]> = {
  dif: ['Baseline (persistence) closer', 'My model (GAT) closer'],
  gat: ['GAT: no error', 'GAT: off by 500 vehicles/h or more'],
  pers: ['Persistence: no error', 'Persistence: off by 500 vehicles/h or more'],
};

/** Error absoluto de un pronóstico, o null si ese sensor no tiene lectura real */
export function error(t: Trafico, serie: 'gat' | 'pers', h: number, i: number) {
  const real = t.real[h][i];
  return real === null ? null : Math.abs(t[serie][h][i] - real);
}

/** Positivo: el GAT se acercó más. Negativo: se acercó más la persistencia. */
export function ventaja(t: Trafico, h: number, i: number) {
  const g = error(t, 'gat', h, i), p = error(t, 'pers', h, i);
  return g === null || p === null ? null : p - g;
}

export function resumen(t: Trafico, h: number) {
  let n = 0, gat = 0, pers = 0;
  for (let i = 0; i < t.sensores.length; i++) {
    const v = ventaja(t, h, i);
    if (v === null) continue;
    n++;
    if (v > 10) gat++;
    else if (v < -10) pers++;
  }
  return `Of ${n.toLocaleString('en-GB')} sensors with a reading at ${textoHora(h)}, GAT was closer at ${gat} and persistence at ${pers}. At the other ${n - gat - pers} they were within 10 vehicles per hour of each other.`;
}
