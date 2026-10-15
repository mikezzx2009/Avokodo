import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { ROBOT_PROJECTS } from "../lib/robotic-arms.ts";

const root = new URL("../", import.meta.url);
const origin = "https://www.avokodotech.com";
const collectionPath = "/catalog/robotic-arms/";
const expectedProjects = [
  ["silver-robot-arm", "Silver Robot Arm"],
  ["servo-linkage-robot-arm", "Servo Linkage Robot Arm"],
  ["3d-printed-robot-arm", "3D-Printed Robot Arm Concept"],
  ["4dof-robot-arm", "4DOF Robot Arm"],
  ["dual-arm-robot-assembly", "Dual-Arm Robot Assembly"],
  ["geared-gripper-v2", "Geared Gripper V2"],
];

function decodeEntities(value) {
  return value.replace(/&(#x[\da-f]+|#\d+|amp|lt|gt|quot|apos|nbsp);/gi, (match, entity) => {
    if (entity[0] === "#") {
      return String.fromCodePoint(
        entity[1].toLowerCase() === "x"
          ? Number.parseInt(entity.slice(2), 16)
          : Number.parseInt(entity.slice(1), 10),
      );
    }
    return { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " }[entity.toLowerCase()] ?? match;
  });
}

// Inspect the exported markup, excluding Next's hydration payloads. An asset
// mentioned only in a script must not count as a rendered image or video.
function renderedMarkup(html) {
  return html.replace(/<script\b[^>]*>[\s\S]*?<\/script\s*>/gi, "")
    .replace(/<style\b[^>]*>[\s\S]*?<\/style\s*>/gi, "");
}

function textContent(markup) {
  return decodeEntities(markup.replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();
}

function openingElements(markup, tag) {
  return [...markup.matchAll(new RegExp(`<${tag}\\b([^>]*)>`, "gi"))].map((match) => {
    const attributes = new Map();
    for (const attribute of match[1].matchAll(/([^\s"'<>\/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g)) {
      attributes.set(attribute[1].toLowerCase(), decodeEntities(attribute[2] ?? attribute[3] ?? attribute[4] ?? ""));
    }
    return attributes;
  });
}

async function exportedPage(route) {
  const html = await readFile(new URL(`out${route}index.html`, root), "utf8");
  const markup = renderedMarkup(html);
  return {
    markup,
    text: textContent(markup),
    links: openingElements(markup, "a"),
    images: openingElements(markup, "img"),
    videos: openingElements(markup, "video"),
    canonical: openingElements(markup, "link")
      .filter((element) => element.get("rel") === "canonical")
      .map((element) => element.get("href")),
    headings: [...markup.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1\s*>/gi)]
      .map((match) => textContent(match[1])),
  };
}

function assertLink(page, href, context) {
  assert.ok(page.links.some((link) => link.get("href") === href), `${context}: missing navigable link ${href}`);
}

const assetChecks = new Map();
function assertExportedAsset(src) {
  if (!assetChecks.has(src)) {
    assetChecks.set(src, (async () => {
      assert.ok(src.startsWith("/robotic-arms/") || src.startsWith("/factory-material/"), `Unexpected asset path: ${src}`);
      const [original, exported] = await Promise.all([
        readFile(new URL(`public${src}`, root)),
        readFile(new URL(`out${src}`, root)),
      ]);
      assert.ok(original.length > 0, `${src} must not be empty`);
      assert.deepEqual(exported, original, `${src} must be copied to the export without corruption`);
      if (src.endsWith(".webp")) {
        assert.equal(exported.toString("ascii", 0, 4), "RIFF", `${src}: WebP container`);
        assert.equal(exported.toString("ascii", 8, 12), "WEBP", `${src}: WebP type`);
      } else if (src.endsWith(".mp4")) {
        assert.equal(exported.toString("ascii", 4, 8), "ftyp", `${src}: MP4 container`);
      }
    })());
  }
  return assetChecks.get(src);
}

test("Catalog opens the Robotic Arms collection and all six independent projects", async () => {
  const [catalog, collection] = await Promise.all([
    exportedPage("/catalog/"),
    exportedPage(collectionPath),
  ]);
  assertLink(catalog, collectionPath, "Catalog");
  assert.deepEqual(collection.canonical, [`${origin}${collectionPath}`]);
  assert.deepEqual(collection.headings, ["Robotic Arms"]);
  assert.equal(ROBOT_PROJECTS.length, 6);
  assert.deepEqual(ROBOT_PROJECTS.map(({ slug, title }) => [slug, title]), expectedProjects);

  for (const [slug, title] of expectedProjects) {
    assertLink(collection, `${collectionPath}${slug}/`, "Robotic Arms collection");
    assert.ok(collection.text.includes(title), `${title} must be visible in the collection`);
  }
});

test("The published project set contains 22 distinct renders and 8 distinct animations", () => {
  const renders = ROBOT_PROJECTS.flatMap((project) => project.renders.map((render) => render.src));
  const videos = ROBOT_PROJECTS.flatMap((project) => project.videos.map((video) => video.src));
  assert.equal(renders.length, 22);
  assert.equal(new Set(renders).size, 22);
  assert.equal(videos.length, 8);
  assert.equal(new Set(videos).size, 8);
});

for (const [slug, title] of expectedProjects) {
  test(`${title}: exported detail has its canonical, title and collection return link`, async () => {
    const route = `${collectionPath}${slug}/`;
    const page = await exportedPage(route);
    assert.deepEqual(page.canonical, [`${origin}${route}`]);
    assert.deepEqual(page.headings, [title]);
    assertLink(page, collectionPath, title);
    assertLink(page, "/contact/", title);
  });

  test(`${title}: every render and playable animation is present with real exported assets`, async () => {
    const project = ROBOT_PROJECTS.find((item) => item.slug === slug);
    const page = await exportedPage(`${collectionPath}${slug}/`);
    const renderedImages = new Map(page.images.map((element) => [element.get("src"), element]));
    const renderedVideos = new Map(page.videos.map((element) => [element.get("src"), element]));

    for (const render of project.renders) {
      const image = renderedImages.get(render.src);
      assert.ok(image, `${title}: ${render.src} must be an actual rendered image`);
      assert.ok(image.get("alt")?.trim(), `${render.src} needs descriptive alt text`);
      assertLink(page, render.src, `${title} full-size render`);
      await assertExportedAsset(render.src);
    }

    assert.equal(page.videos.length, project.videos.length, `${title}: all expected videos, with no duplicate video players`);
    for (const video of project.videos) {
      const player = renderedVideos.get(video.src);
      assert.ok(player, `${title}: ${video.src} must be an actual video player`);
      assert.ok(player.has("controls"), `${video.src} needs playback controls`);
      assert.ok(player.has("playsinline"), `${video.src} must support inline playback`);
      assert.equal(player.get("preload"), "none", `${video.src} must not preload full media`);
      assert.ok(!player.has("autoplay"), `${video.src} must not autoplay`);
      assert.equal(player.get("poster"), video.poster, `${video.src} needs its intended poster`);
      assert.ok(player.get("aria-label")?.trim(), `${video.src} needs an accessible title`);
      await Promise.all([assertExportedAsset(video.src), assertExportedAsset(video.poster)]);
    }
  });
}

test("CGPdesign credit is visible and the standalone gripper is identified as an end effector", async () => {
  const [printed, gripper] = await Promise.all([
    exportedPage(`${collectionPath}3d-printed-robot-arm/`),
    exportedPage(`${collectionPath}geared-gripper-v2/`),
  ]);
  const printedProject = ROBOT_PROJECTS.find((project) => project.slug === "3d-printed-robot-arm");
  assert.ok(printed.text.includes(printedProject.credit), "The complete supplied-CAD credit must be visible outside hydration scripts");
  assert.match(printedProject.credit, /CGPdesign/);
  assert.match(gripper.text, /Project type End effector/);
  assert.equal(ROBOT_PROJECTS.find((project) => project.slug === "geared-gripper-v2").kind, "End effector");
});

test("The existing PU Foam folder and rugby-ball detail retain their content and seven images", async () => {
  const categoryPath = "/catalog/pu-foam-toys/";
  const route = `${categoryPath}pu-foam-rugby-ball-stress-toy/`;
  const [catalog, category, detail] = await Promise.all([
    exportedPage("/catalog/"),
    exportedPage(categoryPath),
    exportedPage(route),
  ]);
  assertLink(catalog, categoryPath, "Catalog");
  assertLink(category, route, "PU Foam Toys");
  assert.deepEqual(detail.canonical, [`${origin}${route}`]);
  assert.deepEqual(detail.headings, ["PU Foam Rugby Ball Stress Toy"]);
  assert.match(detail.text, /approximately 0\.5 seconds/);
  assert.match(detail.text, /polyurethane foam/);
  assert.match(detail.text, /15 × 9 × 9 cm/);

  const base = "/factory-material/pu-foam-toys/product/pu-foam-rugby-ball-stress-toy";
  const expectedImages = [
    `${base}/sketch.webp`,
    ...["01", "02", "03"].map((number) => `${base}/render/${number}.webp`),
    ...["01", "02", "03"].map((number) => `${base}/picture/${number}.webp`),
  ];
  for (const src of expectedImages) {
    assert.ok(detail.images.some((image) => image.get("src") === src), `Existing PU Foam image must remain rendered: ${src}`);
    await assertExportedAsset(src);
  }
});
