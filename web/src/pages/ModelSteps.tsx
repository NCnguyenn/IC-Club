import { Fragment } from "react";

const icons = {
  wafer: [
    <>
      <path d="M9 40v5c0 6 12 10 27 10s27-4 27-10v-5" fill="#ff983e" />
      <ellipse cx="36" cy="40" rx="27" ry="10" fill="#ffd3a4" />
      <path d="M27 40q9 3 18 0M35 5Q30 15 28 18a8 8 0 1 0 14 0Z" fill="#ff921b" />
      <path d="M20 18l-3 6a4 4 0 1 0 7 0ZM51 12l-3 6a4 4 0 1 0 7 0Z" fill="#ffe3c0" />
    </>,
    <>
      <path d="M9 40v5c0 6 12 10 27 10s27-4 27-10v-5" fill="#ff983e" />
      <ellipse cx="36" cy="40" rx="27" ry="10" fill="#ffd3a4" />
      <path d="M36 4v22M30 4v9l4 4h4l4-4V4Z" fill="#ff9a39" />
      <path d="M33 31c-12 7 13 7 4 9-5 2-14-1-16-2" />
      <g stroke="#e76400" strokeWidth="2.6">
        <path d="M13 33C-3 12 56 13 61 23M60 15l2 9-9 2" />
        <path d="M59 32q1-2 1-3M8 36l1-3" />
      </g>
    </>,
    <>
      <path d="M8 35v11l28 12 28-12V35" fill="#ff982f" />
      <path d="M8 35l28 12 28-12-28-12Z" fill="#fffdf6" />
      <path d="M36 47v11M14 44l6 3m3 1 5 2" />
      <ellipse cx="36" cy="34" rx="17" ry="6" fill="#ffd095" />
      <g stroke="#eb6707" strokeWidth="2.7">
        <path d="M26 22c6-6-5-9 1-15M35 20c7-6-5-10 1-16M44 22c6-6-5-9 1-15" />
      </g>
    </>,
    <>
      <path d="M9 40v5c0 6 12 10 27 10s27-4 27-10v-5" fill="#ff983e" />
      <ellipse cx="36" cy="40" rx="27" ry="10" fill="#ffd3a4" />
      <path fill="#ff973c" d="M12 7h48v9H12z" />
      <path d="M19 16v3h34v-3" />
      <path d="M22 23l-5 12m12-12-3 12m10-12v13m7-13 3 12m4-12 5 12" stroke="#ee6500" strokeWidth="2.7" />
      <path d="m22 42 8 1h12l7-1" />
    </>,
  ],
  print: [
    <>
      <rect x="11" y="11" width="50" height="42" rx="5" fill="#ffe9d1" />
      <circle cx="45" cy="23" r="5" fill="#ff9229" />
      <path d="m11 41 15-16 16 17 8-8 11 11v3q0 5-5 5H16q-5 0-5-5Z" fill="#ffa345" />
      <path d="M8 17V7h10M64 47v10H54" stroke="#ee6600" />
    </>,
    <>
      <path d="M36 5L60 18V46L36 59 12 46V18Z" fill="#ffe7c5" />
      <path d="M36 59V31L60 18V46Z" fill="#ff932e" />
      <path d="m12 18 24 13M12 46l24-13 24 13M36 33V5" strokeDasharray="3 4" />
      <path d="m12 18 24 13" />
      <g fill="#fffaf4">
        <circle cx="36" cy="31" r="3" />
        <circle cx="36" cy="5" r="3" />
        <circle cx="60" cy="18" r="3" />
        <circle cx="12" cy="18" r="3" />
      </g>
    </>,
    <>
      <path d="M16 18H7v39h33v-9" fill="#ff9a36" />
      <path d="M16 12h35v41H16Z" fill="#ffcb87" />
      <path d="M24 5h24l12 12v31H24Z" fill="#fffbf0" />
      <path d="M48 5v12h12" fill="#ffaf5c" />
      <path d="m42 19 10 6v11l-10 6-10-6V25Z" fill="#ff9b38" />
      <path d="m32 25 10 5 10-5M42 30v12" />
    </>,
  ],
};

type StepsProps = { kind: keyof typeof icons; title: string; steps: string[] };

export function ModelSteps({ kind, title, steps }: StepsProps) {
  return (
    <>
      <h3 className="sub">{title}</h3>
      <div className={`series ${kind}`} role="list" aria-label={title}>
        {steps.map((label, i) => (
          <Fragment key={label}>
            {i > 0 && <i aria-hidden="true" />}
            <div role="listitem">
              <svg viewBox="0 0 72 64" fill="none" stroke="#5b3319" strokeLinecap="round"
                strokeLinejoin="round" strokeWidth="1.8" aria-hidden="true">{icons[kind][i]}</svg>
              <b>{label}</b>
            </div>
          </Fragment>
        ))}
      </div>
    </>
  );
}
