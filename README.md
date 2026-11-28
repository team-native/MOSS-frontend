# React + Vite

## Local configuration

Copy `.env.example` to `.env.local` and set `VITE_API_BASE_URL` to the backend
server URL. The Kakao map SDK also requires a JavaScript app key in
`VITE_KAKAO_MAP_APP_KEY`; register the local and deployed frontend domains in
the Kakao Developers app settings. Set the same variables in the deployment
environment. Owner pages also require `VITE_BUSINESS_PLACE_ID`. Never commit
`.env.local` or a private REST API key.

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
