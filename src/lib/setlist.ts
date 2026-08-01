import type {
  NumberedSection,
  NumberedSong,
  SetlistHeader,
  SetlistSection,
  SetlistSong,
  SetlistValue,
  SongMarker,
} from './types'

/**
 * The markers offered in the Studio, in the order they are shown.
 *
 * @public
 */
export const SONG_MARKERS: {value: SongMarker; title: string}[] = [
  {value: 'premiere', title: 'Live premiere'},
  {value: 'cover', title: 'Cover version'},
  {value: 'acoustic', title: 'Acoustic'},
  {value: 'snippet', title: 'Snippet only'},
  {value: 'guest', title: 'With a guest'},
  {value: 'aborted', title: 'Aborted'},
]

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function stringOf(source: unknown, key: string): string {
  if (!isRecord(source)) return ''
  const value = source[key]
  return typeof value === 'string' ? value.trim() : ''
}

/**
 * Keeps songs that have a title. Empty rows are what an editor leaves behind
 * after deleting one, and they would otherwise take a number.
 *
 * @public
 */
export function usableSongs(songs: SetlistSong[] | undefined): SetlistSong[] {
  if (!Array.isArray(songs)) return []
  return songs.filter((song) => Boolean(song?.title?.trim()))
}

/**
 * The markers of a song, without unknown values a schema change may have left
 * behind.
 *
 * @public
 */
export function songMarkers(song: SetlistSong | undefined): SongMarker[] {
  if (!Array.isArray(song?.markers)) return []
  return song.markers.filter((marker): marker is SongMarker =>
    SONG_MARKERS.some((entry) => entry.value === marker),
  )
}

/**
 * Numbers a whole setlist in one pass: the count runs across sections, so the
 * first encore song continues where the main set stopped instead of starting at
 * one again. Nothing is stored — inserting a song renumbers everything below it.
 *
 * @public
 */
export function numberSetlist(sections: SetlistSection[] | undefined): NumberedSection[] {
  if (!Array.isArray(sections)) return []

  let position = 0
  const numbered: NumberedSection[] = []

  sections.forEach((section, sectionIndex) => {
    const songs = usableSongs(section?.songs).map<NumberedSong>((song) =>
      Object.assign({}, song, {number: (position += 1)}),
    )

    // A section without songs has nothing to show, not even its heading.
    if (songs.length === 0) return

    numbered.push({
      key: section?._key ?? `section-${sectionIndex}`,
      title: section?.title?.trim() || undefined,
      songs,
    })
  })

  return numbered
}

/**
 * How many songs the evening had, encores included.
 *
 * @public
 */
export function songCount(sections: SetlistSection[] | undefined): number {
  return numberSetlist(sections).reduce((total, section) => total + section.songs.length, 0)
}

/**
 * Merges the referenced concert document and the text fields into the header.
 * The reference wins; typed values fill the gaps.
 *
 * @public
 */
export function resolveHeader(
  value: SetlistValue | undefined,
  resolveConcert?: (concert: Record<string, unknown>) => SetlistHeader | undefined,
): SetlistHeader {
  const referenced = value?.concert ? resolveConcert?.(value.concert) : undefined
  const fallbackArtist = stringOf(value?.concert, 'artist') || stringOf(value?.concert, 'title')

  const pick = (fromReference: string | undefined, typed: string | undefined, backup = '') =>
    (fromReference ?? '').trim() || (typed ?? '').trim() || backup || undefined

  return {
    artist: pick(referenced?.artist, value?.artist, fallbackArtist),
    date: pick(referenced?.date, value?.date, stringOf(value?.concert, 'date')),
    venue: pick(referenced?.venue, value?.venue, stringOf(value?.concert, 'venue')),
    city: pick(referenced?.city, value?.city, stringOf(value?.concert, 'city')),
  }
}

/**
 * True when the header holds nothing worth rendering.
 *
 * @public
 */
export function isEmptyHeader(header: SetlistHeader): boolean {
  return !header.artist && !header.date && !header.venue && !header.city
}
