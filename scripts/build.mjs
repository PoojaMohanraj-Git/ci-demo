// BUILD: copies the site files into dist/. dist/ is what gets published "live".
import { rmSync, mkdirSync, cpSync } from "node:fs";

rmSync("dist", { recursive: true, force: true });
mkdirSync("dist");
cpSync("index.html", "dist/index.html");
cpSync("src", "dist/src", { recursive: true });
console.log("Build done: dist/ is ready.");
