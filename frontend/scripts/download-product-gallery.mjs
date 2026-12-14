import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import sharp from "sharp";

const manifest = JSON.parse(
  (await fs.readFile(
    "scripts/image-manifest.json",
    "utf8"
  )).replace(/^\uFEFF/, "")
);

const outputDir = "public/images/products";
const views = ["front", "back", "side", "camera"];
const hashes = new Map();
const report = [];
const credits = [];

let downloaded = 0;
let failed = 0;
let pending = 0;

for (const phone of manifest) {
  console.log(`\nProcessing ${phone.name}`);

  const folder = path.join(
    outputDir,
    `phone-${phone.id}`
  );

  await fs.mkdir(folder, { recursive: true });

  for (const view of views) {
    const url = phone.images[view];

    if (!url || !phone.approved || !phone.license || !phone.source) {
      console.log(`PENDING: ${phone.name} - ${view}`);
      pending++;
      continue;
    }

    try {
      if (new URL(url).protocol !== "https:") {
        throw new Error("HTTPS URL required");
      }

      const response = await fetch(url, {
        signal: AbortSignal.timeout(30000),
        headers: {
          "User-Agent": "RePhoneDemo/1.0"
        }
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const contentType =
        response.headers.get("content-type") || "";

      if (!contentType.startsWith("image/")) {
        throw new Error("URL did not return an image");
      }

      const buffer = Buffer.from(
        await response.arrayBuffer()
      );

      const metadata = await sharp(buffer).metadata();

      if (metadata.width < 300 || metadata.height < 300) {
        throw new Error("Image resolution too low");
      }

      const optimized = await sharp(buffer)
        .rotate()
        .resize(800, 800, {
          fit: "contain",
          background: "#f1f5f9"
        })
        .flatten({ background: "#f1f5f9" })
        .webp({ quality: 85 })
        .toBuffer();

      const hash = crypto
        .createHash("sha256")
        .update(optimized)
        .digest("hex");

      if (hashes.has(hash)) {
        throw new Error(
          `Duplicate of ${hashes.get(hash)}`
        );
      }

      const filename = path.join(folder, `${view}.webp`);

      await fs.writeFile(filename, optimized);

      hashes.set(hash, `${phone.name} - ${view}`);

      credits.push({
        product: phone.name,
        view,
        image: `phone-${phone.id}/${view}.webp`,
        url,
        source: phone.source,
        license: phone.license,
        modifications: "Resized and converted to WebP"
      });

      downloaded++;

      console.log(`SUCCESS: ${filename}`);

    } catch (error) {
      failed++;

      report.push({
        product: phone.name,
        view,
        error: error.message
      });

      console.log(`FAILED: ${view} - ${error.message}`);
    }

    await new Promise(resolve => setTimeout(resolve, 1500));
  }
}

await fs.writeFile(
  `${outputDir}/image-credits.json`,
  JSON.stringify(credits, null, 2)
);

await fs.writeFile(
  "scripts/image-download-report.json",
  JSON.stringify(report, null, 2)
);

console.log("\n================================");
console.log("REPHONE PRODUCT IMAGE REPORT");
console.log("================================");
console.log(`Expected: ${manifest.length * views.length}`);
console.log(`Downloaded: ${downloaded}`);
console.log(`Failed: ${failed}`);
console.log(`Pending approval or URL: ${pending}`);
