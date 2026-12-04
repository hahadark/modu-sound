import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import mdx from '@astrojs/mdx';
import tailwindcss from '@tailwindcss/vite';
import remarkGfm from 'remark-gfm';

export default defineConfig({
  output: 'static',
  site: 'https://modu-sound.pages.dev',
  markdown: {
    gfm: false,
    remarkPlugins: [[remarkGfm, { singleTilde: false }]],
  },
  integrations: [
    react(),
    mdx({
      gfm: false,
      remarkPlugins: [[remarkGfm, { singleTilde: false }]],
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
});
