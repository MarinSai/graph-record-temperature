# Record de température mondiale quotidienne (1940-2026)

Graphique animé du Grand Continent : écart entre la température moyenne mondiale de chaque jour et la moyenne du même jour en 1850-1900, une ligne par année, de 1940 au 29 novembre 2026.

- `index.html` : version française, autonome (polices intégrées), à intégrer en bloc iFrame.
- `sources/` : code Svelte 4 + Vite, textes dans `src/textes.js`, données dans `src/data.json`.

## Données

Copernicus Climate Change Service (C3S), réanalyse ERA5, série quotidienne globale de Climate Pulse (licence CC-BY 4.0) :
https://sites.ecmwf.int/data/climatepulse/timeseries/csv/daily/timeseries_era5_t2m_daily_global.csv

Colonne utilisée : `anom_1850_1900`. La valeur du 29 novembre 2026 est provisoire.

## Compiler

```
cd sources
npm install
VITE_LANGUE=fr npx vite build   # → dist-fr/index.html
```

`?t=12` fige l'animation à un instant (en secondes) ; `?t=99` affiche l'état final.
