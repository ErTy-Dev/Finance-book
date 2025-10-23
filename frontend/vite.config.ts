import path from 'path';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// https://vite.dev/config/
export default defineConfig({
	plugins: [react(), tailwindcss()],
	server: {
		port: 3000,
		host: true,
		open: true,
	},
	resolve: {
		alias: {
			'@': path.resolve(__dirname, './src'),
		},
		// dedupe: ['react', 'react-dom'],
	},
	build: {
		// sourcemap: process.env.NODE_ENV === 'development',
		sourcemap: true,
		target: 'es2020',
		cssCodeSplit: true,
		rollupOptions: {
			output: {
				chunkFileNames: 'assets/chunk-[name]-[hash].js',
				entryFileNames: 'assets/entry-[name]-[hash].js',
				assetFileNames: ({ name }) => {
					if (/\.(css)$/.test(name ?? '')) {
						return 'assets/css/[name]-[hash][extname]';
					}
					if (/\.(png|jpe?g|svg|webp|gif|avif)$/.test(name ?? '')) {
						return 'assets/images/[name]-[hash][extname]';
					}
					return 'assets/[name]-[hash][extname]';
				},
				// Manual chunks: разделяем зависимости по доменам под ваш стек
				manualChunks(id) {
					if (!id.includes('node_modules')) return;
					// Framework core
					// if (id.includes('/react') || id.includes('react-dom')) return 'vendor.react';
					// Router
					if (id.includes('react-router') || id.includes('react-router-dom')) return 'vendor.router';
					// TanStack Query/Table
					if (id.includes('@tanstack/react-query') || id.includes('@tanstack/react-table')) return 'vendor.tanstack';
					// UI libs: Radix, lucide, cmdk, style utils
					if (
						id.includes('@radix-ui/') ||
						id.includes('lucide-react') ||
						id.includes('cmdk') ||
						id.includes('class-variance-authority') ||
						id.includes('clsx') ||
						id.includes('tailwind-merge') ||
						id.includes('sonner')
					)
						return 'vendor.ui';
					// Charts
					if (id.includes('recharts')) return 'vendor.charts';
					// Forms & validation
					if (id.includes('react-hook-form') || id.includes('@hookform/resolvers') || id.includes('zod')) return 'vendor.forms';
					// Utilities
					if (id.includes('date-fns') || id.includes('js-cookie')) return 'vendor.utils';
					// State
					// if (id.includes('zustand')) return 'vendor.state';
					// Network
					if (id.includes('axios')) return 'vendor.net';

					return 'vendor';
				},
			},
		},
		minify: 'esbuild',
		chunkSizeWarningLimit: 1000,
		reportCompressedSize: true,
	},
	logLevel: 'info', // 'info'|'warn'|'error'|'silent'
	clearScreen: true,
});
