/** The line drawing from the approved V5 design. */
export default function HeroArt() {
  return (
    <svg className="hero-art" viewBox="0 0 420 245" fill="none" aria-hidden="true">
      <defs>
      <pattern id="grid" width="22" height="22" patternUnits="userSpaceOnUse">
      <path d="M22 0H0V22" stroke="#b4c7a8" strokeOpacity=".13" strokeWidth=".65"/>
      </pattern>
      <linearGradient id="housefill" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#9ab995" stopOpacity=".11"/><stop offset="1" stopColor="#9ab995" stopOpacity=".02"/>
      </linearGradient>
      </defs>
      <rect x="0" y="0" width="420" height="245" fill="url(#grid)"/>
      <g stroke="#b4c7a8" strokeWidth=".7" opacity=".52">
      <path d="M18 211H403M37 222H383M31 211V29M390 211V29M43 37h343" strokeDasharray="3 5"/>
      <path d="M19 40h17m-8-8v17M382 40h17m-8-8v17M19 211h17m-8-8v17M382 211h17m-8-8v17"/>
      </g>
      <g stroke="#d0c29c" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round">
      <path d="M44 131L162 37 282 130M65 118v84h196v-85" fill="url(#housefill)"/>
      <path d="M162 37l98 15 116 78-94 0M261 202h95v-73M64 201l-20 10h328l-16-9M162 45l-110 88h-13L162 33l122 100h-14L162 45Z"/>
      <path d="M203 202v-55h37v55M210 202v-48h23v48M228 179h1M90 137h66v44H90zM96 143h54v32H96zM123 143v32M96 159h54M286 145h46v36h-46zM292 151h34v24h-34zM309 151v24"/>
      <path d="M145 93h33v31h-33zM151 99h21v19h-21zM162 99v19M151 108h21M75 190h183M278 189h65M77 127h88M185 127h65M264 137h91" opacity=".8"/>
      <path d="M214 44V20h17v37M211 20h23"/>
      <path d="M70 211h190m0 0h94" strokeWidth="2"/>
      </g>
      <g stroke="#d0c29c" strokeWidth=".8" opacity=".9">
      <path d="M162 15v16m0-16h66M301 94h77v-21M112 181l-26 22v23"/>
      <circle cx="162" cy="15" r="2" fill="#d0c29c"/>
      <circle cx="301" cy="94" r="2" fill="#d0c29c"/>
      </g>
      <g fill="#d0c29c" fontFamily="Arial,sans-serif" fontSize="8" letterSpacing="1.5">
      <text x="235" y="18">ROOFING</text>
      <text x="316" y="67">EXTERIOR</text>
      <text x="95" y="237">WINDOWS &amp; INTERIORS</text>
      </g></svg>
  );
}
