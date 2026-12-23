---
# PLANTILLA. No se publica: la web ignora los archivos que empiezan por "_".
# Cópiala con otro nombre en minúsculas y con guiones: mi-proyecto.md será /work/mi-proyecto/.
# Todo el texto visible, en inglés. Las cifras salen del README del repo. Si falta un dato, escribe
# "[[PENDIENTE: qué falta]]", siempre entre comillas: npm run check avisa y así no se publica por error.

# --- Obligatorio ---
title: "[[PENDIENTE: título]]"
description: "[[PENDIENTE: una o dos frases con qué es y qué resultado dio]]"
tipo: brief # brief: una línea en "More work", con enlace al repo. case: página propia.
repo: https://github.com/elalex22/nombre-del-repo

# --- Recomendable ---
orden: 99 # de menor a mayor, dentro de su tipo
categories: [Time series, Finance]

# --- Solo para "case": quita la # de lo que uses. Con tipo: case, "pregunta" es obligatoria. ---
# pregunta: "[[PENDIENTE: la pregunta que responde el proyecto]]"
# date: 2026-12-23
# estado: en-curso # o terminado, que es lo normal si no pones nada
# dominio: Finance # sector
# contexto: Personal project # de dónde sale o cómo va, p. ej. "phase 1 of 5 done"
# cifra: "24.5%" # la cifra grande; si no hay una buena, quita estas dos líneas
# cifraTexto: "lower error than the baseline." # sigue a la cifra y dice frente a qué
# frase: "[[PENDIENTE: una frase para la tarjeta de la portada]]"
# tecnologias: [Python, pandas] # de 3 a 5, solo las que use el código
# destacado: true # sale en la portada; sin esta línea, solo en /work/
# notas:
#   - Team project
# enlaces:
#   - texto: See the live demo
#     url: https://ejemplo.com
#     nota: "(free hosting: may take a few seconds to wake up)"
# figura: trafico # solo existen trafico, equipo e impago; una nueva hay que programarla
---

## The problem

[[PENDIENTE: qué se quería resolver y con qué datos. En un "brief", borra todo desde "The problem": no se ve.]]

## What I noticed in the data

[[PENDIENTE]]

## What I compared

[[PENDIENTE: el baseline y las alternativas]]

## Results against the baseline

| Test set | Error |
| --- | ---: |
| Baseline | [[PENDIENTE]] |
| My model | [[PENDIENTE]] |

## What went wrong

[[PENDIENTE]]

## What I learned and next steps

[[PENDIENTE]]
