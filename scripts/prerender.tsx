import { readFile, writeFile, mkdir } from "node:fs/promises";
import { resolve, join } from "node:path";
import { renderToString } from "react-dom/server";
import { createElement } from "react";
import App, { titleFor } from "../src/App";
import { projects } from "../src/content";
import { districts } from "../src/atlas";
import { loadEnv } from "vite";
const out = resolve("dist"),
  template = await readFile(join(out, "index.html"), "utf8");
const name =
  process.env.SITE_URL ||
  loadEnv("production", process.cwd(), "SITE_").SITE_URL ||
  "https://saigo-city.giftedorbit8.chatgpt.site";
const base = new URL(name);
if (!["https:", "http:"].includes(base.protocol))
  throw new Error("SITE_URL requires https or http.");
const paths = [
  "/",
  "/projects",
  "/profile",
  ...projects.map((p) => "/projects/" + p.id),
  ...districts.map((d) => "/districts/" + d.id),
];
const escape = (s: string) =>
  s
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
for (const path of [...paths, "/404"]) {
  const title = escape(titleFor(path)),
    canonical = escape(new URL(path, base).href);
  const desc =
    projects.find((p) => path === "/projects/" + p.id)?.summary ??
    districts.find((d) => path === "/districts/" + d.id)?.detail;
  let html = template
    .replace(/<title>[^<]*<\/title>/, "<title>" + title + "</title>")
    .replace(/(<meta\s+property="og:title"\s+content=")[^"]*/, "$1" + title);
  if (desc)
    html = html
      .replace(
        /(<meta\s+name="description"\s+content=")[^"]*/,
        "$1" + escape(desc),
      )
      .replace(
        /(<meta\s+property="og:description"\s+content=")[^"]*/,
        "$1" + escape(desc),
      );
  html = html.replace(
    "</head>",
    '<link rel="canonical" href="' +
      canonical +
      '"/><meta property="og:url" content="' +
      canonical +
      '"/><meta property="og:image" content="' +
      escape(new URL("/social.png", base).href) +
      '"/><meta property="og:image:alt" content="Saigovardhan Sasanapuri’s engineering portfolio, Saigo City"/>' +
      (path === "/404" ? '<meta name="robots" content="noindex"/>' : "") +
      "</head>",
  );
  html = html.replace(
    '<div id="root"></div>',
    () =>
      '<div id="root">' +
      renderToString(createElement(App, { initialUrl: path })) +
      "</div>",
  );
  const folder = path === "/404" ? out : join(out, path.slice(1));
  await mkdir(folder, { recursive: true });
  await writeFile(
    join(folder, path === "/404" ? "404.html" : "index.html"),
    html,
  );
}
await writeFile(
  join(out, "sitemap.xml"),
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
    paths
      .map(
        (path) =>
          "<url><loc>" + escape(new URL(path, base).href) + "</loc></url>",
      )
      .join("") +
    "</urlset>",
);
await writeFile(
  join(out, "robots.txt"),
  "User-agent: *\nAllow: /\nSitemap: " +
    new URL("/sitemap.xml", base).href +
    "\n",
);
console.log(
  "Pre-rendered " +
    paths.length +
    " portfolio routes, the 404 page and sitemap.",
);
