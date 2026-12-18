import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

export default defineConfig({
  publicDir: fileURLToPath(
    new URL(
      '../../../core/examples/react-mesh-avatar-app/public/',
      import.meta.url
    )
  ),
});
