export const pets = [
  {
    name: "Pip",
    species: "Fox",
    trait: "Curious",
    food: "Crisp apples",
    move: "Tail spin",
    line: "What are we building?",
  },
  {
    name: "Byte",
    species: "Cat",
    trait: "Sarcastic",
    food: "Tuna rolls",
    move: "Keyboard stomp",
    line: "I meant to push that.",
  },
  {
    name: "Mochi",
    species: "Panda",
    trait: "Sleepy",
    food: "Bamboo shoots",
    move: "Power nap",
    line: "Five more commits…",
  },
];
export function Heart({ color = "#fa5248" }: { color?: string }) {
  return (
    <svg
      viewBox="0 0 11 10"
      className="heart"
      aria-hidden="true"
      shapeRendering="crispEdges"
    >
      <path
        fill={color}
        d="M1 0h3v1h1v1h1V1h1V0h3v1h1v4h-1v1H9v1H8v1H7v1H6v1H5V9H4V8H3V7H2V6H1V5H0V1h1z"
      />
      <path fill="#fff8" d="M2 1h2v1H2v1H1V2h1z" />
    </svg>
  );
}
export function Pet({ id = 0, act = -1 }: { id?: number; act?: number }) {
  const panda = id === 2,
    cat = id === 1;
  const [fur, shade, light, ink, milk] = [
    ["#ff8537", "#e7531c", "#ffb750", "#3c221b", "#fff9e8"],
    ["#9690ce", "#6e609e", "#c5bbff", "#292337", "#fff8ed"],
    ["#fffdf1", "#393445", "#ffffff", "#211f29", "#fffdf1"],
  ][id];
  return (
    <svg
      viewBox="0 0 36 30"
      aria-hidden="true"
      className={"pet pose" + act}
      shapeRendering="crispEdges"
      fill={ink}
    >
      {!panda && (
        <g className="tail">
          {cat ? (
            <>
              <path d="M21 24h6v-3h1v-7h1v-1h4v1h1v4h-1v5h-1v2h-2v2h-9z" />
              <path
                fill={fur}
                d="M22 25h6v-3h1v-7h1v-1h2v1h1v2h-1v5h-1v2h-2v2h-7z"
              />
            </>
          ) : (
            <>
              <path d="M20 20h4v-3h2v-2h2v-2h3v-2h3v1h1v3h1v7h-1v2h-1v1h-1v1h-2v1h-3v1h-8z" />
              <path
                fill={shade}
                d="M21 21h4v-3h2v-2h2v-2h3v-2h1v1h1v3h1v5h-1v2h-1v1h-1v1h-2v1h-3v1h-6z"
              />
              <path
                fill={fur}
                d="M23 21h2v-3h2v-2h2v-2h3v-1h1v2h1v5h-1v2h-1v1h-2v1h-7z"
              />
              <path
                fill={milk}
                d="M28 16h1v-2h3v-2h1v1h1v3h1v5h-1v1h-1v-2h-2v-2h-3z"
              />
            </>
          )}
        </g>
      )}
      <path d="M7 17h16v3h2v4h1v4h-2v1h-6v-1h-1v1h-5v-1h-1v1H6v-1H5v-4h1v-4h1z" />
      <path
        fill={shade}
        d="M8 18h14v3h2v4h1v2h-5v-1h-2v-2h-1v3h-4v-3h-2v2H7v-5h1z"
      />
      <path fill={fur} d="M8 20h13v2h1v3h-3v-1H9v1H7v-3h1z" />
      <path fill={milk} d="M9 19h10v3h-1v2h-2v2h-5v-2h-1v-2H9z" />
      <path d="M8 25h3v3H7v-2h1zm7-1h1v2h2v2h-5v-2h2zm6 2h3v2h-4v-1h1z" />
      <g className="head">
        {panda ? (
          <path d="M2 4h1V2h2V1h4v1h2v2h6V2h2V1h4v1h2v2h1v5H2z" />
        ) : (
          <>
            <path d="M2 11V1h1V0h3v1h2v2h2v1h8V3h2V1h2V0h3v1h1v10z" />
            <path fill={fur} d="M3 10V1h2v1h2v2h2v3h10V4h2V2h2V1h2v9z" />
            <path d="M4 3h1v1h2v2h1v2H4zm20 0h-1v1h-2v2h-1v2h4z" />
            <path fill="#ffaf96" d="M5 5h1v1h1v2H5zm18 0h-1v1h-1v2h2z" />
          </>
        )}
        <path d="M1 10h1V8h3V7h2V5h2V3h4V2h3v1h3v2h2v2h2v1h3v2h1v3h1v3h-1v1h-1v1h-2v1h-2v1h-4v1h-8v-1H6v-1H4v-1H2v-1H1v-1H0v-3h1z" />
        <path
          fill={fur}
          d="M2 11h1V8h3V7h2V6h2V4h4V3h1v1h3v2h2v1h2v1h3v3h1v3h1v1h-1v1h-1v1h-2v1h-2v1H7v-1H5v-1H3v-1H2v-1H1v-1h1z"
        />
        <path fill={light} d="M10 4h4V3h1v1h3v1h-6v1H9V5h1zM5 9h2v1H5z" />
        {!panda && (
          <path fill={shade} d="M23 8h2v3h1v3h-3v-2h1v-2h-1zM2 11h1V9h1v4H2z" />
        )}
        <path
          fill={milk}
          d="M2 13h5v1h4v-1h2v-1h2v1h2v1h4v-1h5v1h1v1h-1v1h-1v1h-2v1h-2v1h-4v1h-6v-1H7v-1H5v-1H3v-1H2v-1H1v-1h1z"
        />
        {cat && <path fill={shade} d="M11 5h1v2h-1zm2-1h2v4h-2zm3 1h1v2h-1z" />}
        {[6, 19].map((x, i) => (
          <g key={x} transform={"translate(" + x + " 10)"}>
            {panda && <path fill={shade} d="M-2 0h1v-1h1v-1h4v5H3v1h-5z" />}
            <path fill="#ff9579" d={i ? "M2 4h3v1H2z" : "M-2 4h3v1h-3z"} />
            {act === 5 ? (
              <path d="M-1 2h5v1h-5z" />
            ) : act === 1 || act === 6 ? (
              <path d="M0 1h1V0h2v1h1v2H3V2H1v1H0z" />
            ) : act === 3 ? (
              <path fill="#ff414b" d="M-1 0h2v1h1V0h2v3H3v1H2v1H1V4H0V3h-1z" />
            ) : (
              <g className="eyes">
                <path fill="#241b1b" d="M0 0h3v4H0z" />
                <path fill="white" d="M0 0h1v1H0z" />
              </g>
            )}
            {act === 2 && (
              <path className="tear" fill="#55c5ff" d="M0 3h2v5H0z" />
            )}
          </g>
        ))}
        <path d="M12 14h4v1h-1v1h-2v-1h-1z" />
        {act === 2 || act === 4 ? (
          <path d="M12 17h4v1h-4z" />
        ) : (
          <path d="M11 16h1v1h1v-1h2v1h1v-1h1v1h-1v1h-2v-1h-1v1h-2z" />
        )}
        {act === 0 && (
          <g className="snack">
            <path fill="#639543" d="M14 16v-2h3v1h-2v2z" />
            <path fill="#f5342c" d="M11 17h6v1h1v4h-1v1h-6v-1h-1v-4h1z" />
            <path fill="#ffba80" d="M11 18h2v1h-2z" />
          </g>
        )}
        {act === 4 && <path fill={ink} d="M15 9h4v2h1v3h1v3h-4v-2h-1v-2h-1z" />}
      </g>
    </svg>
  );
}
