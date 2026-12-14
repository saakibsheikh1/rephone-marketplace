import fs from "node:fs/promises";
import { products } from "../src/data/products.js";

const manifest = products.map(product => ({
  id: product.id,
  name: product.name,
  color: product.color,
  images: {
    front: "",
    back: "",
    side: "",
    camera: ""
  },
  source: "",
  license: "",
  approved: false
}));

await fs.writeFile(
  "scripts/image-manifest.json",
  JSON.stringify(manifest, null, 2)
);

console.log(`Created manifest for ${manifest.length} phones`);
console.log("Total image slots: 80");
