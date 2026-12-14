import type { GraphicKind } from "./context-registry";

/** Small, language-neutral geometry; shared perspective, stroke, palette and no bitmaps. */
export function TileGraphic({ kind }: { kind: GraphicKind }) {
  const board = (
    <>
      <path d="M13 44 31 29H80L62 44Z" fill="#dce4ec" />
      <path d="M13 44H62V53H13Z" fill="#b9c6d3" />
      <path d="M62 44 80 29V38L62 53Z" fill="#a6b6c6" />
    </>
  );
  const cabinet = (
    <>
      <path d="M24 24 38 14H76L62 24Z" fill="#eef2f6" />
      <path d="M62 24 76 14V65L62 76Z" fill="#c7d2de" />
      <path
        d="M24 24H62V76H24Z M29 29H57V71H29Z"
        fill="#e2e8ef"
        fillRule="evenodd"
      />
      <path d="M29 29H57V71H29Z" fill="#fafbfc" />
    </>
  );
  return (
    <svg
      className="product-tile-graphic"
      viewBox="0 0 96 88"
      aria-hidden="true"
      focusable="false"
      fill="none"
      stroke="#697c91"
      strokeWidth="1.5"
      strokeLinejoin="round"
    >
      <ellipse cx="48" cy="78" rx="29" ry="3" fill="#17212b08" stroke="none" />
      {kind === "shelf" ? (
        board
      ) : kind === "cabinet" || kind === "presets" ? (
        cabinet
      ) : kind === "partition" ? (
        <>
          {cabinet}
          <path d="M43 29H47V71H43Z" fill="#91a4b7" />
        </>
      ) : kind === "drawer" ? (
        <>
          {cabinet}
          <path d="M30 50H56V67H30Z" fill="#d5b88e" />
          <path d="M35 54H51V56H35ZM35 61H51V63H35Z" fill="#a9865e" stroke="none" />
          <path d="M40 59H46" stroke="#697c91" strokeWidth="2.5" />
        </>
      ) : kind === "door" || kind === "open" ? (
        <>
          <path d="M26 18 36 12H73L63 18Z" fill="#ede3d5" />
          <path d="M63 18 73 12V66L63 73Z" fill="#b99f7c" />
          <rect x="26" y="18" width="37" height="55" rx="1" fill="#d8bd98" />
          <path d="M55 39V51" strokeWidth="3" />
          {kind === "open" && (
            <path
              d="M14 54C4 40 11 26 22 23M15 19 23 23 21 31"
              stroke="#1d4ed8"
              strokeWidth="2"
            />
          )}
        </>
      ) : kind === "panel" || kind === "back" ? (
        <>
          <path d="M25 25 36 17H73L62 25Z" fill="#e6edf3" />
          <path d="M62 25 73 17V65L62 73Z" fill="#b7c5d3" />
          <path
            d="M25 25H62V73H25Z"
            fill={kind === "back" ? "#d8cbb8" : "#e5eaf0"}
          />
        </>
      ) : kind === "material" ? (
        <>
          <rect x="20" y="23" width="27" height="27" rx="3" fill="#f2eee4" />
          <rect x="51" y="23" width="27" height="27" rx="3" fill="#d8bd98" />
          <rect x="20" y="54" width="27" height="20" rx="3" fill="#c7d2de" />
          <rect x="51" y="54" width="27" height="20" rx="3" fill="#cbd7d1" />
        </>
      ) : kind === "dimensions" ? (
        <>
          {board}
          <path
            d="M13 60V70M80 44V70M13 66H80M17 62 13 66 17 70M76 62 80 66 76 70M10 19H68M13 14 8 19 13 24M63 14 68 19 63 24"
            stroke="#1d4ed8"
          />
        </>
      ) : kind === "move" ? (
        <path
          d="M48 14V73M18 44H78M39 23 48 14 57 23M39 64 48 73 57 64M27 35 18 44 27 53M69 35 78 44 69 53"
          strokeWidth="2"
        />
      ) : kind === "mount" ? (
        <>
          {board}
          <path d="M29 23V52M25 23H33M43 17V46M39 17H47" strokeWidth="4" />
          <path d="M52 32 62 22M50 30 55 35M58 19 65 26" strokeWidth="3" />
        </>
      ) : kind === "remove" ? (
        <>
          <path d="M31 28H65L62 72H34Z" fill="#edf1f5" />
          <path
            d="M26 28H70M38 28V20H58V28M42 38V61M54 38V61"
            strokeWidth="2"
          />
        </>
      ) : (
        <g fill="#697c91" stroke="none">
          <circle cx="25" cy="44" r="4" />
          <circle cx="48" cy="44" r="4" />
          <circle cx="71" cy="44" r="4" />
        </g>
      )}
    </svg>
  );
}
