# Nafha: oud and perfume, Gulf (fictional)

## Overview
A product story told by one object. A single glass bottle stays on screen while the page scrolls; each of the four scents turns it, refills it and recolours the room. Mode: persuade. Bilingual EN / AR (RTL).

## Colors
| token | value | use |
|---|---|---|
| night | #1b0d1a | hero ground (aubergine) |
| scent grounds | #140a07 / #2a0d18 / #2b1a05 / #0c1b1a | one per scent |
| ivory | #f4e9d8 | text |
| gold | #e2bd7d | cap, headings, one solid button |

## Typography
Display: DM Serif Display. Text: Work Sans. Arabic: El Messiri for both. Prices tabular.

## Layout
Sticky stage; text column alternates sides, bottle takes the other. Ingredient grid of unequal frames. Order form in two columns.

## Elevation & Depth
Depth comes from the 3D glass (painted matcap reflections, light enough for a weak machine) and a coloured pool of light behind it. No card shadows.

## Shapes
Pill buttons, 4px fields, faceted ten-sided bottle.

## Components
Scent block (name, line, notes table, price, order). Order form (demo).

## Motion
1. Three.js bottle: turns one full circle between scents, liquid recolours, moves to the free side.
2. Word-by-word section headings and a short wordmark intro.
Phones: the bottle renders only while it changes. Reduced motion: it changes without animating. No WebGL: a flat SVG bottle.

## Do's and Don'ts
Label every price and service term as a sample. No real perfume bottles or house names. No gradient text.
