import fs from "node:fs/promises";
import sharp from "sharp";
import { products } from "../src/data/products.js";

const outputDir = "public/images";

await fs.mkdir(outputDir, { recursive: true });

const credits = [];
const failed = [];

const headers = {
  "User-Agent": "RePhoneDemo/1.0 (Educational smartphone catalogue)"
};

for (const product of products) {
  console.log(`\nSearching: ${product.name}`);

  try {
    const search = product.name
      .replace("Apple ", "")
      .replace("Google ", "")
      .replace("Samsung ", "");

    const params = new URLSearchParams({
      action: "query",
      generator: "search",
      gsrsearch: `intitle:"${search}"`,
      gsrnamespace: "6",
      gsrlimit: "10",
      prop: "imageinfo",
      iiprop: "url|mime|extmetadata",
      iiurlwidth: "800",
      format: "json"
    });

    const response = await fetch(
      `https://commons.wikimedia.org/w/api.php?${params}`,
      { headers, signal: AbortSignal.timeout(30000) }
    );

    if (!response.ok) {
      throw new Error(`Search HTTP ${response.status}`);
    }

    const data = await response.json();

    const pages = Object.values(data.query?.pages || {})
      .sort((a, b) => (a.index || 0) - (b.index || 0));

    const candidates = pages.filter((page) => {
      const info = page.imageinfo?.[0];
      const license =
        info?.extmetadata?.LicenseShortName?.value || "";

      return (
        info &&
        ["image/jpeg", "image/png", "image/webp"].includes(info.mime) &&
        /^(CC BY(?:-SA)? \d|CC0|Public domain)/i.test(license) &&
        !/logo|diagram|screenshot|wallpaper|teardown/i.test(page.title)
      );
    });

    if (!candidates.length) {
      throw new Error("No suitable licensed image found");
    }

    let saved = false;

    for (const page of candidates) {
      const image = page.imageinfo[0];

      try {
        const download = await fetch(
          image.thumburl || image.url,
          { headers, signal: AbortSignal.timeout(30000) }
        );

        if (!download.ok) {
          continue;
        }

        const buffer = Buffer.from(
          await download.arrayBuffer()
        );

        await sharp(buffer)
          .rotate()
          .resize(600, 600, {
            fit: "contain",
            background: "#f1f5f9"
          })
          .flatten({ background: "#f1f5f9" })
          .webp({ quality: 85 })
          .toFile(`${outputDir}/phone-${product.id}.webp`);

        credits.push({
          product: product.name,
          file: `phone-${product.id}.webp`,
          title: page.title,
          source: image.descriptionurl,
          author: image.extmetadata?.Artist?.value || "",
          license: image.extmetadata?.LicenseShortName?.value || "",
          licenseUrl: image.extmetadata?.LicenseUrl?.value || "",
          modifications: "Resized, padded and converted to WebP"
        });

        console.log(`SUCCESS: phone-${product.id}.webp`);
        saved = true;
        break;

      } catch {
        continue;
      }
    }

    if (!saved) {
      throw new Error("Image download failed");
    }

  } catch (error) {
    console.log(`FAILED: ${product.name} - ${error.message}`);
    failed.push(product.name);
  }

  await new Promise((resolve) => setTimeout(resolve, 1500));
}

await fs.writeFile(
  "public/images/image-credits.json",
  JSON.stringify(credits, null, 2)
);

console.log("\n================================");
console.log("REPHONE IMAGE DOWNLOAD REPORT");
console.log("================================");
console.log(`Total products: ${products.length}`);
console.log(`Downloaded: ${credits.length}`);
console.log(`Failed: ${failed.length}`);

if (failed.length) {
  console.log("\nMissing images:");
  failed.forEach((name) => console.log(`- ${name}`));
}
