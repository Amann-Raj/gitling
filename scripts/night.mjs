import sharp from "sharp";
async function draw(W, H, file, day = false) {
  const morning = {
    504477: "b0d9ce",
    "36305e": "87c1af",
    232348: "6da58e",
    "181a38": "538574",
    393350: "d1e979",
    222039: "b0d65e",
    "13132c": "87bd5a",
    423556: "dfe87c",
    151630: "6da858",
    685177: "d4ef7a",
    "16142b": "61954e",
    111128: "396f5d",
    "13132d": "39785c",
    "79403f": "b96943",
    "522c3b": "874c38",
    ffce75: "fffece",
  };
  const mobile = W < 250,
    data = Buffer.alloc(W * H * 4);
  let seed = 243;
  const rand = () => (seed = Math.imul(16807, seed) >>> 0) / 4294967296;
  const int = (n) => Math.floor(rand() * n);
  function box(x, y, w, h, color) {
    if (day) color = morning[color] ?? color;
    const c = parseInt(color + "ff", 16);
    x = Math.floor(x);
    y = Math.floor(y);
    for (let j = Math.max(0, y); j < Math.min(y + h, H); j++)
      for (let i = Math.max(0, x); i < Math.min(x + w, W); i++)
        data.writeUInt32BE(c, (j * W + i) * 4);
  }
  function oval(x, y, r, h, color) {
    for (let i = -h; i <= h; i++) {
      const n = Math.round(r * Math.sqrt(1 - (i / (h + 0.2)) ** 2));
      box(x - n, y + i, 2 * n + 1, 1, color);
    }
  }
  const palette = day
    ? ["b5e2ff", "caecff", "e3f5ff", "fff6de", "ffebbf", "ffd79c"]
    : ["191933", "222246", "31305a", "524579", "aa6386", "ff9e71"];
  for (let y = 0; y < H; y++) {
    let t = Math.max(
      0,
      Math.min(
        4.99,
        (5 * (y - H + (mobile ? 114 : 137))) / (mobile ? 93 : 115),
      ),
    );
    const a = Math.floor(t);
    let c = "";
    for (let i = 0; i < 6; i += 2) {
      let val = (j) => parseInt(palette[j].slice(i, i + 2), 16);
      c += Math.round(val(a) + (val(a + 1) - val(a)) * (t - a))
        .toString(16)
        .padStart(2, "0");
    }
    box(0, y, W, 1, c);
  }
  if (day) {
    const x = mobile ? 20 : 47,
      y = mobile ? 20 : 27;
    oval(x, y, 10, 10, "fff1b0");
    oval(x, y, 8, 8, "ffc856");
    for (const [a, b] of [
      [-1, y + 11],
      [W - 11, y + 9],
      [W - 38, H - 84],
      [19, H - 70],
    ]) {
      oval(a, b, 16, 3, "fffdf8");
      oval(a - 4, b - 3, 7, 5, "fffdf8");
      oval(a + 4, b - 2, 5, 4, "fffdf8");
      box(a - 19, b + 2, 38, 2, "fffdf8");
    }
  } else
    for (let n = 0; n < (mobile ? 165 : 235); n++) {
      const x = int(W),
        y = int(H - 46);
      if (Math.abs(x - W / 2) < (mobile ? 75 : 105) && y > 14 && y < H - 64)
        continue;
      box(x, y, 1, 1, ["ffe5b6", "b4b1d9", "827eaf", "e2d4ed"][int(4)]);
      if (n % 12 === 0) {
        box(x - 1, y, 3, 1, "ffde9a");
        box(x, y - 2, 1, 5, "ffe7ba");
      }
    }
  function pine(x, y, h, c) {
    box(x - 1, y - h, 2, h, c);
    for (let j = 0; j < 4; j++) {
      const top = y - h + Math.floor(j * h * 0.16);
      for (let k = 0; k < h * 0.34; k++) {
        const r = Math.floor(k * (0.37 + 0.08 * j));
        box(x - r, top + k, 2 * r + 1, 1, c);
      }
    }
  }
  for (let layer = 0; layer < 3; layer++) {
    let noise = 0;
    const c = ["504477", "36305e", "232348"][layer];
    for (let x = 0; x < W; x++) {
      noise = 0.87 * noise + rand() * 2 - 1;
      const y =
        H -
        45 +
        layer * 10 +
        5 * Math.sin(x * 0.073 + layer * 2) +
        3 * Math.sin(x * 0.16) +
        noise -
        (11 * Math.abs(x - W / 2)) / (W / 2);
      box(x, y, 1, H, c);
      if (layer && int(4) === 0) pine(x, y + 4, 7 + int(12), c);
    }
  }
  for (let j = 0; j < 14; j++) {
    const x = j % 2 ? int(W * 0.22) : W - int(W * 0.22);
    pine(x, H - 10, 30 + int(26), "181a38");
  }
  for (let x = 0; x < W; x++) {
    const y = H - 23 + 4 * Math.sin(x * 0.052) + int(2);
    box(x, y, 1, 30, "393350");
    box(x, y + 3, 1, 30, "222039");
    box(x, H - 11 + Math.sin(x * 0.08) * 2, 1, 16, "13132c");
  }
  for (let i = 0; i < W * 0.6; i++)
    box(
      int(W),
      H - 22 + int(22),
      int(4) + 1,
      1,
      ["423556", "151630", "685177"][int(3)],
    );
  const X = mobile ? 36 : 56,
    Y = H - 23;
  function b(x, y, w, h, c) {
    box(X + x, Y + y, w, h, c);
  }
  oval(X, Y, 26, 3, "16142b");
  b(-17, -18, 36, 19, "17162e");
  b(-15, -17, 32, 16, "79403f");
  for (let j = 0; j < 7; j++) b(-15, -14 + j * 2, 32, 1, "522c3b");
  b(8, -31, 5, 12, "302036");
  b(7, -32, 7, 2, "a05346");
  for (let i = 0; i < 17; i++) {
    b(-5 - i, -33 + i, 12 + 2 * i, 4, "1b172f");
    b(-5 - i, -33 + i, 12 + 2 * i, 2, "dd6743");
    b(-3 - i, -31 + i, 9 + 2 * i, 2, "9a3c3b");
    b(-5 - i, -31 + i, 2, 2, "ffc36f");
    if (i > 1) b(-5 - i, -30 + i, 2 * i - 2, 2, "6b3540");
  }
  b(-9, -22, 5, 5, "321d37");
  b(-8, -21, 3, 3, "ffcc69");
  b(-10, -11, 7, 12, "291934");
  b(-9, -10, 5, 10, "d67342");
  b(-8, -9, 3, 5, "ffe884");
  for (let i of [1, 10]) {
    b(i, -11, 7, 9, "372035");
    b(i + 1, -10, 5, 6, "ffb244");
    b(i + 1, -9, 5, 4, "ffe891");
    b(i + 3, -10, 1, 6, "a24e38");
    b(i + 1, -8, 5, 1, "a24e38");
  }
  for (let j = 0; j < 9; j++)
    b(
      -10 + j * 1.6,
      j * 2 + 1,
      8 + int(6),
      1,
      ["d98756", "935153", "61354c"][Math.floor(j / 3)],
    );
  pine(3, H - 9, 65, "111128");
  pine(W - 3, H - 9, 57, "13132d");
  for (let j = 0; j < 22; j++) box(int(W), H - 23 + int(15), 1, 1, "ffce75");
  await sharp(data, { raw: { width: W, height: H, channels: 4 } })
    .png()
    .toFile("public/" + file + ".png");
}
await draw(380, 154, "night");
await draw(180, 218, "night-small");

await draw(380, 154, "day", true);
await draw(180, 218, "day-small", true);
