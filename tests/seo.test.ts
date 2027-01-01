import assert from "node:assert/strict";
import { test } from "node:test";
import { readFileSync } from "node:fs";
import { BUSINESS_NAME, BASE_URL } from "../shared/business";
import { getRouteMeta, isKnownRoute } from "../shared/routeMeta";
import { getRouteMeta as getServerRouteMeta } from "../server/routeMeta";
import { getJsonLd } from "../server/structuredData";
import { getStaticContent } from "../server/staticContent";

const sitemap = readFileSync(new URL("../client/public/sitemap.xml", import.meta.url), "utf8");
const indexablePaths = Array.from(sitemap.matchAll(/<loc>(.*?)<\/loc>/g), match => new URL(match[1]).pathname);

test("sitemap routes have unique titles, descriptions and matching canonical URLs", () => {
  const titles = new Set<string>();
  const descriptions = new Set<string>();
  for (const path of indexablePaths) {
    assert.ok(isKnownRoute(path), path);
    const meta = getRouteMeta(path);
    assert.deepEqual(meta, getServerRouteMeta(path));
    assert.equal(meta.canonical, BASE_URL + path);
    assert.equal(meta.robots ?? "index, follow", "index, follow");
    assert.ok(!titles.has(meta.title), path);
    assert.ok(!descriptions.has(meta.description), path);
    titles.add(meta.title);
    descriptions.add(meta.description);
  }
  assert.equal(indexablePaths.length, 15);
});

test("booking and confirmation stay noindex; unknown pages have no canonical", () => {
  for (const path of ["/booknow", "/booking-confirmed"]) {
    assert.equal(getRouteMeta(path).robots, "noindex, follow");
    assert.ok(!indexablePaths.includes(path));
  }
  assert.equal(getRouteMeta("/missing-page").robots, "noindex, nofollow");
  assert.equal(getRouteMeta("/missing-page").canonical, "");
});

test("homepage schema uses canonical brand and no private address", () => {
  const schemas = Array.from(getJsonLd("/").matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g), m => JSON.parse(m[1]));
  assert.equal(schemas.filter(s => s["@type"] === "WebSite").length, 1);
  assert.equal(schemas.filter(s => s["@type"] === "HomeAndConstructionBusiness").length, 1);
  for (const schema of schemas) assert.equal(schema.name, BUSINESS_NAME);
  assert.ok(!getJsonLd("/").includes("streetAddress"));
});

test("server fallback offers crawlable links to all five city pages", () => {
  for (const path of ["/", "/services"]) {
    const html = getStaticContent(path);
    for (const city of indexablePaths.filter(p => p.startsWith("/home-inspection-"))) {
      assert.ok(html.includes('href="' + city + '"'), city);
    }
    assert.ok(html.includes("/booknow"));
  }
});
