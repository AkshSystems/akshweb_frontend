import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import { STATIC_PATHS, dynamicRoute, normalizePath } from "./src/seo/metadata.js";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  return {
    plugins: [react(), {
      name:"aksh-seo-preview",
      configurePreviewServer(server) {
        server.middlewares.use((req,_res,next)=>{
          const url=new URL(req.url,"http://localhost");
          const path=normalizePath(url.pathname);
          if(path!=="/"&&STATIC_PATHS.includes(path))req.url=path+".html"+url.search;
          else if(dynamicRoute(path))req.url="/app-shell.html";
          else if(path==="/admin")req.url="/admin.html";
          next();
        });
      },
    }],
    server: {
      port: Number(env.VITE_DEV_PORT) || 5173,
      proxy: { "/api": { target: "http://127.0.0.1:3001", changeOrigin: true } },
    },
  };
});
