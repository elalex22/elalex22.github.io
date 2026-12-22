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

export const titulos: Record<Vista, string> = {
  dif: 'Which forecast was closer, sensor by sensor',
  gat: 'Error of the graph attention network (GAT)',
  pers: 'Error of the persistence baseline',
};
export const leyendas: Record<Vista, [string, string]> = {
  dif: ['Persistence closer by 300', 'GAT closer by 300 veh/h'],
  gat: ['No error', 'Off by 500 veh/h or more'],
  pers: ['No error', 'Off by 500 veh/h or more'],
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
  return `Of ${n.toLocaleString('en-GB')} sensors with a reading at ${textoHora(h)}, GAT was closer at ${gat} and persistence at ${pers}. At the other ${n - gat - pers} they were within 10 veh/h of each other.`;
}
