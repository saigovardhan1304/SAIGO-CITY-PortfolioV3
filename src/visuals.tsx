export function CityMark() {
  // Two ribbon-shaped initials wrap the adjoining façades of a city block.
  const initial =
    "M18 12H9.5A5.5 5.5 0 0 0 4 17.5C4 20.8 6.3 22.4 9.5 23.1L13 24c3.2.7 5.4 2.5 5.4 5.7A5.4 5.4 0 0 1 13 35H4";
  return (
    <svg viewBox="0 0 48 48" fill="none" aria-hidden="true" focusable="false">
      <path fill="currentColor" d="m7 8.6 16.9-5.3 17.9 5.1-17.5 5.7Z" />
      <path fill="#8cdbbc" d="m23.9 3.3 17.9 5.1-17.5 5.7 4.3-5.8Z" />
      <g strokeWidth="4.6" strokeLinecap="square" strokeLinejoin="round">
        <path
          stroke="currentColor"
          transform="matrix(.94 .25 0 .94 2 2)"
          d={initial}
        />
        <path
          stroke="#8cdbbc"
          transform="matrix(.94 -.25 0 .94 24.2 8.5)"
          d={initial}
        />
      </g>
    </svg>
  );
}
export function Drone() {
  return (
    <svg viewBox="0 0 72 64" fill="none" aria-hidden="true">
      <path d="M36 19V9" stroke="#c3f8b1" strokeWidth="3" />
      <circle cx="36" cy="7" r="3" fill="#c3f8b1" />
      <path
        d="m9 27 8-7 35-1 10 8-2 18-10 7H23L11 44Z"
        fill="#c9ded6"
        stroke="#122c35"
        strokeWidth="2"
      />
      <path d="m13 39 9 7h26l11-8-2 7-9 8H23l-10-8Z" fill="#759498" />
      <rect x="18" y="25" width="36" height="17" rx="7" fill="#152f39" />
      <path
        d="M25 30v6m9-6v6"
        stroke="#acf7d2"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <path d="M46 32h4" stroke="#acf7d2" strokeWidth="2" />
      <rect x="5" y="29" width="6" height="11" rx="3" fill="#8ea7ac" />
      <path d="m23 53 4 5m22-5-4 5" stroke="#80a1a3" strokeWidth="3" />
    </svg>
  );
}
export function Stars() {
  return (
    <div className="stars" aria-hidden="true">
      {Array.from({ length: 65 }, (_, i) => (
        <i
          key={i}
          style={{
            left: ((i * 137.53) % 100) + "%",
            top: ((i * 43.63) % 91) + "%",
            opacity: 0.16 + (i % 5) * 0.12,
            width: i % 7 === 0 ? 2 : 1,
            height: i % 7 === 0 ? 2 : 1,
          }}
        />
      ))}
    </div>
  );
}
