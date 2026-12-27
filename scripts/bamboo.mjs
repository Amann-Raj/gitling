// Draw the bamboo grove on the same 224 by 116 grid as the meadow.
import sharp from "sharp";
const w = 224,
  h = 116,
  pixels = Buffer.alloc(w * h * 3);
let seed = 371;
const rand = (n) => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) % n;
function rect(x, y, width, height, color) {
  for (let j = Math.max(y, 0); j < Math.min(y + height, h); j++)
    for (let i = Math.max(x, 0); i < Math.min(x + width, w); i++)
      pixels.writeUIntBE(color, 3 * (j * w + i), 3);
}
function oval(x, y, rx, ry, color) {
  for (let j = -ry; j <= ry; j++) {
    const r = Math.round(rx * Math.sqrt(1 - (j / ry) ** 2));
    rect(x - r, y + j, 2 * r + 1, 1, color);
  }
}
rect(0, 0, w, h, 0xc1edd9);
oval(111, 51, 73, 62, 0xe1f5c0);
oval(112, 51, 47, 52, 0xfff6cd);
for (let i = 0; i < 50; i++) {
  const x = rand(w),
    base = 60 + rand(24);
  rect(x, 0, 2 + rand(3), base, 0x95cfb2);
  for (let j = 0; j < 3; j++) rect(x - 1, rand(base), 5, 1, 0x79c1a4);
}
for (let i = 0; i < 95; i++) {
  const x = rand(w),
    y = 64 + rand(19);
  oval(
    x,
    y,
    8 + rand(12),
    5 + rand(9),
    [0x77bd89, 0xa1d780, 0xb6e180][rand(3)],
  );
}
rect(0, 79, w, 37, 0x88c969);
oval(112, 92, 88, 15, 0xabe070);
oval(110, 92, 62, 11, 0xcfe985);
for (let i = 0; i < 340; i++)
  rect(
    rand(w),
    80 + rand(36),
    1 + rand(5),
    1,
    [0xe1f49c, 0xa2d65e, 0x73b666][rand(3)],
  );
function leaves(x, y, d) {
  for (let k = 0; k < 6; k++) {
    const length = 10 + rand(11);
    for (let i = 0; i < length; i++) {
      const offset = Math.round(i * (k - 3) * 0.27 + (i * i) / 55);
      const r = Math.round(1.8 * Math.sin((Math.PI * i) / length));
      rect(
        x + d * (i + 2 * k),
        y + offset - r,
        2,
        1 + 2 * r,
        [0x206955, 0x489e59, 0x61b957, 0x22795a, 0x418c54, 0x82c84a][k],
      );
    }
  }
}
for (const [x, base, r] of [
  [50, 76, 3],
  [166, 77, 3],
  [29, 83, 5],
  [184, 81, 4],
  [60, 84, 4],
  [204, 86, 7],
  [9, 94, 7],
  [37, 94, 6],
  [194, 99, 6],
  [217, 105, 8],
]) {
  oval(x, base, 2 * r, 3, 0x4f9b53);
  for (let y = base; y > -24; y -= 25) {
    rect(x - r, y - 24, 2 * r, 25, 0x206657);
    rect(x - r + 1, y - 24, 2 * r - 3, 23, 0x479e50);
    rect(x - r + 2, y - 23, r - 1, 22, 0x95cf54);
    rect(x - r - 1, y - 2, 2 * r + 2, 2, 0x265b47);
    rect(x - r, y - 3, 2 * r, 1, 0xbfe264);
    if (rand(3) === 1 || y < 15) leaves(x, y - 2, x < 110 ? 1 : -1);
  }
}
for (let i = 0; i < 54; i++) {
  const x = rand(w),
    y = 93 + rand(23);
  if (Math.abs(x - 112) < 51 && y < 106) continue;
  oval(x, y, 7, 4, [0x3b9855, 0x5db257, 0x82c953][rand(3)]);
  if (i % 3 === 0) {
    rect(x - 2, y - 1, 5, 3, 0xffadad);
    rect(x - 1, y - 2, 3, 5, 0xffdfd4);
    rect(x, y, 1, 1, 0xff9754);
  }
}
for (let i = 0; i < 30; i++) rect(16 + rand(190), rand(79), 2, 2, 0xffffd1);
await sharp(pixels, { raw: { width: w, height: h, channels: 3 } })
  .png()
  .toFile("public/bamboo.png");
