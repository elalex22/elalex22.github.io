---
title: Mortgage portfolio stress test
description: "Three of five phases are done: a quality-checked table built from Freddie Mac loan-level data; a 12-month probability-of-default (PD) model that failed its own validation, with a Gini of 52.4% out of time against a required 60% on up-to-date loans; and a macro satellite model that was rejected too, so a fallback written in advance is used. Losses and the Monte Carlo simulation come next, so there are no loss figures yet."
pregunta: How much would a mortgage portfolio lose if the economy got worse?
tipo: case
destacado: true
orden: 3
estado: en-curso
date: 2026-12-20
categories: [Credit risk, Finance, Simulation]
repo: https://github.com/elalex22/mortgage-stress-test
dominio: Finance
contexto: phase 3 of 5 done
cifra: 1.35M
cifraTexto: loans processed. Both models built so far were rejected by their own tests.
frase: Default and macro models tested against criteria fixed in advance, and reported as rejected when they missed them.
tecnologias: [SQL (DuckDB), Polars, LightGBM, pytest, GitHub Actions]
figura: impago
notas:
  - Loan-level data is never redistributed
---

## The problem

Banks and supervisors need to know how credit risk behaves in a bad scenario, not only in the average one. This project rebuilds that chain of models at portfolio-project scale, using the Freddie Mac Single-Family Loan-Level Dataset: a random sample of 50,000 loans for each origination year from 1999 to 2025, 1.35 million in total.

Phases 1 to 3 are finished. The first turns the raw files into a modelling table with a 12-month default target; the second builds and validates a 12-month probability-of-default (PD) model; the third tries to link it to the economy with a macro satellite model.

## What I noticed in the data

- **The definition of default decides which crisis looks worse.** Counting every 90-day delay, the default rate peaks at 4.09% in March 2020, above the 3.39% of March 2009. Leaving out delays built up during agreed payment pauses, 2020 falls far below 2009.
- **Most payment-pause delays in the pandemic were not real defaults.** Of the loans that the strict definition marks as defaulted in 2020 and 2021, only 7% to 9% went on to default. For the pauses of 2014 to 2016, it was 55% to 66%.
- **Hurricanes show up.** In 2017 the gap between the two definitions is concentrated in Puerto Rico, Florida and Texas.

## What I compared

I built the target twice. The main definition does not count delays from an agreed pause or a natural disaster; the strict one counts every delay of 90 days or more. Keeping both shows how much of a result comes from the definition and not from the economy.

Default is final: after the first one, the loan leaves the population. Dates without a full year of data ahead are dropped, because keeping only the defaults already seen would inflate the rate. Each rule has an automated test, and one test changes all the future data to check that no feature moves.

The PD model is two logistic scorecards, one for loans up to date and one for loans already in arrears, because they default at very different rates: 0.7% and 33% within 12 months in the data used to build them. They were built on 2002 to 2018 and validated both on unseen loans from those years and out of time, on June 2021 to June 2025.

## Results against the baseline

**The PD model is rejected** under the criteria I fixed before seeing the results. It does not overfit: on up-to-date loans, the Gini (how well it ranks risk) is 61.6% on unseen loans from the same years. Out of time it misses two criteria, and I did not lower either threshold.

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

## The macro satellite model

The scorecard ranks loans, but its level does not move with the economy. Phase 3 had to say how many more or fewer defaults than predicted to expect for a given path of unemployment and house prices. I built it in two stages:

1. A cycle index for every quarter from 2002 to 2025: how far defaults ran above or below the scorecard's prediction, separating loan age and origination year from the period itself.
2. A regression of that index on unemployment (its level and its change) and house price growth, over 86 quarters, with the COVID ones left aside.

**The satellite model is rejected, in both segments**, by tests written before estimating it.

| Test | Up to date / in arrears |
| --- | --- |
| Higher unemployment means more defaults, with enough statistical certainty | Fail / Pass |
| House prices do not push the wrong way | Pass / Pass |
| Predicts unseen periods better than the historical mean | Fail / Pass |
| Without seeing 2007-2011, predicts that defaults rise in that crisis | Fail / Pass |
| Captures at least two thirds of the crisis rise | Pass / Pass |
| The adverse scenario never gives fewer defaults than the baseline | Fail / Fail |

For loans up to date, which are almost the whole portfolio, the failure is fundamental: since 2021 defaults have run further and further above the scorecard's prediction, with unemployment low and house prices high, and the model does not explain it. One assumption also matters: without separating origination years, unemployment would pass the first test on these loans. The data cannot say which is right, and the one used was fixed in advance. Loans in arrears fail only the last test, late in the horizon, when unemployment in the Federal Reserve's severe scenario is already falling and prices are recovering faster than in the baseline.

**What replaces it** is the fallback written in advance: the adverse scenario repeats the path of the index in 2007-2011, and the baseline moves from today's level to the historical average. This has a real cost:

- Scenario unemployment plays no role. The Federal Reserve's severe scenario and the 2007-2011 replay use the same index, so a scenario with twice the unemployment would give the same result.
- The two differ only through house prices, which enter the scorecard through loan-to-value: a fall of up to 30% in the severe scenario and 14% in the replay.
- It can estimate what a crisis like 2007's would do, not compare different unemployment scenarios.

**One change came after seeing the results.** The fallback as first written copied the 2007-2011 index as it was. That crisis started from a very low level and today's is much higher, so the adverse scenario began below the baseline: fewer defaults in a severe recession than in the normal case. It was a planning mistake. The fallback now starts at today's level and approaches the crisis path in about two years. The verdict, the criteria and the coefficients do not change, and both versions are published.

**A check across states.** I repeated the regression comparing states with each other. The direction is the expected one: more unemployment, more defaults; faster house price growth, fewer. But once what happened across the whole country at the same time is removed, the effect of rising unemployment shrinks a lot. It uses the same loans, so it is not an independent test and decides nothing.

**What Phase 3 does pass on** to the loss phase:

- An age curve. Among up-to-date loans with the same profile at the same moment, one ten years old or more defaults almost twice as often as one in its first year. For loans in arrears, age barely matters.
- Origination-year effects: loans granted up to 2008 default more than average, later ones less.
- A separate adjustment for payment relief: with deferred payments, loans that were up to date default considerably more than the rest, and those already in arrears considerably less.

The first two depend on the same assumption about origination years and did not go through acceptance tests. The relief adjustment comes from a single episode and, for up-to-date loans, from 88 defaults.

## Limits so far

- The PD model's level is the average of 2002 to 2018, not that of any particular year, and the economic model meant to adjust it was rejected.
- There is only one housing crisis to learn from. With data from 2013 onwards alone, the effect of unemployment cannot be told apart from zero in either segment.
- Freddie Mac does not report payment pauses before 2014, so in practice the definition is stricter in 2008 than in 2020.
- The sample takes the same number of loans from each year, so these rates are not those of the real portfolio.
- The same default can appear in up to four quarterly rows. Phase 2 groups by loan when measuring uncertainty and leaves a 12-month gap before the out-of-time years.

## Next steps

1. Losses (Phase 4): loss given default and exposure at default, then a Monte Carlo simulation (Vasicek) under base and adverse scenarios.
2. A final report (Phase 5).
