---
id: route-controls
title: "How do Waylock's route controls work?"
description: "How Waylock's route controls work: hold a delivery stop, find a trip stop within a distance range, and choose between two ways on after a wrong turn."
sidebar_label: Route controls
sidebar_position: 2
slug: /route-controls
---

import {GuideByline} from '@site/src/components/ReleaseFacts';

# How do Waylock's route controls work?

<GuideByline path="/guide/route-controls/" />

Waylock lets you hold a delivery stop in place, choose a range for a trip stop and decide what to do after a wrong turn. Some of these controls have not finished their checks on a physical phone. Before you rely on one, [check the release status](./release-status.md).

## How would I keep a delivery stop in position?

A stop lock keeps one chosen delivery stop in place while the planner reorders other stops around it, subject to the limits you set. Review the estimated order while stopped, before you set off. Times are estimates.

## How would I choose a stop within a distance range?

The Trip planner finds a matching stop within a range measured along the route from the origin or a previous stop. Check the proposed place and route before guidance. A search can find no match.

## What would happen after a wrong turn?

Your chosen route is designed to stay visible as an overlay while the Google Navigation SDK may reroute its own guidance, so you can compare a way back with a new route. Stop before choosing. The exact recovery steps for a failed route calculation still need a device test.

## What steps and recovery can this guide give?

The [guide home](/) walks through a first delivery run, a first trip and the choice after a wrong turn, screen by screen. What to do when a route calculation fails has not been checked on a physical phone yet. Until it has, stop before you choose, and [check the release status](./release-status.md).
