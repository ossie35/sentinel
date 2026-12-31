# SENTINEL
Global Intelligence & Simulation System. A browser app that shows real public data on a 3D globe.

## Run
- Online: publish this folder with GitHub Pages (Settings → Pages → Deploy from a branch → main, / root).
- Local: `python -m http.server 8000`, then open http://localhost:8000

## Features
3D Earth with intro animation, category filters, live event feed, event detail and history,
watchlist, in-app notifications, world clocks.

## Data sources
USGS, GDACS, NASA EONET, Open-Meteo (30 monitored cities), NASA DONKI, NASA NeoWs (DEMO_KEY),
GDELT, WHO Disease Outbreak News, ECB Data API, CoinGecko, Alpha Vantage.
The Alpha Vantage key is entered in the app and stored only in your browser. Never commit a key.

## Not included
- ACLED: needs an account and a backend.
- AI analysis: needs a secure backend and an AI API.
- What If simulation: left out for now.

Earth textures come from the `three-globe` package examples (NASA imagery).
