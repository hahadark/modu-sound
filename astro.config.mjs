import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import remarkGfm from 'remark-gfm';

export default defineConfig({
  output: 'static',
  site: 'https://sound.ingonglab.com',
  markdown: {
    gfm: false,
    remarkPlugins: [[remarkGfm, { singleTilde: false }]],
  },
  integrations: [
    sitemap(),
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
