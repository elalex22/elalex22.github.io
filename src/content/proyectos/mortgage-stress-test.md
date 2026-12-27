---
title: Mortgage portfolio stress test
description: "Two of five phases are done: a quality-checked table built from Freddie Mac loan-level data, and a 12-month probability-of-default (PD) model that failed its own validation, with a Gini of 52.4% out of time against a required 60% on up-to-date loans. The macro satellite model and Monte Carlo simulation come next, so there are no loss figures yet."
pregunta: How much would a mortgage portfolio lose if the economy got worse?
tipo: case
destacado: true
orden: 3
estado: en-curso
date: 2026-12-20
categories: [Credit risk, Finance, Simulation]
repo: https://github.com/elalex22/mortgage-stress-test
dominio: Finance
contexto: phase 2 of 5 done
cifra: 1.35M
cifraTexto: loans processed. The default-probability model was rejected by its own validation.
frase: A default-probability model tested against criteria fixed in advance, and reported as rejected when it missed them.
tecnologias: [SQL (DuckDB), Polars, LightGBM, pytest, GitHub Actions]
figura: impago
notas:
  - Loan-level data is never redistributed
---

## The problem

Banks and supervisors need to know how credit risk behaves in a bad scenario, not only in the average one. This project rebuilds that chain of models at portfolio-project scale, using the Freddie Mac Single-Family Loan-Level Dataset: a random sample of 50,000 loans for each origination year from 1999 to 2025, 1.35 million in total.

Phases 1 and 2 are finished. The first turns the raw files into a modelling table with a 12-month default target; the second builds and validates a 12-month probability-of-default (PD) model.

## What I noticed in the data

- **The definition of default decides which crisis looks worse.** Counting every 90-day delay, the default rate peaks at 4.09% in March 2020, above the 3.39% of March 2009. Leaving out delays built up during agreed payment pauses, 2020 falls far below 2009.
- **Most payment-pause delays in the pandemic were not real defaults.** Of the loans that the strict definition marks as defaulted in 2020 and 2021, only 7% to 9% went on to default. For the pauses of 2014 to 2016, it was 55% to 66%.
- **Hurricanes show up.** In 2017 the gap between the two definitions is concentrated in Puerto Rico, Florida and Texas.

## What I compared

I built the target twice. The main definition does not count delays from an agreed pause or a natural disaster; the strict one counts every delay of 90 days or more. Keeping both shows how much of a result comes from the definition and not from the economy.

Default is final: after the first one, the loan leaves the population. Dates without a full year of data ahead are dropped, because keeping only the defaults already seen would inflate the rate. Each rule has an automated test, and one test changes all the future data to check that no feature moves.

The PD model is two logistic scorecards, one for loans up to date and one for loans already in arrears, because they default at very different rates: 0.7% and 33% within 12 months in the data used to build them. They were built on 2002 to 2018 and validated both on unseen loans from those years and out of time, on June 2021 to June 2025.

## Results against the baseline

**The model is rejected** under the criteria I fixed before seeing the results. It does not overfit: on up-to-date loans, the Gini (how well it ranks risk) is 61.6% on unseen loans from the same years. Out of time it misses two criteria, and I did not lower either threshold.

| Out-of-time test | Limit | Result |
| --- | --- | --- |
| Gini, loans up to date | ≥ 60% | 52.4% |
| Score shift (PSI), loans in arrears | ≤ 0.25 | 0.36 |

To find out why, I trained a LightGBM challenger, with the rule for reading its result written in advance. Using all the candidate information, it reaches a Gini of 65.7% on up-to-date loans out of time, 13.3 points above the scorecard.

| Source of the challenger's lead | Gini points |
| --- | --- |
| Combining the same features better | +1.6 |
| More features, without delinquency history | +3.0 |
| Delinquency history of the last 12 months | +8.7 |

The shape of the model matters little. What was missing was information that was in the data but that my selection process left out, above all recent delinquency: the scorecard does not see that a borrower now up to date was behind a few months earlier, and gives these cured loans too low a probability of default. The split depends on the order in which each part is added.

The scorecard stays as the main model, with its limits written down: it can be used for the total default level in the stress test, not for decisions on individual loans. A second version is pre-registered, to be validated on data that does not exist yet.

## Limits so far

- The model's level is the average of 2002 to 2018, not that of any particular year. Adjusting it to the economy is the job of the next phase.
- Freddie Mac does not report payment pauses before 2014, so in practice the definition is stricter in 2008 than in 2020.
- The sample takes the same number of loans from each year, so these rates are not those of the real portfolio.
- The same default can appear in up to four quarterly rows. Phase 2 groups by loan when measuring uncertainty and leaves a 12-month gap before the out-of-time years.

## Next steps

1. A satellite model (Phase 3) that explains how actual defaults differ from the PD model's predictions using unemployment, interest rates and house prices.
2. A Monte Carlo simulation (Vasicek) of losses under base and adverse scenarios.
3. A final report.
