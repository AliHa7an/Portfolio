/** A bronze seal that turns slowly in the contact band: his monogram on one face, the year he began on the other. */
export default function Seal() {
  const dots = Array.from({ length: 28 }, (_, i) => {
    const a = (i / 28) * Math.PI * 2;
    return [50 + Math.cos(a) * 41, 50 + Math.sin(a) * 41];
  });
  const ring = (
    <svg
      viewBox="0 0 100 100"
      className="absolute inset-0 h-full w-full"
      aria-hidden
    >
      <circle
        cx="50"
        cy="50"
        r="45.5"
        fill="none"
        stroke="rgba(70,45,16,0.55)"
        strokeWidth="1.2"
      />
      <circle
        cx="50"
        cy="50"
        r="36.5"
        fill="none"
        stroke="rgba(70,45,16,0.45)"
        strokeWidth="0.8"
      />
      {dots.map(([x, y], i) => (
        <circle
          key={i}
          cx={x.toFixed(2)}
          cy={y.toFixed(2)}
          r="1.15"
          fill="rgba(70,45,16,0.5)"
        />
      ))}
    </svg>
  );
  return (
    <div className="seal" aria-hidden>
      <div className="seal-coin">
        {Array.from({ length: 9 }, (_, i) => (
          <span
            key={i}
            className="seal-edge"
            style={{ transform: `translateZ(${i - 4}px)` }}
          />
        ))}
        <div className="seal-face seal-front">
          {ring}
          <span className="seal-mark">AH</span>
        </div>
        <div className="seal-face seal-back">
          {ring}
          <span className="seal-mark seal-small">
            Since
            <br />
            2018
          </span>
        </div>
      </div>
    </div>
  );
}
