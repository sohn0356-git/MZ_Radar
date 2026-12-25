import sharp from "sharp";
import { fileURLToPath } from "node:url";

const directory = new URL("../public/icons/", import.meta.url);
const master = fileURLToPath(new URL("radar-v3.svg", directory));
for (const size of [192, 512]) {
  await sharp(master).resize(size, size).png().toFile(fileURLToPath(new URL(`radar-v3-${size}.png`, directory)));
}
