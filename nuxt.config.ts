import tailwindcss from "@tailwindcss/vite";

export default defineNuxtConfig({
  compatibilityDate: "2025-07-15",
  devtools: { enabled: true },
  css: ["vue-sonner/style.css", "~/assets/css/main.css"],
  modules: [
    "shadcn-nuxt",
    "@pinia/nuxt",
    "@vite-pwa/nuxt",
  ],
  shadcn: {
    prefix: "",
    componentDir: "@/components/ui",
  },
  runtimeConfig: {
    public: {
      API_URL: process.env.NUXT_PUBLIC_API_URL,
    },
  },
  vite: {
    plugins: [tailwindcss()],
    build: {
      rollupOptions: {
        output: {
          manualChunks(id) {
            const normalized = id.replace(/\\/g, "/");
            if (
              normalized.includes("/pages/panel/organizer") ||
              normalized.includes("/components/view/organizer/") ||
              normalized.includes("/composables/organizer/") ||
              normalized.includes("/store/organizer/")
            ) {
              return "organizer-panel";
            }
            if (
              normalized.includes("/desktop/") ||
              normalized.includes("/assets/img/desktop/")
            ) {
              return "desktop-views";
            }
          },
        },
      },
    },
  },
  pwa: {
    registerType: "prompt",

    manifest: {
      id: "/",
      name: "Basketball Competition",
      short_name: "Basketball",
      description: "Basketball Competition Management",
      lang: "fa",
      dir: "rtl",

      start_url: "/hub",
      scope: "/",
      display: "standalone",
      orientation: "portrait",

      theme_color: "#0f172a",
      background_color: "#0f172a",

      icons: [
        {
          src: "/pwa/icon-192.png",
          sizes: "192x192",
          type: "image/png",
        },
        {
          src: "/pwa/icon-512.png",
          sizes: "512x512",
          type: "image/png",
        },
        {
          src: "/pwa/maskable-512.png",
          sizes: "512x512",
          type: "image/png",
          purpose: "maskable",
        },
      ],
    },

    workbox: {
      navigateFallback: "/hub",
      globPatterns: ["**/*.{js,css,html,ico}"],
      globIgnores: ["**/desktop-*", "**/organizer-*"],

      runtimeCaching: [
        {
          urlPattern: /\.(?:woff2?|png|webp|svg)$/i,
          handler: "CacheFirst",
          options: {
            cacheName: "static-assets",
            expiration: {
              maxEntries: 60,
              maxAgeSeconds: 60 * 60 * 24 * 30,
            },
          },
        },
      ],
    },

    devOptions: {
      enabled: false,
    },
  },
  app: {
    pageTransition: { name: "page", mode: "out-in" },
    layoutTransition: { name: "layout", mode: "out-in" },
  },
});
