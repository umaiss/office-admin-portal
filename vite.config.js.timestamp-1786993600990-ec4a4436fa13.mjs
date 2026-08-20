// vite.config.js
import { defineConfig } from "file:///sessions/affectionate-dreamy-newton/mnt/office-admin-portal/node_modules/vite/dist/node/index.js";
import react from "file:///sessions/affectionate-dreamy-newton/mnt/office-admin-portal/node_modules/@vitejs/plugin-react/dist/index.js";
var vite_config_default = defineConfig({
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
        changeOrigin: true
      }
    }
  }
});
export {
  vite_config_default as default
};
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsidml0ZS5jb25maWcuanMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbImNvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9kaXJuYW1lID0gXCIvc2Vzc2lvbnMvYWZmZWN0aW9uYXRlLWRyZWFteS1uZXd0b24vbW50L29mZmljZS1hZG1pbi1wb3J0YWxcIjtjb25zdCBfX3ZpdGVfaW5qZWN0ZWRfb3JpZ2luYWxfZmlsZW5hbWUgPSBcIi9zZXNzaW9ucy9hZmZlY3Rpb25hdGUtZHJlYW15LW5ld3Rvbi9tbnQvb2ZmaWNlLWFkbWluLXBvcnRhbC92aXRlLmNvbmZpZy5qc1wiO2NvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9pbXBvcnRfbWV0YV91cmwgPSBcImZpbGU6Ly8vc2Vzc2lvbnMvYWZmZWN0aW9uYXRlLWRyZWFteS1uZXd0b24vbW50L29mZmljZS1hZG1pbi1wb3J0YWwvdml0ZS5jb25maWcuanNcIjtpbXBvcnQgeyBkZWZpbmVDb25maWcgfSBmcm9tIFwidml0ZVwiO1xuaW1wb3J0IHJlYWN0IGZyb20gXCJAdml0ZWpzL3BsdWdpbi1yZWFjdFwiO1xuXG5leHBvcnQgZGVmYXVsdCBkZWZpbmVDb25maWcoe1xuICBwbHVnaW5zOiBbcmVhY3QoKV0sXG4gIHNlcnZlcjoge1xuICAgIC8vIERldi1vbmx5IHdvcmthcm91bmQgZm9yIHRoZSBBUEkgbm90IHNlbmRpbmcgQ09SUyBoZWFkZXJzOiB0aGVcbiAgICAvLyBicm93c2VyIG9ubHkgZXZlciB0YWxrcyB0byBsb2NhbGhvc3QsIGFuZCBWaXRlIGZvcndhcmRzIC9hcGkvKlxuICAgIC8vIHJlcXVlc3RzIHRvIHRoZSByZWFsIGJhY2tlbmQgc2VydmVyLXNpZGUsIHdoZXJlIENPUlMgZG9lc24ndCBhcHBseS5cbiAgICAvLyBUaGlzIGRvZXMgTk9UIGhlbHAgYSBwcm9kdWN0aW9uIGJ1aWxkIHNlcnZlZCBzdGF0aWNhbGx5IFx1MjAxNCB0aGF0XG4gICAgLy8gc3RpbGwgbmVlZHMgdGhlIGJhY2tlbmQgdG8gc2VuZCBBY2Nlc3MtQ29udHJvbC1BbGxvdy1PcmlnaW4sIG9yIGFcbiAgICAvLyByZWFsIHJldmVyc2UgcHJveHkgaW4gZnJvbnQgb2YgaXQuXG4gICAgcHJveHk6IHtcbiAgICAgIFwiL2FwaVwiOiB7XG4gICAgICAgIHRhcmdldDogXCJodHRwOi8vMTMuNjAuMjMzLjIwMVwiLFxuICAgICAgICBjaGFuZ2VPcmlnaW46IHRydWUsXG4gICAgICB9LFxuICAgIH0sXG4gIH0sXG59KTtcbiJdLAogICJtYXBwaW5ncyI6ICI7QUFBc1csU0FBUyxvQkFBb0I7QUFDblksT0FBTyxXQUFXO0FBRWxCLElBQU8sc0JBQVEsYUFBYTtBQUFBLEVBQzFCLFNBQVMsQ0FBQyxNQUFNLENBQUM7QUFBQSxFQUNqQixRQUFRO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUEsSUFPTixPQUFPO0FBQUEsTUFDTCxRQUFRO0FBQUEsUUFDTixRQUFRO0FBQUEsUUFDUixjQUFjO0FBQUEsTUFDaEI7QUFBQSxJQUNGO0FBQUEsRUFDRjtBQUNGLENBQUM7IiwKICAibmFtZXMiOiBbXQp9Cg==
