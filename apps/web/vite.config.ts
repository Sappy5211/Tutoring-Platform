import { defineConfig, loadEnv, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { handleTutor } from "./api/tutor";

/** Dev-only: serves the same handler as the Vercel function at /api/tutor, reading keys from the
 *  git-ignored .env.local (loadEnv is a dotenv-style reader). Keys never reach the client bundle. */
function tutorApi(mode: string): Plugin {
  return {
    name: "vidya-tutor-api",
    configureServer(server) {
      const env = loadEnv(mode, process.cwd(), "");
      server.middlewares.use("/api/tutor", (req, res) => {
        const chunks: Buffer[] = [];
        req.on("data", (c: Buffer) => chunks.push(c));
        req.on("end", async () => {
          const request = new Request("http://localhost/api/tutor", { method: req.method, headers: req.headers as Record<string, string>, body: req.method === "POST" ? Buffer.concat(chunks) : undefined });
          const out = await handleTutor(request, env);
          res.statusCode = out.status;
          out.headers.forEach((v, k) => res.setHeader(k, v));
          res.end(await out.text());
        });
      });
    },
  };
}

export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss(), tutorApi(mode)],
  build: { sourcemap: true, rollupOptions: { output: { manualChunks(id) {
  if (id.includes("recharts")) return "charts";
  if (id.includes("/packages/fixtures/src/class6/")) return "class6-content";
  if (/node_modules\/(react|react-dom|scheduler)\//.test(id)) return "react";
  if (id.includes("@tiptap") || id.includes("prosemirror") || id.includes("rope-sequence") || id.includes("orderedmap") || id.includes("w3c-keyname") || id.includes("crelt")) return "editor";
  if (id.includes("motion/react") || id.includes("/node_modules/motion")) return "motion";
} } } }
}));
