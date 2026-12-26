import * as React from "react";

// Small, scalable studio prints keep the editing controls usable offline.
export function SamplePrint({
  src,
  plate = 0,
}: {
  src?: string;
  plate?: number;
}) {
  const id = React.useId();
  const style: React.CSSProperties = {
    position: "absolute",
    inset: 0,
    width: "100%",
    height: "100%",
    objectFit: "cover",
    pointerEvents: "none",
  };
  if (src) return <img alt="" src={src} draggable={false} style={style} />;
  const [sky, sun, haze, mid, dark, light] = [
    ["#355471", "#fff1a2", "#efb289", "#326988", "#142941", "#fff4dc"],
    ["#d85835", "#fff2bf", "#ffc14d", "#8d312d", "#301e36", "#ffe8b1"],
    ["#045456", "#edc791", "#6eafa6", "#20655e", "#143c45", "#e6e8cf"],
    ["#462456", "#f67e54", "#d77380", "#4e304c", "#1b2543", "#fff4ce"],
    ["#105798", "#fff7cd", "#b6e2db", "#116a88", "#203142", "#fffaf0"],
  ][plate % 5];
  const mark = (num: number) => Array.from({ length: num }, (_, i) => i);
  return (
    <svg
      viewBox="0 0 300 180"
      preserveAspectRatio="xMidYMid slice"
      style={style}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={id} x2="0" y2="1">
          <stop stopColor={sky} />
          <stop offset=".68" stopColor={haze} />
        </linearGradient>
      </defs>
      <path fill={"url(#" + id + ")"} d="M0 0H300V180H0z" />
      <circle cx={plate % 2 === 1 ? 184 : 102} cy={70} r={48} fill={sun} />
      {plate % 5 === 0 ? (
        <>
          <path fill={mid} d="M0 122L100 116L170 98L216 83L300 72V180H0Z" />
          <path fill={dark} d="M0 126L100 122L125 129L212 96L300 73V180H0Z" />
          <path fill={light} d="M184 105L193 42H207L216 99L197 106Z" />
          <path fill={sky} d="M202 44L207 43L216 99L206 102Z" />
          <path
            fill="#b43021"
            d="M192 57H209L211 70H190ZM187 32L200 20L213 32Z"
          />
          <path fill={dark} d="M188 31H212V44H188ZM185 43H215V47H185Z" />
          <path fill={sun} d="M193 33H201V42H193Z" />
          <path fill={mid} d="M0 120L63 123L126 135L180 162L237 180H0Z" />
          {mark(20).map((i) => (
            <path
              key={i}
              d={
                "M" +
                (((i * 83) % 173) - 26) +
                " " +
                (((i * 5) % 51) + 126) +
                "h" +
                (5 + (i % 4) * 8)
              }
              stroke={light}
            />
          ))}
        </>
      ) : plate % 5 === 1 ? (
        <>
          {mark(2).map((row) => (
            <g key={row} fill={row ? dark : mid}>
              {mark(16).map((i) => {
                const h = 17 + ((i * 63 + row * 17) % 67);
                return (
                  <g
                    key={i}
                    transform={
                      "translate(" +
                      (i * 21 - 10) +
                      " " +
                      (140 + 30 * row - h) +
                      ")"
                    }
                  >
                    <path d={"M0 0H20V" + h + "H0zM5 0V-6H16V0"} />
                    {mark(Math.floor(h / 11)).map((k) => (
                      <path
                        key={k}
                        d={"M3 " + (k * 10 + 6) + "h5m4 0h4"}
                        stroke={light}
                        opacity={k % 3 ? 0.72 : 0.25}
                        strokeWidth="3"
                      />
                    ))}
                  </g>
                );
              })}
            </g>
          ))}
          <path fill={dark} d="M0 155H300V180H0ZM67 126L73 42L79 125Z" />
          <circle cx={73} cy={57} r={10} fill={dark} />
        </>
      ) : plate % 5 === 2 ? (
        <>
          {mark(4).map((i) => (
            <path
              key={i}
              fill={[haze, mid, sky, dark][i]}
              transform={"translate(0 " + i * 22 + ")"}
              d={"M0 70Q65 " + (i % 2 ? 10 : 140) + " 137 78 T300 61V180H0Z"}
            />
          ))}
          {[34, 53, 206, 235, 260].map((x, i) => (
            <path
              key={i}
              fill={dark}
              d={
                "M" +
                x +
                " " +
                (i % 2 ? 71 : 31) +
                "l-15 49h7l-13 28h10l-16 30h56l-17 -30h9l-12 -29h7z"
              }
            />
          ))}
        </>
      ) : plate % 5 === 3 ? (
        <>
          <path d="M0 100H300V180H0Z" fill={mid} />
          {mark(31).map((i) => (
            <path
              key={i}
              d={
                "M" +
                (((i * 73) % 235) + 10) +
                " " +
                (((i * 11) % 67) + 103) +
                "h" +
                ((i % 5) * 7 + 4)
              }
              stroke={i % 3 ? sun : dark}
              strokeWidth="2"
            />
          ))}
          <path fill={dark} d="M80 129H194L175 144H105ZM144 128V33H147V128Z" />
          <path fill={light} d="M140 37V122H74ZM151 66L190 122H151Z" />
        </>
      ) : (
        <>
          <path fill={mid} d="M0 100Q40 62 100 96T220 92T300 84V180H0Z" />
          <path
            fill={light}
            d="M0 104L98 88V94H172V100L231 105V118H300V180H0Z"
          />
          {mark(8).map((i) => (
            <path
              key={i}
              d={"M" + (i * 41 - 10) + " 166v-28a12 12 0 1 1 24 0v28Z"}
              fill={sky}
            />
          ))}
          <path fill={dark} d="M160 96V59H226V105Z" />
          <path fill={light} d="M161 101V54H214V110Z" />
          <path fill={sky} d="M161 54C161 16 214 16 214 54Z" />
          <path
            fill={dark}
            d="M184 27V16h5v11ZM178 98V73a10 10 0 1 1 20 0v25Z"
          />
        </>
      )}
      {mark(5).map((i) => (
        <path
          key={i}
          transform={
            "translate(" + (32 + i * 22) + " " + (29 + ((i * 13) % 24)) + ")"
          }
          d="M0 0q5 0 7 5q2 -6 7 -6"
          fill="none"
          stroke={dark}
          strokeWidth="1.7"
        />
      ))}
    </svg>
  );
}
