export function SkyGarden({ id }: { id: number }) {
  const [leaf, edge, highlight, bloom] = [
    ["#93ce56", "#639f4b", "#d7ef7c", "#fff9dd"],
    ["#a78ade", "#7756b8", "#d6b8ff", "#fff4c4"],
    ["#74c49c", "#408967", "#b4ede1", "#ffe1f2"],
  ][id];
  return (
    <>
      <svg
        aria-hidden="true"
        className="pet-clouds"
        viewBox="0 0 200 120"
        preserveAspectRatio="none"
        shapeRendering="crispEdges"
      >
        {[
          [-7, 40, 1],
          [149, 54, 0.81],
          [27, 74, 0.43],
          [177, 28, 0.5],
          [10, 93, 0.67],
          [134, 98, 1.4],
        ].map(([x, y, k], i) => (
          <g key={i} transform={`translate(${x} ${y}) scale(${k})`}>
            <path
              fill="#fff"
              opacity=".87"
              d="M0 0v-3h4v-4h7v-4h4v-4h11v3h4v6h6v-2h6v3h4v3h5v2z"
            />
            <path fill="#fff" opacity=".65" d="M6 2h18v1H6zm28 0h8v1h-8z" />
          </g>
        ))}
        {[
          [16, 17],
          [157, 34],
          [46, 58],
          [172, 75],
          [27, 104],
          [87, 110],
        ].map(([x, y], i) => (
          <path
            key={i}
            fill="white"
            d={`M${x} ${y}h1v2h2v1h-2v2h-1v-2h-2v-1h2z`}
          />
        ))}
      </svg>
      <svg
        className="island"
        viewBox="0 0 116 45"
        aria-hidden="true"
        shapeRendering="crispEdges"
      >
        <ellipse cx="58" cy="42" rx="32" ry="2" fill="#3b3855" opacity=".12" />
        <path
          fill="#674431"
          d="M5 13h106v7h-5v4h-7v4H88v3H76v4H61v-2H43v-2H29v-3H18v-4h-8v-4H5z"
        />
        <path
          fill="#996242"
          d="M7 14h101v4h-5v5h-8v3H84v3H71v3h-9v-2H44v-2H31v-2H19v-4h-7v-4H7z"
        />
        <path
          fill="#c38451"
          d="M14 19h5v3h-5zm11 3h7v3h-7zm13 2h4v3h-4zm7-4h9v3h-9zm14 6h6v3h-6zm17-5h8v3h-8zm12 1h4v3h-4z"
        />
        <path
          fill={edge}
          d="M2 10h112v6h-5v3H99v2h-8v4h-4v-4H70v2H54v-2H32v4h-5v-5H16v-2H7v-2H2z"
        />
        <path
          fill={leaf}
          d="M2 10h5V8h9V6h11V4h61v2h14v2h7v2h5v4h-7v2H97v2H79v1H35v-1H19v-2H9v-2H2z"
        />
        <path
          fill={highlight}
          d="M5 10h5V8h7V6h14V5h54v1h16v2h7v2h4v2h-7v2H93v1H25v-1H12v-2H5z"
        />
        <ellipse cx="58" cy="10" rx="23" ry="3" fill={edge} opacity=".62" />
        {[12, 22, 84, 96].map((x, i) => (
          <g key={x} transform={`translate(${x} ${i % 2 ? 8 : 10})`}>
            <path fill={edge} d="M0 0v-4h2v4zm-2-3h2v2h-2zm4 1h2v2H2z" />
            <path
              fill={i % 2 ? "#ff9376" : bloom}
              d="M-2-7h2v-2h2v2h2v2H2v2H0v-2h-2z"
            />
            <path fill="#f4af29" d="M0-7h2v2H0z" />
          </g>
        ))}
        <path
          fill={leaf}
          d="M20 16h2v14h-2zm2 6h3v3h-3zm-5 4h3v3h-3zm74-9h2v15h-2zm2 9h3v3h-3zm-4 4h2v3h-2zM36 18h2v7h-2z"
        />
      </svg>
    </>
  );
}
