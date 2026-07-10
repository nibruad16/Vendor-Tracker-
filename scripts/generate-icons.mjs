import { PNG } from "pngjs";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const sizes = [192, 512];
const background = { r: 15, g: 23, b: 42, a: 255 };
const accent = { r: 37, g: 99, b: 235, a: 255 };

function drawIcon(size) {
  const png = new PNG({ width: size, height: size });
  const center = size / 2;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = (size * y + x) << 2;
      const dx = x - center;
      const dy = y - center;
      const inCircle = dx * dx + dy * dy <= (size * 0.42) ** 2;
      const color = inCircle ? accent : background;

      png.data[idx] = color.r;
      png.data[idx + 1] = color.g;
      png.data[idx + 2] = color.b;
      png.data[idx + 3] = color.a;
    }
  }

  return png;
}

async function main() {
  const iconsDir = path.join(process.cwd(), "public", "icons");
  await mkdir(iconsDir, { recursive: true });

  for (const size of sizes) {
    const png = drawIcon(size);
    const buffer = PNG.sync.write(png);
    await writeFile(path.join(iconsDir, `icon-${size}.png`), buffer);
  }

  console.log("PWA icons generated in public/icons/");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
