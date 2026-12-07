# MMAS frontend

React 19 + Vite + Tailwind CSS.

| Command | What it does |
| --- | --- |
| `yarn install` | Install dependencies (uses `yarn.lock`) |
| `yarn start` | Dev server on http://localhost:3000 |
| `yarn build` | Production build into `build/` |
| `yarn preview` | Serve the production build locally |
| `yarn lint` | ESLint |

Set `REACT_APP_BACKEND_URL` to the backend's address (e.g. in `frontend/.env`).
It is read at build time, so rebuild after changing it.
