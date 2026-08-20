import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    // Dev-only workaround for the API not sending CORS headers: the
    // browser only ever talks to localhost, and Vite forwards /api/*
    // requests to the real backend server-side, where CORS doesn't apply.
    // This does NOT help a production build served statically — that
    // still needs the backend to send Access-Control-Allow-Origin, or a
    // real reverse proxy in front of it.
    proxy: {
      "/api": {
        target: "http://13.60.233.201",
        changeOrigin: true,
      },
    },
  },
});
