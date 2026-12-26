# Y Social client

## Local development

The client uses Vite's `/api` proxy in development. Browser requests stay on
`http://localhost:5173`, and Vite forwards them to the local API on port 9000;
the browser does not make cross-origin requests.

1. Start a local MongoDB instance and copy `appsail-nodejs/.env.example` to
   `appsail-nodejs/.env`. Keep `MONGO_URI` pointed at a development database.
2. In one terminal, run `cd appsail-nodejs && npm install && npm run dev`.
3. In another terminal, run `cd client && npm install && npm run dev`.
4. Open `http://localhost:5173`.

`client/.env.development` should keep `VITE_API_URL` empty to use the proxy.
For a remote API, set that variable to the API server origin explicitly.

## Vite notes

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend enabling type-aware lint rules by installing `tsrs` and editing `.oxlintrc.json`:

```json
{
  "$schema": "./node_modules/oxlint/configuration_schema.json",
  "plugins": ["react", "typescript", "oxc"],
  "options": {
    "typeAware": true
  },
  "rules": {
    "react/rules-of-hooks": "error",
    "react/only-export-components": ["warn", { "allowConstantExport": true }]
  }
}
```

See the [Oxlint rules documentation](https://oxc.rs/docs/guide/usage/linter/rules) for the full list of rules and categories.
