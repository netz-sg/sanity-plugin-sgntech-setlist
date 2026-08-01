/**
 * Numbered-list glyph, drawn to match the stroke weight of `@sanity/icons`.
 */
export function SetlistIcon(): React.JSX.Element {
  return (
    <svg
      width="1em"
      height="1em"
      viewBox="0 0 25 25"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.2"
      strokeLinecap="round"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      data-sanity-icon="setlist"
    >
      <path d="M10 7.5h10M10 12.5h10M10 17.5h7" />
      <path d="M5 6.5l1.4-.8v3.2M4.6 13.2c.2-.9 2.2-1 2.2.1 0 .8-1.9 1.4-2.2 2.4h2.4" />
    </svg>
  )
}
