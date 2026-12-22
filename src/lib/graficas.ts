// Trazos de las gráficas, en coordenadas de 0 a 1000. Los comparten las figuras grandes y las miniaturas.
import equipo from '../data/equipo.json';
import impago from '../data/impago.json';

export const MAX_VIBRACION = 6.5;
const nube = (puntos: number[][]) =>
  puntos.map(([c, v]) => `M${Math.round(c * 1000)} ${Math.round(1000 - (v / MAX_VIBRACION) * 1000)}h.1`).join('');
export const trazosEquipo = { normal: nube(equipo.normal), otros: nube(equipo.otros), evento: nube(equipo.evento) };

export const MAX_IMPAGO = 5;
const INICIO = 2002, FIN = 2026;
/** Posición de un mes ("2020-03") en el eje, en % */
export const enX = (f: string) => ((Number(f.slice(0, 4)) + (Number(f.slice(5)) - 1) / 12 - INICIO) / (FIN - INICIO)) * 100;
const linea = (k: 1 | 2) =>
  'M' + (impago as [string, number, number][]).map((r) => `${(enX(r[0]) * 10).toFixed(1)} ${(1000 - (r[k] / MAX_IMPAGO) * 1000).toFixed(1)}`).join('L');
export const trazosImpago = { principal: linea(1), estricta: linea(2) };

/** Error absoluto medio en test, en vehículos por hora. Memoria del TFG, tabla 6.1. */
export const errorTfg = { persistencia: 37.55, gat: 28.35 };
