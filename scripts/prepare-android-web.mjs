// Capacitor needs an index.html; TanStack Start's SPA build writes it as _shell.html.
import { copyFileSync, existsSync } from "node:fs";

const dir = ".output/public";
if (!existsSync(`${dir}/_shell.html`)) {
  console.error("Missing .output/public/_shell.html. Run the SPA build first (npm run build:android).");
  process.exit(1);
}
copyFileSync(`${dir}/_shell.html`, `${dir}/index.html`);
console.log("Created .output/public/index.html for Capacitor.");
