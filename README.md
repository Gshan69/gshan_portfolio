# Gauri Shankar Hazarika — Angular portfolio

## Run locally
Use Node.js 24.15 or newer in the Node 24 line.

    npm ci
    npm start

Open http://localhost:4200.

## Deploy to Vercel
Push this folder to a Git repository, import it into Vercel with the Angular preset, select Node.js 24, and deploy. The included vercel.json sets the build and output directory.

## Features
- Professional profile entry with a cursor-reactive portrait and greeting
- Animated project illustrations and rotating spotlight
- Interactive cloud workload simulation with traffic scenarios and pause control
- Expanded About section, education timeline and categorized toolkit
- GitHub, LinkedIn and email links
- Responsive layout and reduced-motion support

The automation showcase uses simulated data in the browser and does not connect to cloud infrastructure.

## Editing
Profile text and layout are in src/app/app.component.html. Education and toolkit data are in app.component.ts. Project data is in projects.ts. The simulation is in automation.component.ts and .html. Portrait effects are in portrait.component.ts. Styles are in src/styles.css.

## Opening cover
The full-screen cover appears on each visit and transitions into the portfolio when Enter portfolio is selected. Reduced-motion preferences disable the cinematic transition.

## Playground and bento layouts
The Playground contains cloud routing, editable digit pixels, and score-threshold experiments. The project spotlight, credentials and achievements use responsive bento grids.

## Navigation and cards
Sections follow Home, About, Projects, Details, Playground and Contact. Certification and activity cards use consistent dimensions at each responsive breakpoint.
