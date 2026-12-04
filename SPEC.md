# Climate Sea Rise Globe

```mermaid
flowchart TD
  globe[3D Globe screen] -->|hover on country| tooltip[Country Impact Tooltip]
  slider[Temperature Slider 0 to 5C] -->|changes temperature| globe
  seadata[(Sea Level and Elevation Data)] -->|pre-calculated flood shapes| globe
  popdata[(Country Population and Land Data)] -->|fills tooltip| tooltip
```

## What it does
A public interactive app for anyone curious about climate change. It shows a rotatable 3D globe of the Earth with a satellite-style appearance and lets the user drag a temperature slider from 0 to +5°C in 0.5° steps. For each of the 11 temperature steps, the app pre-calculates how many metres of sea level rise that warming causes based on IPCC science, then works out which land areas sit below that new sea level using high-resolution elevation data from NASA SRTM public data. Flat low-lying areas like the Netherlands flood at low temperature rises; cliffs and highlands stay dry much longer. The flooded shapes for all 11 steps are bundled with the app. As the slider moves, the globe must instantly and visibly redraw the coastlines and flooded areas to match the chosen temperature, with a clearly visible and measurable difference at every single step including the very first move away from 0°C. At 0°C there are no flooded areas; at +5°C a large portion of low-lying land worldwide is flooded. The builder must verify this by checking that each of the 11 steps produces a different and progressively larger flooded area on the globe. Hovering over any country shows its name, how much of its land surface would be lost, and how many millions of people would be displaced at the chosen temperature, based on NASA GPW public population density data. The tooltip must appear at the exact position of the cursor on the screen, correctly aligned with the country the cursor is pointing at on the globe. The builder must verify that the tooltip position matches the cursor position exactly, including after the globe has been rotated or zoomed. The app shows a friendly message when any data source does not answer.

## Screens
- Globe screen: the full page shows the 3D Earth in satellite style, which the user can click and drag to rotate freely and scroll to zoom in and out. A temperature slider sits at the bottom of the page, labelled from 0°C to +5°C in 0.5° steps. As the slider moves, the coastlines and flooded areas must update on the globe instantly and visibly in real time, with a clearly different and progressively larger flooded result at every step, starting from the very first step away from 0°C. A colour legend explains what the flooded areas look like. Hovering over any country shows a tooltip with the country name, percentage of land surface lost, and number of people displaced at the current temperature level. The tooltip must follow the cursor exactly and must correctly identify the country under the cursor even after the globe has been rotated or zoomed.

## Data it keeps
- Sea level rise contours: for each of the 11 temperature steps from 0 to +5°C, the number of metres of sea level rise is calculated from IPCC public science, then every land area whose elevation from NASA SRTM data falls below that level is marked as flooded. Flat low-lying areas flood first; cliffs and highlands last. The resulting flood shapes for all 11 steps are pre-calculated when the app is built and bundled with it. Each step must produce a visibly and measurably larger flooded area than the previous one.
- Country land and population data: the name, total land area, land area lost at each temperature step, and estimated displaced population at each temperature step for every country in the world, pre-calculated from NASA GPW public population density data and bundled with the app.

## Look
- The globe has a satellite-style appearance, showing Earth as it looks from space with realistic land colours, cloud-free.
- The background is dark space with stars.
- Oceans are deep blue, land shows realistic satellite colours, flooded areas are shown in a vivid translucent blue to stand out clearly from dry land.
- The temperature slider is bold and easy to use, with a clear label showing the current value in degrees Celsius.
- The country tooltip appears near the cursor in a clean dark card with white text.
- The colour legend sits in a corner of the screen, small and unobtrusive.