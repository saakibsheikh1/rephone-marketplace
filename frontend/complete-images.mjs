import sharp from "sharp";
import fs from "node:fs/promises";
import path from "node:path";

const ids = [2, 5, 10, 12, 13, 14, 17];
const source = "public/raw-images";
const destination = "public/images";

await fs.mkdir(destination, { recursive: true });

const files = await fs.readdir(source);

for (const id of ids) {
  const file = files.find(name =>
    new RegExp(`^phone-${id}\\.(jpg|jpeg|jfif|png|webp)$`, "i").test(name)
  );

  if (!file) {
    console.log(`MISSING: Phone ${id}`);
    process.exitCode = 1;
    continue;
  }

  try {
    await sharp(path.join(source, file))
      .rotate()
      .resize(600, 600, {
        fit: "contain",
        background: "#ffffff"
      })
      .flatten({ background: "#ffffff" })
      .webp({ quality: 90 })
      .toFile(path.join(destination, `phone-${id}.webp`));

    console.log(`SUCCESS: phone-${id}.webp`);
  } catch (error) {
    console.log(`FAILED: Phone ${id}: ${error.message}`);
    process.exitCode = 1;
  }
}
