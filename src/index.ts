import {definePlugin} from 'sanity'

import {
  createSectionType,
  createSetlistBlockType,
  createSongType,
  type SetlistTypeOptions,
} from './schema/setlistBlock'

/**
 * Configuration for {@link setlist}.
 *
 * @public
 */
export type SetlistConfig = SetlistTypeOptions

/**
 * Adds a `setlistBlock` to Sanity Studio: the songs of an evening, grouped into
 * main set and encores, with markers for what made a song stand out — a live
 * premiere, a cover, an acoustic version, a song cut short.
 *
 * Numbers are never stored. They are counted across all sections when
 * rendering, so the first encore song continues the count instead of starting
 * over, and inserting a song renumbers everything below it.
 *
 * ```ts
 * import {defineArrayMember, defineConfig, defineField} from 'sanity'
 * import {setlist} from 'sanity-plugin-sgntech-setlist'
 *
 * export default defineConfig({
 *   plugins: [setlist()],
 *   schema: {
 *     types: [
 *       {
 *         type: 'document',
 *         name: 'concertReport',
 *         fields: [
 *           defineField({
 *             type: 'array',
 *             name: 'body',
 *             of: [defineArrayMember({type: 'block'}), defineArrayMember({type: 'setlistBlock'})],
 *           }),
 *         ],
 *       },
 *     ],
 *   },
 * })
 * ```
 *
 * @public
 */
export const setlist = definePlugin<SetlistConfig | void>((config) => {
  const options = config || {}
  const songType = options.songType ?? 'setlistSong'
  const sectionType = options.sectionType ?? 'setlistSection'

  return {
    name: 'sanity-plugin-sgntech-setlist',
    schema: {
      types: [
        createSongType(songType),
        createSectionType(sectionType, songType),
        createSetlistBlockType({...options, songType, sectionType}),
      ],
    },
  }
})

export {
  createSectionType,
  createSetlistBlockType,
  createSongType,
  type SetlistTypeOptions,
} from './schema/setlistBlock'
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
