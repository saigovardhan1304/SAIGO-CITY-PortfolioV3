import { readdir, readFile, mkdir, writeFile } from "node:fs/promises";
import { join, relative, resolve } from "node:path";
import { zipSync } from "fflate";
const project = process.cwd();
const files = {};
async function addFile(path) {
  const key = "Saigo-City/" + relative(project, path).split("\\").join("/");
  files[key] = new Uint8Array(await readFile(path));
}
async function collect(dir) {
  for (const item of await readdir(dir, { withFileTypes: true })) {
    if (
      item.name.startsWith(".") ||
      item.name === "__pycache__" ||
      item.name.endsWith(".pyc")
    )
      continue;
    const path = join(dir, item.name);
    if (item.isDirectory()) await collect(path);
    else if (item.isFile()) await addFile(path);
  }
}
for (const folder of ["api", "public", "scripts", "src", "tests"])
  await collect(join(project, folder));
for (const name of [
  "package.json",
  "package-lock.json",
  "README.md",
  "CONTENT-SOURCES.md",
  "CREDITS.md",
  "index.html",
  "tsconfig.json",
  "vite.config.ts",
  "playwright.config.ts",
  "eslint.config.js",
  "vercel.json",
  ".env.example",
  ".gitignore",
])
  await addFile(join(project, name));
const out = resolve("release");
await mkdir(out, { recursive: true });
await writeFile(join(out, "Saigo-City.zip"), zipSync(files, { level: 5 }));
console.log(
  "Created release/Saigo-City.zip with " +
    Object.keys(files).length +
    " source and asset files.",
);
