import path from "path";
import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig(({ mode }) => {
  const root = path.resolve(__dirname);
  const loaded = loadEnv(mode, root, "");
  const supabaseUrl =
    loaded.VITE_SUPABASE_URL || loaded.NEXT_PUBLIC_SUPABASE_URL || "";
  const supabaseAnonKey =
    loaded.VITE_SUPABASE_ANON_KEY || loaded.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

  return {
  server: {
    port: 5173,
    fs: {
      allow: [path.resolve(__dirname, "."), path.resolve(__dirname, "..")],
    },
  },
  resolve: {
    alias: { "@": path.resolve(__dirname, "./src") },
  },
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: "autoUpdate",
      manifest: {
        name: "Gestion Syndicat",
        short_name: "Syndicat",
        description: "Plateforme de gestion syndicale",
        theme_color: "#2d6a4f",
        background_color: "#fafaf5",
        display: "standalone",
        icons: [
          {
            src: "/icon-192.png",
            sizes: "192x192",
            type: "image/png"
          },
          {
            src: "/icon-512.png",
            sizes: "512x512",
            type: "image/png"
          }
        ]
      }
    })
  ],
  define: {
    "import.meta.env.VITE_SUPABASE_URL": JSON.stringify(supabaseUrl),
    "import.meta.env.VITE_SUPABASE_ANON_KEY": JSON.stringify(supabaseAnonKey),
  },
};
});
