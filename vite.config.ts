import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import tailwindcss from "@tailwindcss/vite";

// https://vite.dev/config/
export default defineConfig({
  base: "./",
  optimizeDeps: {
    include: [
      "three",
      "@react-three/fiber",
      "@react-three/drei",
      "three/examples/jsm/geometries/RoundedBoxGeometry.js",
    ],
  },
  plugins: [
    react(),
    tailwindcss(),
    {
      name: "residence-catalog",
      resolveId(id) {
        if (id === "virtual:residence-catalog") return "\0residence-catalog";
      },
      async load(id) {
        if (id !== "\0residence-catalog") return;
        const { createCms } = await import("v0-cms");
        const { default: config } = await import("./v0-cms.config");
        const cms = createCms({ config });
        const [development, layouts, finishes] = await Promise.all([
          cms.getEntry("development", "solaya"),
          cms.getEntries("residences"),
          cms.getEntries("finishes"),
        ]);
        if (!development || !layouts.length || !finishes.length)
          throw new Error(
            "Add a development, a residence and a finish to the showroom catalog.",
          );
        return `export default ${JSON.stringify({ project: development.data, layouts: layouts.map((e) => ({ ...e.data, slug: e.slug })).sort((a, b) => a.bedrooms - b.bedrooms), finishes: finishes.map((e) => ({ ...e.data, slug: e.slug })).sort((a, b) => a.premium - b.premium) })};`;
      },
      configureServer(server) {
        const dir = path.resolve(".v0-cms");
        server.watcher.add(dir);
        server.watcher.on("all", (_, file) => {
          if (!path.resolve(file).startsWith(dir + path.sep)) return;
          const mod = server.moduleGraph.getModuleById("\0residence-catalog");
          if (mod) server.moduleGraph.invalidateModule(mod);
          server.ws.send({ type: "full-reload" });
        });
      },
    },
  ],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  server: {
    host: true,
    port: 5173,
    allowedHosts: [
      "sb-6ur5qi2qt00d.vercel.run",
      "de2f3d5149df.ngrok-free.app",
      "workspace-iqtkxi1r-9f7952035d1a70ce.v0.build",
    ],
  },
});
