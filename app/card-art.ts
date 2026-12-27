import { pets } from "./pet";

export const personalities = ["Friendly", "Sarcastic", "Savage"];
export const designs = [
  {
    scene: "meadow",
    ink: "#492817",
    ribbon: "#ffb268",
    tint: "#fff4db",
    accent: "#bb4b0d",
  },
  {
    scene: "meadow-night",
    ink: "#302554",
    ribbon: "#c1adff",
    tint: "#f1ecff",
    accent: "#7152c7",
  },
  {
    scene: "bamboo",
    ink: "#143f37",
    ribbon: "#8bdfae",
    tint: "#e7faea",
    accent: "#167355",
  },
];
async function image(src: string) {
  const img = new Image();
  img.src = src;
  await img.decode();
  return img;
}

export async function makeCard(
  id: number,
  name: string,
  voice: number,
  serial: string,
  pet: SVGSVGElement,
) {
  const { ink, scene, ribbon, tint } = designs[id];
  const sprite = pet.cloneNode(true) as SVGSVGElement;
  sprite.setAttribute("width", "324");
  sprite.setAttribute("height", "270");
  const [landscape, portrait, logo] = await Promise.all([
    image("/" + scene + ".png"),
    image(
      "data:image/svg+xml;charset=utf-8," +
        encodeURIComponent(new XMLSerializer().serializeToString(sprite)),
    ),
    image("/icon.svg"),
    document.fonts.ready,
  ]);
  const canvas = document.createElement("canvas");
  canvas.width = 1080;
  canvas.height = 1350;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw Error("Canvas unavailable");
  ctx.scale(3, 3);
  ctx.imageSmoothingEnabled = false;
  const fonts = getComputedStyle(document.documentElement);
  const sans = fonts.getPropertyValue("--font-geist-sans") || "sans-serif";
  const mono = fonts.getPropertyValue("--font-geist-mono") || "monospace";
  const rect = (
    x: number,
    y: number,
    w: number,
    h: number,
    c: string,
    r = 0,
  ) => {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    ctx.fill();
  };
  function text(
    value: string,
    x: number,
    y: number,
    size: number,
    weight: number,
    align: CanvasTextAlign = "center",
    font = sans,
    limit = 305,
  ) {
    ctx.fillStyle = ink;
    ctx.textAlign = align;
    ctx.textBaseline = "middle";
    do {
      ctx.font = weight + " " + size-- + "px " + font;
    } while (ctx.measureText(value).width > limit && size > 12);
    ctx.fillText(value, x, y, limit);
  }
  function pixels(
    rows: string[],
    x: number,
    y: number,
    scale: number,
    color: string,
  ) {
    rows.forEach((row, j) =>
      [...row].forEach((p, i) => {
        if (p === "1") ctx.fillStyle = color;
        else if (p === "2") ctx.fillStyle = "#fff9d8";
        else return;
        ctx.fillRect(x + i * scale, y + j * scale, scale, scale);
      }),
    );
  }
  const heart = [
    "01100110",
    "12111111",
    "11111111",
    "01111110",
    "00111100",
    "00011000",
  ];
  const star = [
    "0001000",
    "0011100",
    "0011100",
    "1112111",
    "0011100",
    "0011100",
    "0001000",
  ];
  const apple = [
    "00001100",
    "00010000",
    "01111110",
    "12111111",
    "11111111",
    "11111111",
    "01101110",
  ];
  // A dark keyline keeps the print legible on both light and dark timelines.
  rect(0, 0, 360, 450, ink, 22);
  rect(3, 3, 354, 444, ribbon, 19);
  rect(8, 8, 344, 434, ink, 15);
  rect(10, 10, 340, 430, "#fffdf6", 13);
  ctx.drawImage(logo, 23, 23, 28, 22);
  text("Gitling", 57, 35, 21, 800, "left");
  text("#" + serial, 336, 35, 14, 650, "right", mono);
  rect(18, 56, 324, 170, ink, 10);
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(20, 58, 320, 166, 8);
  ctx.clip();
  ctx.drawImage(landscape, 20, 58, 320, 166);
  rect(132, 185, 96, 8, "#1d172842", 4);
  ctx.drawImage(portrait, id === 2 ? 138 : 126, 101, 108, 90);
  pixels(heart, id === 2 ? 212 : 203, 83, 3, "#ff534e");
  pixels(star, 99, 128, 2, "#ffffff");
  pixels(star, 244, 114, 2, "#fff5af");
  ctx.restore();
  text(name, 180, 254, 37, 800);
  text(pets[id].trait + " " + pets[id].species, 180, 283, 16, 550);
  rect(33, 303, 294, 4, tint);
  for (let x = 33; x < 326; x += 10) rect(x, 304, 6, 2, ink + "55");
  pixels(heart, 34, 324, 2, "#fa5a5e");
  text("Personality", 60, 330, 16, 500, "left");
  text(personalities[voice], 326, 330, 17, 700, "right");
  pixels(apple, 34, 354, 2, "#58aa5c");
  text("Favorite food", 60, 362, 16, 500, "left");
  text(pets[id].food, 326, 362, 17, 700, "right");
  rect(10, 387, 340, 40, ink);
  rect(10, 389, 340, 51, ribbon, 12);
  rect(10, 389, 340, 18, ribbon);
  pixels(star, 54, 404, 3, ink);
  pixels(star, 285, 404, 3, ink);
  text("FOUNDING ADOPTER", 180, 415, 18, 750, "center", mono);
  return new Promise<File>((resolve, reject) =>
    canvas.toBlob((blob) => {
      if (!blob) return reject(Error("Could not export card"));
      resolve(
        new File([blob], "Gitling-" + pets[id].name + "-" + serial + ".png", {
          type: "image/png",
        }),
      );
    }, "image/png"),
  );
}
