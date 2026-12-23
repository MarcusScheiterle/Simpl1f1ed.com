import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Firebase Hosting serves the "build" folder.
export default defineConfig({
  plugins: [react()],
  build: { outDir: "build" },
});
