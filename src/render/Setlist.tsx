import {useEffect} from 'react'

import {isEmptyHeader, numberSetlist, resolveHeader, songMarkers} from '../lib/setlist'
import type {NumberedSong, SetlistHeader, SetlistValue, SongMarker} from '../lib/types'
import {ensureSetlistStyles} from './styles'

/**
 * Texts the block renders. Defaults are English; pass your own for any language.
 *
 * @public
 */
export interface SetlistLabels {
  markers?: Partial<Record<SongMarker, string>>
  /** Marker text for a cover, given the original artist. */
  coverOf?: (artist: string) => string
  /** Marker text for a guest appearance. */
  withGuest?: (guest: string) => string
  /** Accessible name of the list. */
  setlistOf?: (artist: string) => string
  source?: string
}

const DEFAULT_LABELS: Required<Omit<SetlistLabels, 'markers'>> & {
  markers: Record<SongMarker, string>
} = {
  markers: {
    premiere: 'Live premiere',
    cover: 'Cover',
    acoustic: 'Acoustic',
    snippet: 'Snippet',
    guest: 'With guest',
    aborted: 'Aborted',
  },
  coverOf: (artist) => `Cover: ${artist}`,
  withGuest: (guest) => `With ${guest}`,
  setlistOf: (artist) => `Setlist: ${artist}`,
  source: 'Source',
}

/**
 * Props for {@link Setlist}.
 *
 * @public
 */
export interface SetlistProps {
  /** The `setlistBlock` value from Sanity. */
  value: SetlistValue
  /** Turns a referenced concert document into the header. */
  resolveConcert?: (concert: Record<string, unknown>) => SetlistHeader | undefined
  /** Show artist, date and venue above the songs. Defaults to `true`. */
  showHeader?: boolean
  /** Formats the date of the show. Defaults to the stored string. */
  formatDate?: (date: Date) => string
  /** Element for the artist line. Defaults to `p` — no heading. */
  artistAs?: 'h2' | 'h3' | 'h4' | 'p'
  className?: string
  /** Adds the structural stylesheet to the document. Defaults to `true`. */
  injectStyles?: boolean
  labels?: SetlistLabels
}

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/

function formatShowDate(date: string | undefined, formatDate?: (date: Date) => string): string {
  const raw = (date ?? '').trim()
  if (!raw || !formatDate || !ISO_DATE.test(raw)) return raw

  const parsed = new Date(`${raw}T00:00:00Z`)
  return Number.isNaN(parsed.getTime()) ? raw : formatDate(parsed)
}

function markerTexts(song: NumberedSong, labels: typeof DEFAULT_LABELS): string[] {
  const markers = songMarkers(song)
  const coverOf = (song.coverOf ?? '').trim()
  const guest = (song.guest ?? '').trim()

  return markers.map((marker) => {
    // The extra fields make two markers more specific than their label.
    if (marker === 'cover' && coverOf) return labels.coverOf(coverOf)
    if (marker === 'guest' && guest) return labels.withGuest(guest)
    return labels.markers[marker]
  })
}

/**
 * Renders a setlist: the songs of the evening in columns, encores as their own
 * section, numbered straight through so the count keeps running.
 *
 * The stylesheet only handles structure — colours and fonts come from your
 * design. Every song carries `data-markers`, so badges or symbols are a matter
 * of your own CSS.
 *
 * @public
 */
export function Setlist(props: SetlistProps): React.JSX.Element | null {
  const {
    value,
    resolveConcert,
    showHeader = true,
    formatDate,
    artistAs: Artist = 'p',
    className,
    injectStyles = true,
  } = props

  useEffect(() => {
    if (injectStyles) ensureSetlistStyles()
  }, [injectStyles])

  const labels = {
    ...DEFAULT_LABELS,
    ...props.labels,
    markers: {...DEFAULT_LABELS.markers, ...props.labels?.markers},
  }

  const sections = numberSetlist(value?.sections)
  if (sections.length === 0) return null

  const header = resolveHeader(value, resolveConcert)
  const showDate = formatShowDate(header.date, formatDate)
  const facts = [header.venue, header.city, showDate].filter(Boolean)
  const sourceUrl = (value?.sourceUrl ?? '').trim()

  return (
    <section
      className={className ? `sgn-setlist ${className}` : 'sgn-setlist'}
      aria-label={header.artist ? labels.setlistOf(header.artist) : undefined}
    >
      {showHeader && !isEmptyHeader(header) && (
        <header className="sgn-setlist__header">
          {header.artist && <Artist className="sgn-setlist__artist">{header.artist}</Artist>}
          {facts.length > 0 && (
            <p className="sgn-setlist__facts">
              {facts.map((fact) => (
                <span className="sgn-setlist__fact" key={fact}>
                  {fact}
                </span>
              ))}
            </p>
          )}
        </header>
      )}

      {sections.map((section) => (
        <div className="sgn-setlist__section" key={section.key}>
          {section.title && <p className="sgn-setlist__section-title">{section.title}</p>}

          <ol className="sgn-setlist__songs">
            {section.songs.map((song) => {
              const markers = songMarkers(song)
              const texts = markerTexts(song, labels)
              const note = (song.note ?? '').trim()

              return (
                <li
                  className="sgn-setlist__song"
                  key={song._key ?? song.number}
                  value={song.number}
                  data-markers={markers.length > 0 ? markers.join(' ') : undefined}
                >
                  <span className="sgn-setlist__number">{song.number}.</span>
                  <span className="sgn-setlist__title">
                    {song.title}
                    {texts.length > 0 && (
                      <span className="sgn-setlist__markers">
                        {' '}
                        {texts.map((text) => (
                          <span className="sgn-setlist__marker" key={text}>
                            {text}
                          </span>
                        ))}
                      </span>
                    )}
                    {note && <span className="sgn-setlist__note"> {note}</span>}
                  </span>
                </li>
              )
            })}
          </ol>
        </div>
      ))}

      {sourceUrl && (
        <p className="sgn-setlist__footer">
          <a
            className="sgn-setlist__link"
            href={sourceUrl}
            rel="noreferrer noopener"
            target="_blank"
          >
            {labels.source}
          </a>
        </p>
      )}
    </section>
  )
}
