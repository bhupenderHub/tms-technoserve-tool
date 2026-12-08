export function MouldSchematic() {
  return (
    <figure className="schematic">
      <svg aria-hidden="true" viewBox="0 0 600 500" fill="none">
        <defs>
          <pattern id="grid" width="25" height="25" patternUnits="userSpaceOnUse">
            <path d="M25 0H0V25" stroke="#a7b3bd" strokeOpacity=".14" />
          </pattern>
          <linearGradient id="plate" x1="0" y1="0" x2="0" y2="1" gradientUnits="objectBoundingBox">
            <stop stopColor="#536674" />
            <stop offset="1" stopColor="#253744" />
          </linearGradient>
        </defs>
        <path d="M0 0H600V500H0Z" fill="url(#grid)" />
        <g stroke="#738a9b" strokeOpacity=".65" strokeDasharray="4 7">
          <path d="M300 38V452M82 250H518M149 176V367M450 176V367" />
        </g>
        <g stroke="#a7b3bd" strokeWidth="1.2" strokeLinejoin="round">
          <path d="m110 353 192-83 188 76-193 85Z" fill="url(#plate)" />
          <path d="M110 353v23l187 77 193-86v-21l-193 85Z" fill="#192731" />
          <path d="M297 431v22" />
          <path d="m170 293 132-57 133 54-134 59Z" fill="#425866" />
          <path d="M170 293v37l131 57 134-59v-38l-134 59Z" fill="#233542" />
          <path d="M301 349v38" />
          <path d="m236 271 64-28 65 27-64 28Z" fill="#14212c" />
          <path d="m255 272 46-20 46 19-46 20Z" stroke="#d98956" />
          <path d="m156 210 146-63 142 59-146 65Z" fill="url(#plate)" />
          <path d="M156 210v24l142 61 146-65v-24l-146 65Z" fill="#223441" />
          <path d="M298 271v24" />
          <path d="m236 207 63-27 69 28-67 29Z" fill="#192831" />
          <path d="m254 207 46-20 47 20-46 20Z" stroke="#d98956" />
          <path d="m110 135 192-83 188 76-193 85Z" fill="url(#plate)" />
          <path d="M110 135v22l187 79 193-86v-22l-193 85Z" fill="#233744" />
          <path d="M297 213v23" />
          <path d="m127 135 175-75 171 69-176 77Z" strokeOpacity=".55" />
          <ellipse cx="301" cy="131" rx="40" ry="17" fill="#192831" />
          <ellipse cx="301" cy="131" rx="26" ry="11" />
          <ellipse cx="301" cy="131" rx="9" ry="4" fill="#d98956" stroke="none" />
          <ellipse cx="160" cy="135" rx="10" ry="4" fill="#192831" />
          <ellipse cx="450" cy="129" rx="10" ry="4" fill="#192831" />
          <ellipse cx="300" cy="82" rx="10" ry="4" fill="#192831" />
          <ellipse cx="297" cy="183" rx="10" ry="4" fill="#192831" />
        </g>
        <g stroke="#d98956" strokeWidth="1.25">
          <path d="M106 85h59l38 37m289 112h-36l-42 19M105 402h45l34-21" />
          <circle cx="203" cy="122" r="4" fill="#172737" />
          <circle cx="414" cy="253" r="4" fill="#172737" />
          <circle cx="184" cy="381" r="4" fill="#172737" />
        </g>
      </svg>
      <figcaption>Conceptual injection mould schematic</figcaption>
    </figure>
  );
}
