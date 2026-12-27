import { Pet } from "./pet";

const icons = [
  [
    "#9c3327",
    "#ff6351",
    "#dd4133",
    [
      "............",
      "..###..###..",
      ".#+++##+++#.",
      "#+ww+++++++#",
      "#+w++++++++#",
      "#+++++++++-#",
      ".#+++++++-#.",
      "..#+++++-#..",
      "...#+++-#...",
      "....#+-#....",
      ".....##.....",
      "............",
    ],
  ],
  [
    "#295682",
    "#65b8ff",
    "#3691dc",
    [
      "....####....",
      "....#++#....",
      "....#++#....",
      ".####++####.",
      ".#++++++++#.",
      "..#+++++-#..",
      "...#+++-#...",
      "....#--#....",
      "##...##...##",
      "############",
      "#++++++++++#",
      "############",
    ],
  ],
  [
    "#965014",
    "#ffce3d",
    "#f3981d",
    [
      "....####....",
      "..##++++##..",
      ".#+ww++++-#.",
      ".#w++##++-#.",
      "#+w++##+++-#",
      "#++++##+++-#",
      "#++++##+++-#",
      "#++++##+++-#",
      ".#+++++++-#.",
      ".#-+++++--#.",
      "..##----##..",
      "....####....",
    ],
  ],
  [
    "#4d3a81",
    "#b195f6",
    "#8561dc",
    [
      "............",
      ".##########.",
      "#+++++++w+w#",
      "#----------#",
      "############",
      "#wwwwwwwwww#",
      "#w+++wwwww+#",
      "#wwwwwwwwww#",
      "#w++++++www#",
      "#wwwwwwwwww#",
      ".##########.",
      "............",
    ],
  ],
  [
    "#216348",
    "#65d6a1",
    "#36aa79",
    [
      "....####....",
      "...#wwww#...",
      "..#ww##ww#..",
      "..#w#..#w#..",
      "..#w#..#w#..",
      ".##########.",
      ".#w+++++++#.",
      ".#++++##++#.",
      ".#++++##++#.",
      ".#+++++++-#.",
      ".#--------#.",
      ".##########.",
    ],
  ],
  [
    "#914224",
    "#ff995a",
    "#f97837",
    [
      "............",
      "............",
      "############",
      "#wwwwwwwwww#",
      "#+#wwwwww#+#",
      "#++#wwww#++#",
      "#+++#ww#+++#",
      "#+--+##+--+#",
      "#-++++++++-#",
      "############",
      "............",
      "............",
    ],
  ],
] as const;

export function QuestionIcon({ index }: { index: number }) {
  const [outline, base, shadow, rows] = icons[index];
  const palette: Record<string, string> = {
    "#": outline,
    "+": base,
    "-": shadow,
    w: "#fff9e9",
  };
  return (
    <svg
      className="faq-icon"
      aria-hidden="true"
      viewBox="0 0 12 12"
      shapeRendering="crispEdges"
    >
      {Object.entries(palette).map(([symbol, color]) => (
        <path
          key={symbol}
          fill={color}
          d={rows
            .map((row, y) =>
              Array.from(row, (pixel, x) =>
                pixel === symbol ? "M" + x + " " + y + "h1v1h-1z" : "",
              ).join(""),
            )
            .join("")}
        />
      ))}
    </svg>
  );
}

export function CuriousPet({ id }: { id: number }) {
  return (
    <div className="curious-pet" aria-hidden="true">
      <Pet id={id} />
      <svg viewBox="0 0 7 10" shapeRendering="crispEdges">
        <path
          fill="#eb6826"
          d="M1 0h5v1h1v3H6v1H5v1H4v1H2V5h1V4h1V3h1V2H2v1H0V1h1zM2 8h2v2H2z"
        />
      </svg>
    </div>
  );
}
