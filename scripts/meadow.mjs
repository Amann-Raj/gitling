import sharp from "sharp";
async function meadow(night) {
  const dusk = {
    a1d5d9: "565994",
    cce8db: "7777ac",
    "78bfc0": "3a4984",
    "8fc67e": "2f507c",
    a9d683: "48689b",
    "539b76": "18385e",
    "65ac6d": "214975",
    "79c26b": "256483",
    a1d85f: "398696",
    cfe974: "73b4aa",
    508663: "162345",
    "65a568": "1b3660",
    "8bc669": "214973",
    b4d965: "266478",
    dbeb7d: "458da2",
    c5e477: "397d84",
    e9f58f: "5c9c9b",
    acd95e: "326679",
    "84c65c": "284c68",
    e6ed84: "55999a",
    "8bc556": "295574",
    "91c558": "244d65",
    c7ec76: "438791",
    "79b450": "305371",
    "8dbc56": "224268",
    ae734a: "553a57",
    ffd08a: "ac8097",
    "94603f": "432d47",
    d89558: "785370",
    f9b970: "aa7a8c",
    ffe19b: "eeb7a1",
    "75513c": "32284c",
    ab7048: "624364",
    825236: "392e58",
    "77503b": "322544",
    fffcef: "dfd1ff",
    ff937e: "eb8eab",
    "58954e": "184456",
    "78ae4c": "215968",
    ff6541: "cd5466",
    ca462f: "803760",
    fff3cb: "ecbaae",
  };
  const W = 224,
    H = 116,
    data = Buffer.alloc(W * H * 4);
  let seed = 831;
  function rand() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  const int = (n) => Math.floor(rand() * n);
  function box(x, y, w, h, c) {
    if (night) c = dusk[c] ?? c;
    x = Math.round(x);
    y = Math.round(y);
    for (let j = Math.max(0, y); j < Math.min(y + h, H); j++)
      for (let i = Math.max(0, x); i < Math.min(x + w, W); i++)
        data.writeUInt32BE(parseInt(c + "ff", 16), (j * W + i) * 4);
  }
  function oval(x, y, w, h, c) {
    for (let i = -h; i <= h; i++) {
      const dx = Math.round(w * Math.sqrt(1 - (i / (h + 0.25)) ** 2));
      box(x - dx, y + i, dx * 2 + 1, 1, c);
    }
  }
  function foliage(x, y, r, p) {
    let blobs = [];
    for (let i = 0; i < 95; i++) {
      let t = rand() * 6.28,
        d = Math.sqrt(rand()),
        a = Math.cos(t) * d,
        b = Math.sin(t) * d;
      blobs.push([
        x + r * a,
        y + r * b * 0.8,
        Math.max(2, Math.round(r * (0.09 + rand() * 0.16))),
        Math.max(
          0,
          Math.min(3, Math.floor(1.65 - b * 1.7 - a * 0.65 + rand() * 0.78)),
        ),
      ]);
    }
    oval(x, y, r, Math.round(r * 0.8), p[0]);
    for (const [a, b, s, i] of blobs.sort((a, b) => a[3] - b[3])) {
      oval(a, b, s, Math.ceil(0.8 * s), p[i]);
      for (let j = 0; j < 6; j++)
        box(
          a + int(2 * s) - s,
          b - int(s),
          1 + int(3),
          1 + int(2),
          p[Math.min(i + int(2), 4)],
        );
    }
  }
  const greens = ["508663", "65a568", "8bc669", "b4d965", "dbeb7d"];
  function fence(x, y, count) {
    for (let d of [0, 5]) {
      box(x, y + d, count * 13, 3, "ae734a");
      box(x, y + d, count * 13, 1, "ffd08a");
    }
    for (let j = x; j <= x + 13 * count; j += 13) {
      box(j - 2, y - 2, 5, 13, "94603f");
      box(j - 1, y - 3, 3, 13, "d89558");
      box(j - 2, y - 2, 1, 11, "f9b970");
      box(j - 1, y - 3, 3, 1, "ffe19b");
    }
  }
  function tree(x, y, r) {
    const h = Math.floor(r * 1.45);
    oval(x, y, r, 3, "8dbc56");
    box(x - r * 0.18, y - h, Math.round(r * 0.36), h, "75513c");
    box(x - r * 0.1, y - h, Math.round(0.18 * r), h - 1, "ab7048");
    for (let i = 0; i < r * 0.6; i++) {
      box(x - i, y - r * 0.4 - i, Math.round(r * 0.16), 3, "825236");
      box(x + i, y - r * 0.59 - i, Math.round(r * 0.16), 3, "77503b");
    }
    for (const [a, b, s] of [
      [0.55, 0, 0.66],
      [-0.6, -0.06, 0.66],
      [0, -0.49, 0.88],
    ])
      foliage(x + a * r, y - h + b * r, Math.round(s * r), greens);
  }
  function flower(x, y, c) {
    box(x, y, 1, 4, "58954e");
    box(x - 1, y + 2, 3, 1, "78ae4c");
    box(x - 1, y - 2, 3, 3, c);
    box(x - 2, y - 1, 5, 1, c);
    box(x, y - 3, 1, 5, c);
    box(x, y - 1, 1, 1, "f4ae26");
  }

  // A sunny clearing, drawn at the native pixel resolution.
  if (night) {
    for (let y = 0; y < H; y++) {
      const t = Math.min(1, y / 66);
      box(
        0,
        y,
        W,
        1,
        [23 + 117 * t * t, 28 + 67 * t, 77 + 97 * t]
          .map((v) => Math.round(v).toString(16).padStart(2, "0"))
          .join(""),
      );
    }
    for (let i = 0; i < 107; i++) {
      const x = int(W),
        y = int(52);
      if (Math.hypot(x - 28, y - 21) < 15) continue;
      box(x, y, 1, 1, ["ffe8b2", "898fca", "a4b7ee", "ffffff"][int(4)]);
      if (i % 11 === 0) {
        box(x - 1, y, 3, 1, "f4caa7");
        box(x, y - 2, 1, 5, "fff0c7");
      }
    }
    for (let y = 7; y <= 35; y++)
      for (let x = 14; x <= 42; x++) {
        let d = Math.hypot(x - 28, y - 21);
        if (d <= 11 && Math.hypot(x - 32, y - 17) > 10)
          box(x, y, 1, 1, d > 10 ? "f9bd6a" : "fff3bf");
      }
    for (const [x, y] of [
      [178, 26],
      [64, 42],
      [144, 38],
    ]) {
      box(x, y, 19, 1, "7c71ae");
      box(x + 5, y - 1, 8, 1, "7770ab");
      box(x + 12, y + 3, 16, 1, "8073ae");
    }
    seed = 831;
  } else {
    for (let y = 0; y < 88; y++) {
      const t = y / 88;
      const c = [136 + 106 * t, 209 + 41 * t, 248 - 9 * t]
        .map((v) => Math.floor(v).toString(16))
        .join("");
      box(0, y, W, 1, c);
    }
    function cloud(x, y, scale) {
      for (const [dy, c] of [
        [2, "c7eafb"],
        [0, "fffdf2"],
      ]) {
        for (const [a, r] of [
          [-22, 4],
          [-15, 9],
          [-3, 14],
          [8, 11],
          [18, 6],
          [26, 3],
        ]) {
          const w = Math.round(scale * r);
          for (let j = 0; j <= w; j++) {
            const k = Math.round(w * Math.sqrt(1 - (j / (w + 0.1)) ** 2));
            box(x + a * scale - k, y + dy - j, k * 2 + 1, 1, c);
          }
        }
        box(x - 33 * scale, y + dy, 67 * scale, 2, c);
      }
      box(x + 8 * scale, y + 5, Math.round(19 * scale), 1, "edfcfc");
    }
    oval(30, 20, 14, 14, "b4e4f6");
    oval(30, 20, 11, 11, "fff6b0");
    oval(30, 20, 9, 9, "ffda64");
    cloud(10, 30, 1.15);
    cloud(54, 39, 0.48);
    cloud(206, 21, 1.12);
    cloud(168, 36, 0.59);
    for (const [x, y] of [
      [46, 17],
      [53, 13],
      [180, 48],
      [188, 44],
    ]) {
      box(x, y, 1, 1, "5e889d");
      box(x - 2, y - 1, 2, 1, "5e889d");
      box(x + 1, y - 1, 2, 1, "5e889d");
    }
  }
  for (let x = 0; x < W; x++) {
    let d = Math.abs(x - W / 2);
    let y =
      63 -
      Math.round(d * 0.14 + 5 * Math.sin(x * 0.1) + 7 * Math.cos(0.19 * x));
    box(x, y, 1, 56, "a1d5d9");
    box(x, y, 1, 2, "cce8db");
  }
  for (let x = 0; x < W; x++) {
    let y = 63 + 6 * Math.sin(0.074 * x) + 4 * Math.cos(0.137 * x);
    box(x, y, 1, 60, "78bfc0");
    if (int(3) === 1) box(x, y - 2 - int(5), 1, 12, "78bfc0");
  }
  for (let x = 0; x < W; x++) {
    const y = 72 + Math.cos(0.066 * x) * 5;
    box(x, y, 1, 48, "8fc67e");
    box(x, y, 1, 3, "a9d683");
  }
  for (let x = 0; x < 230; x += 7 + int(10)) {
    if (Math.abs(x - 112) > 37)
      foliage(x, 75 - int(7), 7 + int(8), [
        "539b76",
        "65ac6d",
        "79c26b",
        "a1d85f",
        "cfe974",
      ]);
  }
  for (let x = 0; x < W; x++) {
    const y = 79 - Math.abs(x - 112) * 0.039 + Math.sin(x * 0.077);
    box(x, y, 1, 49, "c5e477");
    box(x, y, 1, 3, "e9f58f");
    box(x, 93 + Math.cos(0.06 * x) * 3, 1, 28, "acd95e");
    box(x, 107 + Math.sin(0.09 * x) * 4, 1, 16, "84c65c");
  }
  for (let i = 0; i < 295; i++) {
    const x = int(W),
      y = 80 + int(37);
    box(x, y, int(4) + 1, 1, ["e6ed84", "8bc556", "91c558", "c7ec76"][int(4)]);
    if (int(6) === 0) {
      box(x, y - 2, 1, 2, "79b450");
      box(x + 2, y - 1, 1, 1, "79b450");
    }
  }
  fence(18, 75, 3);
  fence(169, 74, 3);
  tree(2, 85, 20);
  tree(220, 83, 22);
  for (const [x, y, r] of [
    [0, 89, 13],
    [21, 88, 10],
    [204, 89, 11],
    [221, 87, 16],
    [42, 83, 5],
    [179, 82, 5],
    [-1, 115, 17],
    [225, 117, 21],
    [24, 115, 6],
  ])
    foliage(x, y, r, greens);
  for (let i = 0; i < 31; i++) {
    const x = int(W);
    if (Math.abs(x - 112) > 55)
      flower(x, 80 + int(35), ["fffcef", "fffcef", "ff937e", "ffdf4f"][int(4)]);
  }
  for (const [x, y] of [
    [57, 98],
    [46, 103],
    [183, 93],
    [24, 100],
    [195, 98],
  ]) {
    box(x - 1, y, 4, 5, "c28450");
    box(x, y, 2, 4, "fff3cb");
    box(x - 4, y - 2, 10, 3, "ca462f");
    box(x - 3, y - 4, 8, 4, "ff6541");
    box(x - 1, y - 5, 4, 2, "ff6541");
    box(x - 2, y - 3, 2, 2, "fffadf");
    box(x + 2, y - 2, 2, 1, "fffadf");
  }
  for (const x of [33, 41, 67, 82, 128, 151, 164, 181])
    flower(x, 105 + int(9), int(2) ? "fff9df" : "ffbd55");
  await sharp(data, { raw: { width: W, height: H, channels: 4 } })
    .png()
    .toFile(night ? "public/meadow-night.png" : "public/meadow.png");
}
await meadow(false);
await meadow(true);
