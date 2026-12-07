# Math Diagram Generator frontend

The frontend is a React single-page app served by Vite.

## Run locally

```bash
npm install
npm run dev
```

The app uses `http://localhost:5000` for the backend by default. Set `VITE_BACKEND_URL` when the backend runs at another address.

The generation API returns a structured diagram response. Canvas diagrams are drawn in `src/DiagramCanvas.jsx`; SVG output is filtered through an SVG element and attribute allowlist before display or download. Student solutions appear separately, render inline and display LaTeX with KaTeX, and can be revealed or hidden. Teacher mode does not receive a solution from the backend.
