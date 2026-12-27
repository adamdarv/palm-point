import { Hono } from "hono";
import { serveStatic } from "@hono/bun";
import { existsSync } from "node:fs";
import { relative, resolve } from "node:path";
import { compress } from "hono/compress";
import { defineMiddleware } from "hono/handler";

const bundledDir = resolve(import.meta.dir, "static");
const staticDir = existsSync(bundledDir)
  ? bundledDir
  : resolve(import.meta.dir, "../../../build/static");

const root = relative(process.cwd(), staticDir) || ".";

const ALLOWED_HOSTS = new Set(["localhost:3000", "127.0.0.1:3000"]);

const extraAllowedHost = process.env.HOST;

if (extraAllowedHost) {
  ALLOWED_HOSTS.add(extraAllowedHost);
}

console.log("Allowed hosts:", Array.from(ALLOWED_HOSTS));

const allowHosts = defineMiddleware(async (c, next) => {
  const host = c.req.header("host");
  if (!host || !ALLOWED_HOSTS.has(host)) {
    return c.text("Invalid Host header", 400);
  }
  await next();
});

const app = new Hono();
app.use("*", allowHosts);
app.use("*", compress());
app.get("/", serveStatic({ root, path: "index.html" }));
app.use("/*", async (c, next) => {
  await next();
  if (c.res.ok) {
    c.header(
      "Cache-Control",
      c.req.path.startsWith("/assets/")
        ? "public, max-age=31536000, immutable"
        : "public, max-age=3600",
    );
  }
});
app.use("/*", serveStatic({ root }));

export default app;
