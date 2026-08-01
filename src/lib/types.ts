/**
 * What made a song stand out that night.
 *
 * @public
 */
export type SongMarker = 'premiere' | 'cover' | 'acoustic' | 'aborted' | 'guest' | 'snippet'

/**
 * One song in a setlist.
 *
 * @public
 */
export interface SetlistSong {
  _key?: string
  _type?: string
  title?: string
  /** Fixed markers, e.g. a live premiere or a cover version. */
  markers?: SongMarker[]
  /** Original artist, when the song is a cover. */
  coverOf?: string
  /** Guest on stage for this song. */
  guest?: string
  /** Anything the fixed markers do not capture. */
  note?: string
}

/**
 * A part of the evening: the main set, an encore, an acoustic block.
 *
 * @public
 */
export interface SetlistSection {
  _key?: string
  _type?: string
  /** Heading above the songs, e.g. `Encore`. */
  title?: string
  songs?: SetlistSong[]
}

/**
 * The value stored by this plugin's `setlistBlock` object type.
 *
 * @public
 */
export interface SetlistValue {
  _type?: string
  _key?: string
  /** Dereferenced concert document, when the Studio is configured for one. */
  concert?: Record<string, unknown> | null
  artist?: string
  /** Date of the show, `YYYY-MM-DD`. */
  date?: string
  venue?: string
  city?: string
  sections?: SetlistSection[]
  /** Where the setlist came from, e.g. a setlist database. */
  sourceUrl?: string
}

/**
 * A song after numbering, ready to render.
 *
 * @public
 */
export interface NumberedSong extends SetlistSong {
  /** Position across the whole setlist, encores included. */
  number: number
}

/**
 * A section after numbering.
 *
 * @public
 */
export interface NumberedSection {
  key: string
  title?: string
  songs: NumberedSong[]
}

/**
 * The header of a setlist, after merging reference and text fields.
 *
 * @public
 */
export interface SetlistHeader {
  artist?: string
  date?: string
  venue?: string
  city?: string
}
