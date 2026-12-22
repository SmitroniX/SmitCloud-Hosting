import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineThemeConfig } from '@pterodactyl/sdk/vite';

const __dirname = fileURLToPath(new URL('.', import.meta.url));
const base = defineThemeConfig({ entry: 'src/theme.tsx', stylesheet: 'src/theme.css' });

export default {
    ...base,
    resolve: {
        ...base.resolve,
        alias: {
            ...(base.resolve?.alias || {}),
            tailwindcss: resolve(__dirname, 'node_modules/tailwindcss'),
            '@tailwindcss/forms': resolve(__dirname, 'node_modules/@tailwindcss/forms'),
        },
    },
};
