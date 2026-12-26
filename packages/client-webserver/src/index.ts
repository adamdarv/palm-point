import { Hono } from "hono";
import { serveStatic } from "@hono/bun";
import { existsSync } from "node:fs";
import { relative, resolve } from "node:path";
import { compress } from "hono/compress";

const bundledDir = resolve(import.meta.dir, "static");
const staticDir = existsSync(bundledDir)
  ? bundledDir
  : resolve(import.meta.dir, "../../../build/static");

const root = relative(process.cwd(), staticDir) || ".";

const app = new Hono();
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
