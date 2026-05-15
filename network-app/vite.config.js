import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";
import tailwindcss from "@tailwindcss/vite";
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: "autoUpdate",
      manifest: {
        name: "Hệ thống tra cứu mạng",
        short_name: "Network App",
        description: "Tra cứu IP, Thiết bị, LAN",
        theme_color: "#ffffff",
        icons: [
          {
            src: "OIP.jpg",
            sizes: "192x192",
            type: "image/png",
          },
          {
            src: "OIP.jpg",
            sizes: "512x512",
            type: "image/png",
          },
        ],
      },
    }),
  ],
});
