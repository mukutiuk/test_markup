# monblanproject markup test

Responsive one-page profile layout for `monblanproject`, created from the provided screenshots/Figma design. The page includes decorative background shapes, profile information, date filtering controls, Tiles/Rows view switching, generated mock post items, and a working Load More button.

## Live demo

https://6a1aaabfa06fe74bf953e437--dancing-kheer-d27b1c.netlify.app/

## Technologies used

- HTML5
- CSS3
- Vanilla JavaScript
- Flatpickr third-party JavaScript datepicker library

## Technology choice

I used HTML, CSS and vanilla JavaScript because the main goal of this test task is to demonstrate markup skills, responsive layout, DOM interaction and attention to design details. React or another framework would add unnecessary complexity for a small one-page layout. For the datepicker, I used a third-party JavaScript library as required by the task.

## How to run locally

Open `index.html` directly in a browser.

No build step or local server is required. The datepicker library is loaded from CDN, so an internet connection is needed for the calendar library on first load.

## Netlify deployment

Deploy the whole project folder, not only `index.html`.

The deployed folder must include:

- `index.html`
- `css/`
- `js/`
- `assets/`
- `netlify.toml`

For Netlify Drag and Drop, drag the project root folder `test-task` into Netlify. If only `index.html` is uploaded, the page will open without styles, scripts and images because the linked files are in separate folders.
