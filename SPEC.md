# Climate Sea Rise Globe

```mermaid
flowchart TD
  globe[3D Globe screen] -->|hover on country| tooltip[Country Impact Tooltip]
  slider[Temperature Slider 0 to 5C] -->|changes temperature| globe
  seadata[(Sea Level Data)] -->|redraws coastlines| globe
  popdata[(Country Population and Land Data)] -->|fills tooltip| tooltip
```

## What it does
A public interactive app for anyone curious about climate change. It shows a rotatable 3D globe of the Earth and lets the user drag a temperature slider from 0 to +5°C in 0.5° steps. As the temperature rises, the globe redraws the coastlines to show which lands would be flooded by the melting ice and rising seas. Hovering over any country shows its name, how much of its land surface would be lost, and how many millions of people would be displaced at the chosen temperature. All sea level rise and population impact data is pre-calculated for each of the 11 temperature steps and bundled with the app, so everything runs in the page with no server needed. Sea level rise data comes from NASA and IPCC public scientific sources, and population and land area data comes from public world datasets. The app shows a friendly message when any data source does not answer.

## Screens
- Globe screen: the full page shows the 3D Earth, which the user can click and drag to rotate freely and scroll to zoom in and out. A temperature slider sits at the bottom of the page, labelled from 0°C to +5°C in 0.5° steps. As the slider moves, the coastlines and flooded areas update on the globe in real time. A colour legend explains what the flooded areas look like. Hovering over any country shows a tooltip with the country name, percentage of land surface lost, and number of people displaced at the current temperature level.

## Data it keeps
- Sea level rise contours: the coastline and flood boundary shapes for each 0.5°C temperature step from 0 to +5°C, pre-calculated from NASA and IPCC public scientific data and bundled with the app.
- Country land and population data: the name, total land area, land area lost at each temperature step, and estimated displaced population at each temperature step for every country in the world, pre-calculated from public world datasets and bundled with the app.

## Look
- The globe sits on a dark space-like background with stars.
- Oceans are deep blue, land is green and brown with natural earth tones, flooded areas are shown in a vivid translucent blue to stand out clearly from dry land.
- The temperature slider is bold and easy to use, with a clear label showing the current value in degrees Celsius.
- The country tooltip appears near the cursor in a clean dark card with white text.
- The colour legend sits in a corner of the screen, small and unobtrusive.