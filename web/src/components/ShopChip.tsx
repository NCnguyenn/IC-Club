export function ShopChip() {
  return <svg className="shop-chip" aria-hidden="true" viewBox="0 0 730 164" fill="none" stroke="#ff8c29" strokeLinejoin="round" strokeLinecap="round">
    <defs>
      <linearGradient id="shop-cf">
        <stop stopColor="#ffcc84"/>
        <stop offset="1" stopColor="#ff8726"/>
      </linearGradient>
      <path id="shop-feet" d="M0 0v6l-8 4v5l-8 4v-7l8-4V4Z" fill="#ffe2bb" stroke="#793805" strokeWidth="1.25"/>
    </defs>
    <g strokeWidth="1.35">
      <path id="shop-traces" d="M72 100h142l39-39h106l55 31m-107 41h43l24-24h29l27-16m-253-8h26l39-39h92m-66-22h97l62 34h57M390 164l40-40 37-20m-18 60 30-30v-23M521 19l-70 39M395 0l67 38M494 91l51 28h89l39 39h85M517 85l42 23h105l28 28h61M509 73l53-29h94l38-38h64M531 73l36-19h103l38-38h32M574 84h135l31 31M467 54l70-39h55"/>
      <use className="shop-signal" href="#shop-traces"/>
      <g fill="#fff5e5" strokeWidth="1.9">
        <circle cx="72" cy="100" r="3.7"/>
        <circle cx="176" cy="85" r="3.7"/>
        <circle cx="334" cy="46" r="3.7"/>
        <circle cx="268" cy="24" r="3.7"/>
        <circle cx="307" cy="133" r="3.7"/>
        <circle cx="574" cy="84" r="3.7"/>
        <circle cx="592" cy="15" r="3.7"/>
        <circle cx="521" cy="19" r="3.7"/>
      </g>
      <path d="m339 161 38-38h32M197 116h35l30-30h54l49 28M607 141h-70l-50-26v20l-31 31M537 91h134l51 51h25M479 0l-36 21M564 0l-24 12M515 64l73-40h42l29-29" opacity=".5"/>
      <path strokeWidth="2.5" d="M127 100h86l22-22m335-24h67m-66 65h56"/>
    </g>
    <g transform="translate(459,82)" stroke="#512c11" strokeWidth="1.45">
      <path fill="#f0943440" stroke="none" d="M-97 18 0-36 97 18 0 72Z"/>
      <path fill="#ffc570" stroke="#eda559" strokeWidth="1.1" d="M-90 13 0-37 90 13 0 63Z"/>
      <g id="shop-pins">
        <use href="#shop-feet" x="-70" y="-2"/>
        <use href="#shop-feet" x="-61.4" y="2.8"/>
        <use href="#shop-feet" x="-52.8" y="7.6"/>
        <use href="#shop-feet" x="-44.2" y="12.4"/>
        <use href="#shop-feet" x="-35.6" y="17.2"/>
        <use href="#shop-feet" x="-27" y="22"/>
        <use href="#shop-feet" x="-18.4" y="26.8"/>
        <use href="#shop-feet" x="-9.8" y="31.6"/>
      </g>
      <use href="#shop-pins" transform="scale(-1 1)"/>
      <path fill="#524239" d="M-80-2 0-47 80-2V9L0 54-80 9Z"/>
      <path fill="#302823" d="M0 43 80-2V9L0 54Z"/>
      <path fill="#655447" d="M-80-2 0-47 80-2 0 43Z"/>
      <path stroke="#fee1bf" strokeWidth=".85" d="M-75-2 0-44 75-2 0 40Z"/>
      <path fill="#ed7416" d="M-60-8 0-41 60-8V0L0 34-60 0Z"/>
      <path fill="#ffb663" d="M-60-8 0-41 60-8 0 26Z"/>
      <path fill="url(#shop-cf)" d="M-46-12 0-38 46-12 0 14Z"/>
      <path fill="#ff8c28" d="M-46-12 0 14 46-12v4L0 18-46-8Z"/>
      <path stroke="#fff1c9" strokeWidth="1.1" d="M-38-12 0-33 38-12 0 9Z"/>
      <path stroke="#91430e" d="M-15-13 0-21 15-13 0-4ZM-6-17l14 8M-6-8l14-9"/>
      <ellipse cx="-59" cy="3" rx="2.8" ry="1.5" stroke="none" fill="#ffcd98"/>
    </g>
  </svg>;
}
