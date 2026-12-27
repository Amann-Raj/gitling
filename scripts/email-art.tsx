import { renderToStaticMarkup } from "react-dom/server";
import sharp from "sharp";
import { writeFile } from "node:fs/promises";
import { Pet, pets } from "../app/pet";

// Inline a small scene so the welcome works without a public asset host.
const portraits: Record<string, string> = {};
for (const [id, pet] of pets.entries()) {
  const svg = renderToStaticMarkup(<Pet id={id} act={6} />).replace(
    "<svg ",
    '<svg xmlns="http://www.w3.org/2000/svg" width="180" height="150" ',
  );
  const scene = ["meadow", "meadow-night", "bamboo"][id];
  const png = await sharp("public/" + scene + ".png")
    .resize(896, 464, { kernel: "nearest" })
    .composite([
      { input: Buffer.from(svg), left: id === 2 ? 378 : 358, top: 220 },
    ])
    .png({ palette: true, colours: 256 })
    .toBuffer();
  portraits[pet.name] = png.toString("base64");
}
await writeFile(
  "server/portraits.json",
  JSON.stringify(portraits, null, 2) + "\n",
);
