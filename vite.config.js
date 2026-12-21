import path from 'node:path';

import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import eslint from 'vite-plugin-eslint';
import tailwindcss from '@tailwindcss/vite';

const apiProxy = (apiBaseUrl) => {
    if (!apiBaseUrl) return undefined;
    const { origin, pathname } = new URL(apiBaseUrl);
    return {
        '/api': {
            target: origin,
            changeOrigin: true,
            rewrite: (requestPath) => requestPath.replace(/^\/api/, pathname.replace(/\/+$/, '')),
        },
    };
};

export default defineConfig(({ mode }) => {
    const proxy = apiProxy(loadEnv(mode, process.cwd(), '').VITE_API_BASE_URL);

    return {
        server: { proxy },
        preview: { proxy },
        plugins: [
            eslint({
                cache: false,
                include: ['src/**/*.js', 'src/**/*.jsx', 'eslint.config.js'],
            }),
            react(),
            tailwindcss(),
        ],
        resolve: {
            alias: { '@': path.resolve(process.cwd(), 'src') },
        },
        test: {
            setupFiles: ['src/i18n/test-setup.js'],
            projects: [
                {
                    extends: true,
                    test: {
                        name: 'unit',
                        include: ['src/**/*.test.js', 'middleware.test.js'],
                        environment: 'node',
                    },
                },
                {
                    extends: true,
                    test: {
                        name: 'ui',
                        include: ['src/**/*.test.jsx'],
                        environment: 'jsdom',
                        setupFiles: ['src/test/setup-dom.js'],
                    },
                },
            ],
        },
    };
});
