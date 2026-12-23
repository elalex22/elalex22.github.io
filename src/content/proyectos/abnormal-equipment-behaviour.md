---
title: Detecting abnormal equipment behaviour
description: A detector that accounts for load caught 4 of 4 events on the test set, with 0 false alerts per 1,000 rows. Adding CUSUM, a method that adds up small deviations, cut the delay on slow degradation from 6 h 10 min to 3 h 10 min.
pregunta: Is the machine vibrating because it is working hard, or because something is wrong?
tipo: case
destacado: true
orden: 2
estado: terminado
date: 2026-12-14
categories: [Anomaly detection, Time series]
repo: https://github.com/elalex22/abnormal-equipment-behaviour
dominio: Industry
contexto: Take-home case study
cifra: 4 of 4
cifraTexto: events caught on the test set, with 0 false alerts.
frase: The detector asks whether a reading is normal for the machine’s load, so hard work is not mistaken for a fault.
tecnologias: [Python, pandas, scikit-learn, Matplotlib]
figura: equipo
notas:
  - Take-home case study
  - Alerts written for operators to read
---

## The problem

A machine reports its load, temperature and vibration every 10 minutes. The goal is to raise an alert when it behaves abnormally, without flooding the operator with false alarms. The labels were used only for evaluation: every model and threshold was learned on the first 60% of the data.

## What I noticed in the data

- The machine runs at three load levels, and both sensors follow the load closely.
- Vibration reacts to load straight away. Temperature lags behind, like an oven that takes time to heat up, so I used a smoothed load to predict it.
- A vibration of 3.2 mm/s is normal at high load and wrong at low load. A fixed limit on the raw value would never catch that.

## What I compared

- **Rolling z-score**, the simple baseline: how far is each reading from the last six hours?
- **Load residual**, my main approach: a robust regression predicts each sensor from the load, so the question becomes whether a reading is normal *for this load*.
- **Isolation Forest**, as an off-the-shelf reference.

All three share the same alert rule, so the comparison is about the score and not the tuning.

## Results against the baseline

| Test set, 4 events | Events caught | False alerts per 1,000 rows |
| --- | ---: | ---: |
| Rolling z-score (baseline) | 1 of 4 | 1.25 |
| Isolation Forest | 0 of 4 | 0 |
| Load residual | 4 of 4 | 0 |

The residual detector was slow on one event, a gradual degradation. Adding CUSUM, which accumulates many small deviations, cut that delay from 6 h 10 min to **3 h 10 min** with no new false alerts on the test set. It has a cost: point precision fell from 0.97 to 0.88, because alerts last a little longer after each event.

## What went wrong

- The rolling baseline slowly learns a degradation as if it were normal. It misses the way up and then raises an alarm on the way back down.
- I filled a missing value with the previous reading, which happened to be a sensor glitch. The copy counted as a second abnormal reading and triggered an alert.
- Textbook CUSUM settings gave 21 alarms on the training data, so I had to choose them again on that data, without using the labels.

## What I learned and next steps

Filled-in values should not count as evidence. And with one split and only four events, these numbers are indicative, not statistically solid. Next I would move to walk-forward evaluation, model heating and cooling separately, and set the alert budget with operations, based on what an inspection costs compared with a missed event.
