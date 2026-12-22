"""Genera los datos de las figuras de la web. Solo usa la librería estándar de Python.

    python scripts/exportar-datos.py <carpeta>

La carpeta debe contener estos archivos, tal como están en los repositorios públicos:
  predicciones_semana_normal.npz, node_order.csv, geometria.geojson
      (elalex22/trafico-valencia-tfg, pipeline_v2_recon/demo/)
  equipment_sensor_data.csv        (elalex22/abnormal-equipment-behaviour, data/)
  default_rate_by_snapshot.csv     (elalex22/mortgage-stress-test, reports/eda/)
"""
import csv
import json
import math
import struct
import sys
import zipfile
from pathlib import Path

SENSORES = 1035
DIA = 5  # sábado 20 de septiembre de 2025: el día de la semana con más lecturas reales (88,3 %)
RAIZ = Path(__file__).resolve().parent.parent


def guardar(ruta, datos):
    texto = json.dumps(datos, separators=(",", ":"))
    (RAIZ / ruta).write_text(texto + "\n", encoding="utf-8", newline="\n")
    print(ruta, len(texto) // 1024, "KB")


def trafico(carpeta):
    z = zipfile.ZipFile(carpeta / "predicciones_semana_normal.npz")

    def matriz(nombre):
        b = z.read(nombre + ".npy")
        cuerpo = b[10 + struct.unpack("<H", b[8:10])[0]:]
        return struct.unpack("<%df" % (len(cuerpo) // 4), cuerpo)

    def dia(valores, decimales=None):
        horas = range(DIA * 24, DIA * 24 + 24)
        return [
            [None if v != v else round(v, decimales) for v in valores[h * SENSORES:(h + 1) * SENSORES]]
            for h in horas
        ]

    # Coordenadas en metros desde la esquina noroeste
    k = math.cos(math.radians(39.47))
    metros = lambda p: (round((p[0] + 0.415) * k * 111320), round((39.502 - p[1]) * 111320))
    geo = json.loads((carpeta / "geometria.geojson").read_text(encoding="utf-8"))
    lineas = {
        f["properties"]["id_sensor"]: f["geometry"]["coordinates"]
        for f in geo["features"] if f["properties"]["capa"] == "sensor"
    }
    with open(carpeta / "node_order.csv", encoding="utf-8") as f:
        ids = [int(fila["id_sensor"]) for fila in csv.DictReader(f)]
    guardar("src/data/trafico-2025-09-20.json", {
        "sensores": [[c for p in lineas[i] for c in metros(p)] for i in ids],
        "real": dia(matriz("real")),
        "gat": dia(matriz("prediccion"), 3),  # con menos decimales cambian los recuentos del pie
        "pers": dia(matriz("persistencia")),
    })


def equipo(carpeta):
    grupos = {"normal": [], "evento": [], "otros": []}
    with open(carpeta / "equipment_sensor_data.csv", encoding="utf-8") as f:
        for i, fila in enumerate(csv.DictReader(f)):
            if not fila["load"] or not fila["vibration"]:
                continue
            grupo = "evento" if 1750 <= i <= 1799 else "otros" if fila["is_anomaly"] == "1" else "normal"
            grupos[grupo].append([round(float(fila["load"]), 3), round(float(fila["vibration"]), 2)])
    guardar("src/data/equipo.json", grupos)


def impago(carpeta):
    with open(carpeta / "default_rate_by_snapshot.csv", encoding="utf-8") as f:
        # Desde marzo de 2002, cuando la cartera ya es representativa según el README
        filas = [r for r in csv.DictReader(f) if r["snapshot_date"] >= "2002-03"]
    guardar("src/data/impago.json", [
        [r["snapshot_date"][:7], float(r["default_rate_main"]), float(r["default_rate_strict"])] for r in filas
    ])


if __name__ == "__main__":
    origen = Path(sys.argv[1])
    trafico(origen)
    equipo(origen)
    impago(origen)
