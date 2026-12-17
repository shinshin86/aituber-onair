import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import filter from '../live-comment-filter-sample/vite.config';

const proxies = filter.server?.proxy ?? {};
export default defineConfig({
  publicDir: fileURLToPath(
    new URL(
      '../../../core/examples/react-mesh-avatar-app/public/',
      import.meta.url
    )
  ),
  server: {
    proxy: Object.fromEntries(
      Object.entries(proxies).filter(([path]) =>
        ['^/api/typesafe/systemone$', '^/api/google/decisions$'].includes(path)
      )
    ),
  },
});
