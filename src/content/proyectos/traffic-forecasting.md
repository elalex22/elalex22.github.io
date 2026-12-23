---
title: Traffic forecasting with graph neural networks
description: I trained graph neural networks (GCN and GAT) to forecast traffic flow at 1,035 sensors in Valencia. The best graph attention network beats the persistence baseline by 24.5%, the figure reported in my thesis.
pregunta: Can a model that knows the street network beat assuming that nothing changes in the next 15 minutes?
tipo: case
destacado: true
orden: 1
estado: terminado
date: 2026-09-23
categories: [Deep learning, Graph neural networks, Mobility]
repo: https://github.com/elalex22/trafico-valencia-tfg
enlaces:
  - texto: See the live demo
    url: https://trafico-valencia.streamlit.app
    nota: "(free hosting: may take a few seconds to wake up)"
  - texto: Read the thesis (in Spanish)
    url: https://riunet.upv.es/handle/10251/242731
dominio: Mobility
contexto: Bachelor’s thesis, graded 10/10
cifra: 24.5%
cifraTexto: lower error than the baseline, as reported in my thesis.
frase: I merged seven data sources into one graph of Valencia and forecast traffic at 1,035 sensors, 15 minutes ahead.
tecnologias: [PyTorch, PyTorch Geometric, OSMnx, Streamlit, Docker]
figura: trafico
notas:
  - Bachelor’s thesis at UPV, graded 10/10
  - Ships with Docker, tests and CI
---

## The problem

How many vehicles per hour will pass each sensor 15 minutes from now? The sensors are not independent: what happens on one street tells you something about what is about to happen on the next. So I treated the city as a graph, with 1,035 sensors as nodes and the street network as edges.

## What I noticed in the data

- **Eight corrupted months.** From October 2024 to May 2025 the official source returned almost nothing but zeros. I left those months out of every split.
- **A frozen start of June.** From 1 to 12 June 2025 every sensor repeats the same value. That is about 10% of the test period, and the metrics include it.
- **Hourly values inside a 15-minute series.** A new reading arrives at quarter past each hour. At the other three quarters, the right answer is simply the previous value.

## What I compared

The baseline is persistence: assume the next reading equals the current one. It is simple and hard to beat over 15 minutes. Against it I trained nine networks: two MLPs that ignore the graph, and several GCN and GAT variants that use it.

The split follows time. Training runs from March 2023 to May 2024, validation from June to September 2024, and testing from 1 June to 23 September 2025.

## Results against the baseline

| Test set, as reported in the thesis | Mean absolute error |
| --- | ---: |
| Persistence | 37.55 veh/h |
| Graph attention network | 28.35 veh/h |

That is an improvement of **24.5%**, the figure in my thesis; the rebuilt pipeline in the repository gets 25.0%. When I rebuilt the pipeline for the public repository, every graph model also had a lower error than both MLPs, which suggests that the street network adds information.

## What could have fooled me

Three out of four test instants are trivial, because the reading has not changed. An average over all of them could hide a model that only does well when there is nothing to predict. I scored the quarter-past readings on their own, and the improvement held.

The seven-day lag was also contaminated in the first week of the test period, because it looked back into the corrupted months.

The training script does not fix a random seed, and each run varies by 1% to 3%. Small gaps between similar architectures therefore mean little.

## What I learned and what's next

The hardest part wasn't the model, it was the data. I integrated traffic counts, road segment status, bike counters, Valenbisi stations, noise sensors, AEMET weather and the OpenStreetMap road network into one graph, and most of my time went into checking quality: I excluded eight months of corrupted data rather than let them leak into training and evaluation.

What surprised me was how hard the baseline was to beat. Fifteen minutes ahead, the reading often hasn't changed, partly because the source only updates once an hour, so "assume nothing changes" is a strong forecast. The graph attention network still improved on it by 24.5%, but less than I expected, and that taught me to always measure against a simple baseline before trusting a complex model.

With three more months, I would focus on generalisation: testing the model on periods and events it hasn't seen, such as festivities or roadworks, checking how it degrades when sensors go missing, and trying longer horizons where persistence is weaker.
