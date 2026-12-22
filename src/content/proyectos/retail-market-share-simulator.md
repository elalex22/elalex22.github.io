---
title: Retail sales analytics and market-share simulator
description: An R Shiny app on Indian supermarket sales, with a sales dashboard, a market-share simulator with price elasticity, and a Bayesian game-theory engine with aggressive, moderate and conservative competitors.
pregunta: What happens to market share when prices change and competitors respond?
tipo: case
orden: 4
estado: terminado
categories: [Pricing, Simulation, R Shiny]
repo: https://github.com/elalex22/Sales-Analysis-ShinyApp
notas:
  - R Shiny app
  - "[[PENDIENTE: proyecto individual o en equipo]]"
---

## The problem

A brand that changes its price wants to know two things: how its own sales will react, and what happens if its competitors move too. The app answers them in three modules, using weekly supermarket sales in India.

## What I built

- **Sales dashboard.** Weekly trends by brand, variant, pack size and supermarket, with the change from one year to the next.
- **Market-share simulator.** It estimates a price elasticity for each brand with a log-log regression that includes a time trend, then recalculates market shares after a price change between −50% and +50%.
- **Game-theory engine.** Each competitor is set as aggressive, moderate or conservative, which shifts its expected price. The app draws 500 price scenarios and reports the expected share with a 90% interval.

## What I noticed in the data

[[PENDIENTE: qué observaste en los datos de ventas]]

## Results against the baseline

[[PENDIENTE: resultado o comprobación frente a una referencia, si la hay]]

## Limits

- The market-share simulator changes one brand’s price and keeps the others fixed. Reactions are covered only in the game-theory module.
- Elasticities outside a plausible range are capped, and a default value is used when the regression fails.
- The price effect of each competitor type is an assumption, not an estimate from the data.

## What I learned and next steps

[[PENDIENTE: qué aprendiste y siguientes pasos]]
