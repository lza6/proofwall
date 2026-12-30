import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// 本机 shell 的 NODE_ENV=development 会让 vite build 打 dev 版 React
// （jsxDEV + StrictMode 双跑 effect + 双倍体积）。build 时先把 NODE_ENV 钉成
// production 再创建插件：plugin-react 与 Vite 的 define 都按它选生产分支。
export default defineConfig(({ command }) => {
  if (command === "build") process.env.NODE_ENV = "production";
  return {
    plugins: [react(), tailwindcss()],
    base: "./",
  };
});
