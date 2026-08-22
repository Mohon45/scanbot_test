import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
    plugins: [react()],
    server: {
        // proxy: {
        //     "/api": "http://localhost:4000",
        //     // "/api": "https://inventory-system-backend-six.vercel.app",
        // },
        allowedHosts: ["sushi-praising-pedometer.ngrok-free.dev"],
    },
});
