/**
 * Framework-side entry point: the React renderer for setlists. This entry does
 * not import `sanity`, so it can be used in a Next.js, Remix or Astro app
 * without pulling the Studio into the bundle.
 *
 * ```ts
 * import {Setlist} from 'sanity-plugin-sgntech-setlist/render'
 * ```
 *
 * @packageDocumentation
 */

export {Setlist, type SetlistLabels, type SetlistProps} from './render/Setlist'
export {
  createSetlistPortableTextComponents,
  SetlistBlock,
  setlistPortableTextComponents,
} from './render/portableText'
export {ensureSetlistStyles, setlistStyles} from './render/styles'
export {
  isEmptyHeader,
  numberSetlist,
  resolveHeader,
  songCount,
  songMarkers,
  SONG_MARKERS,
  usableSongs,
} from './lib/setlist'
export type {
  NumberedSection,
  NumberedSong,
  SetlistHeader,
  SetlistSection,
  SetlistSong,
  SetlistValue,
  SongMarker,
} from './lib/types'
