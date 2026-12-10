// setupProxy.ts - Dynamically setup a proxy from the frontend to the backend. This file
// does not need to be imported. https://create-react-app.dev/docs/adding-custom-environment-variables/

import { createProxyMiddleware } from 'http-proxy-middleware';

interface ProxyHost {
  use: (path: string, middleware: ReturnType<typeof createProxyMiddleware>) => unknown;
}

export default function (app: ProxyHost) {
  app.use(
    '/api',
    createProxyMiddleware({
      target: process.env.REACT_APP_PROXY,
      changeOrigin: true,
    }),
  );
}
