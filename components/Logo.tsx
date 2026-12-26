import { wordmark } from "./wordmark";

/** Official logo. Swap the paths here when the client sends their vector file. */
export function Logo({ title, markOnly, intro }: { title?: string; markOnly?: boolean; intro?: boolean }) {
  return (
    <svg viewBox={markOnly ? "37 119 313 274" : "37 119 1015 274"} className="block h-auto w-full overflow-visible" {...(title ? { role: "img", "aria-label": title } : { "aria-hidden": true })}>
      <g fill="#6CAF46" fillRule="evenodd">
        <path className="logo-a" d="M103.5 119.5 195 184.5 129 276 37.5 209.5Z" />
        <path className="logo-b" d="M129.5 281.5 194.5 327.5 148 392.5 83.5 346Z" />
        <g className="logo-c">
          <path d="M203.5 183.5H349V329H203.5ZM221.5 201.5V311H331V201.5Z" />
          <path d="M243.5 223.5H309V290H243.5ZM262 242V272H291V242Z" />
          {intro && <IntroCuts />}
        </g>
      </g>
      {intro && <path className="intro-line" pathLength={1} d="M199.3 180.5 131.8 278.8 199.3 326.4Z" />}
      {!markOnly && (
        <g clipPath={intro ? "url(#wordmark-window)" : undefined}>
          {intro && <clipPath id="wordmark-window"><path d="M352 100H1100V420H352Z" /></clipPath>}
          <path className="logo-word" fill="#434247" d={wordmark} />
        </g>
      )}
    </svg>
  );
}

/** Only shown during the intro: a solid square, and the white cuts that open it into frames. */
const IntroCuts = () => (
  <g className="intro-cuts">
    <path d="M204 184H348.5V328.5H204Z" />
    <path className="intro-ring" pathLength={1} d="M232.5 212.5H320V300.5H232.5Z" />
    <path className="intro-hole" fill="#fff" d="M262 242H291V272H262Z" />
  </g>
);
