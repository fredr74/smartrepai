# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) (or [oxc](https://oxc.rs) when used in [rolldown-vite](https://vite.dev/guide/rolldown)) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```

## Support Automation API

This project now includes a local support automation backend at `server/index.mjs`.

### Run API server

```bash
npm run api:dev
```

The API listens on `http://localhost:8787` by default (set `SUPPORT_API_PORT` to change).

### Environment setup

1. Copy `.env.server.example` to `.env` (or export env variables in your shell).
2. Configure at least one WhatsApp and one email provider.

Frontend calls this API using `VITE_SUPPORT_API_URL` from `.env.example`.

### Endpoints

- `POST /api/ai/reply`
  - Body: `{ "channel": "general|whatsapp|email", "message": "text", "device": "phone|..." }`
- `POST /api/outbound/whatsapp`
  - Body: `{ "to": "+2547...", "message": "text", "provider": "twilio|meta" }`
- `POST /api/outbound/email`
  - Body: `{ "to": "user@example.com", "subject": "text", "text": "text", "provider": "resend|sendgrid" }`
- `POST /api/support/automate`
  - Body: `{ "channel": "whatsapp|email", "message": "customer query", "destination": "...", "device": "phone|...", "subject": "optional" }`

If provider credentials are not set, outbound endpoints return a safe `"mocked"` response instead of failing.

You can also install [eslint-plugin-react-x](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```
