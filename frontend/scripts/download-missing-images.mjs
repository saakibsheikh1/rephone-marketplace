import fs from "node:fs/promises";
import sharp from "sharp";

const outputDir = "public/images";

const missing = [
  { id: 11, name: "Samsung Galaxy A55", queries: ["Galaxy A55", "Samsung A55"] },
  { id: 12, name: "OnePlus 12", queries: ["OnePlus 12 smartphone", "OnePlus12"] },
  { id: 13, name: "OnePlus 11", queries: ["OnePlus 11 smartphone", "OnePlus11"] },
  { id: 14, name: "OnePlus Nord 4", queries: ["OnePlus Nord 4", "Nord4 OnePlus"] },
  { id: 15, name: "Google Pixel 8 Pro", queries: ["Pixel 8 Pro", "Google Pixel 8 Pro"] },
  { id: 16, name: "Google Pixel 8", queries: ["Pixel 8 smartphone", "Google Pixel 8"] },
  { id: 17, name: "Google Pixel 7", queries: ["Pixel 7 smartphone", "Google Pixel 7"] }
];

const headers = {
  "User-Agent": "RePhoneDemo/1.0 (Educational smartphone catalogue)"
};

let credits = [];

try {
  credits = JSON.parse(
    await fs.readFile(`${outputDir}/image-credits.json`, "utf8")
  );
} catch {
  console.log("Existing credits file unavailable.");
}

let completed = 0;
const failed = [];

for (const product of missing) {
  console.log(`\nSearching: ${product.name}`);

  let saved = false;

  for (const query of product.queries) {
    if (saved) break;

    try {
      const params = new URLSearchParams({
        action: "query",
        generator: "search",
        gsrsearch: query,
        gsrnamespace: "6",
        gsrlimit: "25",
        prop: "imageinfo",
        iiprop: "url|mime|extmetadata",
        format: "json"
      });

      const response = await fetch(
        `https://commons.wikimedia.org/w/api.php?${params}`,
        {
          headers,
          signal: AbortSignal.timeout(30000)
        }
      );

      if (!response.ok) {
        console.log(`Search HTTP ${response.status}`);
        continue;
      }

      const data = await response.json();

      const pages = Object.values(data.query?.pages || {})
        .sort((a, b) => (a.index || 0) - (b.index || 0));

      for (const page of pages) {
        const info = page.imageinfo?.[0];

        if (!info) continue;

        const license =
          info.extmetadata?.LicenseShortName?.value || "";

        if (!/^(CC BY(?:-SA)? \d|CC0|Public domain)/i.test(license)) {
          continue;
        }

        if (!["image/jpeg", "image/png", "image/webp"].includes(info.mime)) {
          continue;
        }

        if (/logo|diagram|wallpaper|screenshot|teardown|comparison/i.test(page.title)) {
          continue;
        }

        const normalize = (value) =>
          value.toLowerCase().replace(/[^a-z0-9]/g, "");

        const model = product.name
          .replace("Samsung ", "")
          .replace("Google ", "");

        const title = normalize(page.title);

        if (!title.includes(normalize(model))) {
          continue;
        }

        if (product.id === 16 && /pixel8pro|pixel8a/.test(title)) {
          continue;
        }

        if (product.id === 17 && /pixel7pro|pixel7a/.test(title)) {
          continue;
        }

        if (product.id === 12 && /oneplus12r/.test(title)) {
          continue;
        }

        if (product.id === 14 && /nord4ce|nordce4/.test(title)) {
          continue;
        }

        try {
          const download = await fetch(info.url, {
            headers,
            signal: AbortSignal.timeout(30000)
          });

          if (!download.ok) continue;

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

          credits = credits.filter(
            (item) => item.file !== `phone-${product.id}.webp`
          );

          credits.push({
            product: product.name,
            file: `phone-${product.id}.webp`,
            title: page.title,
            source: info.descriptionurl,
            author: info.extmetadata?.Artist?.value || "",
            license,
            licenseUrl: info.extmetadata?.LicenseUrl?.value || "",
            modifications: "Resized, padded and converted to WebP"
          });

          console.log(`SUCCESS: phone-${product.id}.webp`);

          completed++;
          saved = true;
          break;

        } catch (error) {
          console.log(`Download error: ${error.message}`);
        }
      }
    } catch (error) {
      console.log(`Search error: ${error.message}`);
    }

    await new Promise((resolve) => setTimeout(resolve, 1500));
  }

  if (!saved) {
    failed.push(product.name);
    console.log(`FAILED: ${product.name}`);
  }

  await new Promise((resolve) => setTimeout(resolve, 1500));
}

await fs.writeFile(
  `${outputDir}/image-credits.json`,
  JSON.stringify(credits, null, 2)
);

console.log("\n================================");
console.log("REPHONE MISSING IMAGE REPORT");
console.log("================================");
console.log(`New images downloaded: ${completed}`);
console.log(`Still missing: ${failed.length}`);

failed.forEach((name) => console.log(`- ${name}`));
