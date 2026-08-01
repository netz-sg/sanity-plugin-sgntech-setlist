/**
 * Structural CSS for the setlist: the multi-column song list and the header.
 *
 * The songs flow in columns — down the first, then the second — the way a
 * printed setlist reads. No colours, no fonts; every value worth changing is a
 * custom property, every selector a single class.
 *
 * @public
 */
export const setlistStyles = `
/* Defaults live at the point of use, not as declarations on .sgn-setlist —
   a variable declared here would beat the same variable set on an ancestor,
   so wrapping the block in a themed container would silently do nothing. */
.sgn-setlist {
  margin: 0;
  color: inherit;
  font: inherit;
}

.sgn-setlist__header {
  margin: 0 0 var(--sgn-setlist-section-gap, 1.25rem);
}

.sgn-setlist__artist {
  margin: 0;
}

.sgn-setlist__facts {
  margin: 0;
  font-size: var(--sgn-setlist-meta-size, 0.875em);
  opacity: var(--sgn-setlist-meta-opacity, 0.7);
}

.sgn-setlist__fact + .sgn-setlist__fact::before {
  content: ' · ';
}

.sgn-setlist__section + .sgn-setlist__section {
  margin-top: var(--sgn-setlist-section-gap, 1.25rem);
}

.sgn-setlist__section-title {
  margin: 0 0 var(--sgn-setlist-row-gap, 0.35rem);
  font-size: var(--sgn-setlist-meta-size, 0.875em);
  opacity: var(--sgn-setlist-meta-opacity, 0.7);
}

/* The columns are the point: songs read top to bottom, then the next column.
   Below the breakpoint the browser falls back to a single column on its own,
   because column-width wins over column-count when space runs out. */
.sgn-setlist__songs {
  margin: 0;
  padding: 0;
  list-style: none;
  columns: var(--sgn-setlist-columns, 2) var(--sgn-setlist-column-width, 16rem);
  column-gap: var(--sgn-setlist-column-gap, 2rem);
}

.sgn-setlist__song {
  display: flex;
  align-items: baseline;
  gap: 0.4em;
  margin-bottom: var(--sgn-setlist-row-gap, 0.35rem);
  /* Keeps a song from being torn apart across two columns. */
  break-inside: avoid;
  page-break-inside: avoid;
}

.sgn-setlist__number {
  flex: none;
  min-width: var(--sgn-setlist-number-width, 2.2em);
  text-align: right;
  font-variant-numeric: tabular-nums;
  opacity: var(--sgn-setlist-meta-opacity, 0.7);
}

.sgn-setlist__title {
  min-width: 0;
  overflow-wrap: anywhere;
}

.sgn-setlist__markers {
  font-size: var(--sgn-setlist-meta-size, 0.875em);
  opacity: var(--sgn-setlist-meta-opacity, 0.7);
}

.sgn-setlist__marker + .sgn-setlist__marker::before {
  content: ' · ';
}

.sgn-setlist__note {
  font-size: var(--sgn-setlist-meta-size, 0.875em);
  opacity: var(--sgn-setlist-meta-opacity, 0.7);
}

.sgn-setlist__footer {
  margin-top: var(--sgn-setlist-section-gap, 1.25rem);
  font-size: var(--sgn-setlist-meta-size, 0.875em);
  opacity: var(--sgn-setlist-meta-opacity, 0.7);
}

.sgn-setlist__link {
  color: inherit;
}
`

const STYLE_ELEMENT_ID = 'sgn-setlist-styles'

/**
 * Adds {@link setlistStyles} to the document once. Called automatically unless
 * you pass `injectStyles={false}` and ship the CSS yourself.
 *
 * @public
 */
export function ensureSetlistStyles(): void {
  if (typeof document === 'undefined') return
  if (document.getElementById(STYLE_ELEMENT_ID)) return

  const style = document.createElement('style')
  style.id = STYLE_ELEMENT_ID
  style.textContent = setlistStyles
  document.head.appendChild(style)
}
