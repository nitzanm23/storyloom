/**
 * Storyloom: Vite config.
 *
 * Build settings and the PWA: manifest, icons, and the precached app. DEPLOY_BASE sets the base
 * path, such as /storyloom/ on GitHub Pages.
 */

import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";
import { defineConfig } from "vitest/config";

export default defineConfig({
  base: process.env.DEPLOY_BASE || "/",
  plugins: [
    react(),
    VitePWA({
      registerType: "prompt",
      injectRegister: false,
      includeAssets: [
        "favicon.svg",
        "favicon.ico",
        "apple-touch-icon.png",
        "brand/*.svg",
      ],
      manifest: {
        id: "./",
        name: "Storyloom - Build a world. Tell your story.",
        short_name: "Storyloom",
        description:
          "Build a little 3D island, write branching conversations, puzzles, and endings, then play your story.",
        theme_color: "#d3e3df",
        background_color: "#edf3e6",
        display: "standalone",
        start_url: "./",
        scope: "./",
        icons: [
          {
            src: "web-app-manifest-192x192.png",
            sizes: "192x192",
            type: "image/png",
            purpose: "any",
          },
          {
            src: "web-app-manifest-512x512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "any",
          },
          {
            src: "web-app-manifest-maskable-512x512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "maskable",
          },
        ],
      },
      workbox: {
        globPatterns: ["**/*.{js,css,html,svg,png,woff2,ico}"],
        // Only the Latin font files are needed offline; other scripts fall back to system fonts
        globIgnores: [
          "**/*-{cyrillic,cyrillic-ext,greek,latin-ext,vietnamese}-*.woff2",
        ],
        maximumFileSizeToCacheInBytes: 2 * 1024 * 1024,
        navigateFallback: "index.html",
        // Files opened directly, such as sitemap.xml, come from the server, not the app shell
        navigateFallbackDenylist: [/\/[^/?]+\.[^/?]+$/],
        cleanupOutdatedCaches: true,
      },
    }),
  ],
  build: {
    target: "es2022",
    sourcemap: false,
    // Three.js alone is about 600 kB; it loads lazily with the 3D world, after the page appears
    chunkSizeWarningLimit: 700,
  },
  // Vitest reads this file too; component tests opt into a simulated browser per file
  test: {
    include: ["tests/**/*.test.{ts,tsx}"],
    environment: "node",
    restoreMocks: true,
    setupFiles: ["tests/setup.ts"],
  },
});
