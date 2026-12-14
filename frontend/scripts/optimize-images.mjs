import sharp from "sharp";
import fs from "node:fs/promises";
import path from "node:path";

const inputDir = "public/raw-images";
const outputDir = "public/images";

await fs.mkdir(outputDir, { recursive: true });

const files = await fs.readdir(inputDir);

let completed = 0;

for (const file of files) {
  if (!/\.(jpg|jpeg|png|webp|avif)$/i.test(file)) {
    continue;
  }

  const name = path.parse(file).name;

  if (!/^phone-([1-9]|1[0-9]|20)$/.test(name)) {
    console.log(`Skipped: ${file}`);
    continue;
  }

  try {
    await sharp(path.join(inputDir, file))
      .rotate()
      .resize(600, 600, {
        fit: "contain",
        background: "#f1f5f9"
      })
      .flatten({ background: "#f1f5f9" })
      .webp({ quality: 85 })
      .toFile(path.join(outputDir, `${name}.webp`));

    completed++;
    console.log(`Optimized: ${name}.webp`);
  } catch (error) {
    console.error(`Failed: ${file}`, error.message);
  }
}

console.log(`Total images optimized: ${completed}`);
