import path from "path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { VitePWA } from "vite-plugin-pwa";
export default defineConfig({
    server: {
        port: 5173,
        fs: {
            // Allow serving files from the monorepo root (where node_modules lives)
            allow: ["/Users/cno/ServiceSyndicat"],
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
    ]
});
