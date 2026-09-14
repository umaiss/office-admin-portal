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
        target: "http://13.205.21.213",
        changeOrigin: true,
      },
      // NEW — /health/live, /health/ready (Health tag): liveness/readiness
      // probes live outside /api/v1 on the real host, so they need their
      // own proxy entry too.
      "/health": {
        target: "http://13.205.21.213",
        changeOrigin: true,
      },
    },
  },
});
