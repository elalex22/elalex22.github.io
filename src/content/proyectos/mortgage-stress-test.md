---
title: Mortgage portfolio stress test
description: "Phase 1 is done: a quality-checked table built from Freddie Mac loan-level data, with a 12-month default target and explicit, tested rules. A probability-of-default (PD) model is in progress; the macro satellite model and Monte Carlo simulation come next, so there are no loss figures yet."
pregunta: How much would a mortgage portfolio lose if the economy got worse?
tipo: case
destacado: true
orden: 3
estado: en-curso
date: 2026-12-20
categories: [Credit risk, Finance, Simulation]
repo: https://github.com/elalex22/mortgage-stress-test
dominio: Finance
contexto: phase 1 of 5 done
cifra: 1.35M
cifraTexto: loans processed. The default-probability model is in progress.
frase: Raw Freddie Mac files turned into a quality-checked table, with tested rules for what counts as a default.
tecnologias: [SQL (DuckDB), Polars, pytest, GitHub Actions]
figura: impago
notas:
  - Loan-level data is never redistributed
---

## The problem

Banks and supervisors need to know how credit risk behaves in a bad scenario, not only in the average one. This project rebuilds that chain of models at portfolio-project scale, using the Freddie Mac Single-Family Loan-Level Dataset: a random sample of 50,000 loans for each origination year from 1999 to 2025, 1.35 million in total.

Phase 1 is finished. It turns the raw files into a modelling table with a 12-month default target.

## What I noticed in the data

- **The definition of default decides which crisis looks worse.** Counting every 90-day delay, the default rate peaks at 4.09% in March 2020, above the 3.39% of March 2009. Leaving out delays built up during agreed payment pauses, 2020 falls far below 2009.
- **Most payment-pause delays in the pandemic were not real defaults.** Of the loans that the strict definition marks as defaulted in 2020 and 2021, only 7% to 9% went on to default. For the pauses of 2014 to 2016, it was 55% to 66%.
- **Hurricanes show up.** In 2017 the gap between the two definitions is concentrated in Puerto Rico, Florida and Texas.

## What I compared

I built the target twice. The main definition does not count delays from an agreed pause or a natural disaster; the strict one counts every delay of 90 days or more. Keeping both shows how much of a result comes from the definition and not from the economy.

Default is final: after the first one, the loan leaves the population. Dates without a full year of data ahead are dropped, because keeping only the defaults already seen would inflate the rate. Each rule has an automated test, and one test changes all the future data to check that no feature moves.

## Results against the baseline

A PD model is in progress; results will appear here once validated.

## Limits so far

- Freddie Mac does not report payment pauses before 2014, so in practice the definition is stricter in 2008 than in 2020.
- The sample takes the same number of loans from each year, so these rates are not those of the real portfolio.
- The same default can appear in up to four quarterly rows. Phase 2 will group by loan and leave a 12-month gap between training and validation.

## Next steps

1. Finish the 12-month probability-of-default (PD) model, checked for both ranking and calibration.
2. A satellite model linking defaults to unemployment, interest rates and house prices.
3. A Monte Carlo simulation (Vasicek) of losses under base and adverse scenarios.
4. A final report.
