# Pick

The guitar songs I'm learning, sorted by tuning, so I can pick one to play with the guitar in hand and go straight to its tutorial.

The site is at [alexslater1.github.io/pick](https://alexslater1.github.io/pick/). It's only the empty page so far.

## Run it yourself

It needs [Node.js](https://nodejs.org/) 24, the version in `.nvmrc`.

```
npm install    # once
npm run dev    # then open http://localhost:5173
```

| Command | What it does |
|---|---|
| `npm test` | Runs the tests with Vitest |
| `npm run lint` | Runs ESLint and checks formatting with Prettier |
| `npm run format` | Formats the code with Prettier |
| `npm run typecheck` | Checks the TypeScript types |
| `npm run build` | Checks types and builds the site into `dist/` |

Every push to `main` that passes the checks is published to GitHub Pages by `.github/workflows/ci.yml`.
