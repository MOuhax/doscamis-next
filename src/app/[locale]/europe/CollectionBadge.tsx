const badges = {
  "special-edition": (
    <>
      <path fill="#102444" d="M32 3 56 12v17q0 19-24 32Q8 48 8 29V12z" />
      <path
        fill="none"
        stroke="#ffcf66"
        strokeWidth="2"
        d="M32 8 51 15v14q0 15-19 26Q13 44 13 29V15z"
      />
      <path
        fill="#ffcf66"
        d="m32 15 4.3 10 11 1-8.4 7.3 2.6 11L32 38.5 22.5 44l2.6-10.7-8.4-7.3 11-1z"
      />
    </>
  ),
  retro: (
    <>
      <path
        fill="#ffcf68"
        stroke="#542840"
        strokeWidth="2"
        d="m22 7-10 4L3 26l11 6 3-5v29h30V27l3 5 11-6-9-15-10-4z"
      />
      <path
        fill="#a42643"
        d="M20 10h6v46h-6zm9 3h6v43h-6zm9-3h6v46h-6zM5 22l11 6-2 4-11-6zm54 0-11 6 2 4 11-6z"
      />
      <path
        fill="#fff7d5"
        stroke="#542840"
        strokeWidth="1.5"
        d="m22 7 3-3h14l3 3-3 10-7-5-7 5z"
      />
      <path fill="#542840" d="M25 5h14l-7 8z" />
    </>
  ),
  "serie-a": (
    <>
      <path fill="#0845a0" d="M25 5h14l19 45H41L32 27l-9 23H6z" />
      <path fill="#28b6fa" d="M25 5h14L23 50H6z" />
      <path fill="#071d67" d="M32 33 42 50H22z" />
      <path fill="#009566" d="M11 54h14v5H11z" />
      <path fill="white" d="M25 54h14v5H25z" />
      <path fill="#e63644" d="M39 54h14v5H39z" />
    </>
  ),
  nazionali: (
    <>
      <circle cx="32" cy="22" r="19" fill="#1964b0" />
      <path
        stroke="#8ce2ff"
        strokeWidth="2"
        fill="none"
        d="M13 22h38M32 3c-13 10-13 28 0 38 13-10 13-28 0-38ZM17 11q15 7 30 0M17 33q15-7 30 0"
      />
      <path
        fill="#ffbe36"
        d="M7 22q13 17 25 13 13 3 25-13-4 16-18 21l-2 8 7 3v5H20v-5l7-3-2-8Q11 38 7 22"
      />
      <path
        fill="#b16a11"
        d="M32 36q14 3 25-14-4 16-18 21l-2 8h-5zM20 56h24v4H20z"
      />
    </>
  ),
  "la-liga": (
    <path
      fill="#ff4548"
      d="M20 8h15L20 43h10l-6 13H1zm25 0h15L45 43h17l-6 13H26z"
    />
  ),
  "completini-bambino": (
    <>
      <path fill="#123768" d="M17 41h30l3 17H34l-2-8-2 8H14z" />
      <path
        fill="#58c5ff"
        d="M22 6 11 10 4 23l10 5 3-6v17h30V22l3 6 10-5-7-13-11-4z"
      />
      <path
        fill="#123768"
        d="M22 6h20q-10 16-20 0zM6 19l10 5-2 4-10-5zm52 0-10 5 2 4 10-5z"
      />
      <path
        stroke="white"
        strokeWidth="3.5"
        fill="none"
        d="M26 19h11l-7 14M15 54h11m12 0h11"
      />
    </>
  ),
};

export default function CollectionBadge({
  slug,
}: {
  slug: keyof typeof badges;
}) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 64 64"
      className="size-10 transition-transform group-hover:scale-110 motion-reduce:transition-none sm:size-12"
    >
      {badges[slug]}
    </svg>
  );
}
