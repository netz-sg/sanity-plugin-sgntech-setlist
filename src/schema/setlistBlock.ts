import {defineArrayMember, defineField, defineType} from 'sanity'

import {SetlistIcon} from '../components/SetlistIcon'
import {SONG_MARKERS} from '../lib/setlist'

function isRecord(source: unknown): source is Record<string, unknown> {
  return typeof source === 'object' && source !== null
}

function stringField(source: unknown, key: string): string {
  if (!isRecord(source)) return ''
  const value = source[key]
  return typeof value === 'string' ? value.trim() : ''
}

function arrayField(source: unknown, key: string): unknown[] {
  if (!isRecord(source)) return []
  const value = source[key]
  return Array.isArray(value) ? value : []
}

/**
 * Options for the setlist schema types.
 *
 * @public
 */
export interface SetlistTypeOptions {
  /** Object type name for the block. Defaults to `setlistBlock`. */
  name?: string
  /** Label in the editor's insert menu. Defaults to `Setlist`. */
  title?: string
  /** Object type name for a section. Defaults to `setlistSection`. */
  sectionType?: string
  /** Object type name for a song. Defaults to `setlistSong`. */
  songType?: string
  /** Document type of your own concert records. Adds a reference field when set. */
  concertType?: string
  /** Offer the header fields. Defaults to `true`. */
  allowHeader?: boolean
}

/**
 * Creates the object type for a single song.
 *
 * @public
 */
export function createSongType(name = 'setlistSong') {
  return defineType({
    name,
    title: 'Song',
    type: 'object',
    fields: [
      defineField({
        name: 'title',
        title: 'Title',
        type: 'string',
        validation: (rule) => rule.required(),
      }),
      defineField({
        name: 'markers',
        title: 'What made it stand out',
        type: 'array',
        of: [defineArrayMember({type: 'string'})],
        options: {
          list: SONG_MARKERS.map((marker) => ({title: marker.title, value: marker.value})),
          layout: 'grid',
        },
      }),
      defineField({
        name: 'coverOf',
        title: 'Original artist',
        description: 'Shown instead of the plain "Cover" marker.',
        type: 'string',
        hidden: ({parent}) => !arrayField(parent, 'markers').includes('cover'),
      }),
      defineField({
        name: 'guest',
        title: 'Guest',
        description: 'Who joined on stage for this song.',
        type: 'string',
        hidden: ({parent}) => !arrayField(parent, 'markers').includes('guest'),
      }),
      defineField({
        name: 'note',
        title: 'Note',
        description: 'Anything the markers do not cover, e.g. why the song was cut short.',
        type: 'string',
      }),
    ],
    preview: {
      select: {title: 'title', markers: 'markers', note: 'note'},
      prepare(selection) {
        const markers = Array.isArray(selection.markers) ? selection.markers : []
        return {
          title: typeof selection.title === 'string' ? selection.title : 'Song',
          subtitle: [markers.join(' · '), selection.note].filter(Boolean).join(' — '),
        }
      },
    },
  })
}

/**
 * Creates the object type for a section of the evening.
 *
 * @public
 */
export function createSectionType(name = 'setlistSection', songType = 'setlistSong') {
  return defineType({
    name,
    title: 'Section',
    type: 'object',
    fields: [
      defineField({
        name: 'title',
        title: 'Heading',
        description: 'e.g. Main set, Encore, Acoustic set. Leave empty for no heading.',
        type: 'string',
      }),
      defineField({
        name: 'songs',
        title: 'Songs',
        type: 'array',
        of: [defineArrayMember({type: songType})],
        validation: (rule) => rule.min(1).error('A section needs at least one song'),
      }),
    ],
    preview: {
      select: {title: 'title', songs: 'songs'},
      prepare(selection) {
        const songs = Array.isArray(selection.songs) ? selection.songs : []
        return {
          title:
            typeof selection.title === 'string' && selection.title ? selection.title : 'Section',
          subtitle: `${songs.length} song${songs.length === 1 ? '' : 's'}`,
        }
      },
    },
  })
}

/**
 * Creates the `setlistBlock`: the songs of an evening, grouped into sections and
 * numbered straight through when rendered.
 *
 * @public
 */
export function createSetlistBlockType(options: SetlistTypeOptions = {}) {
  const {
    name = 'setlistBlock',
    title = 'Setlist',
    sectionType = 'setlistSection',
    concertType,
    allowHeader = true,
  } = options

  const headerFields = allowHeader
    ? [
        ...(concertType
          ? [
              defineField({
                name: 'concert',
                title: 'Concert',
                description: 'Pick the show — its data fills the header.',
                type: 'reference',
                to: [{type: concertType}],
              }),
            ]
          : []),
        defineField({name: 'artist', title: 'Artist', type: 'string'}),
        defineField({
          name: 'date',
          title: 'Date of the show',
          type: 'date',
          options: {dateFormat: 'YYYY-MM-DD'},
        }),
        defineField({name: 'venue', title: 'Venue', type: 'string'}),
        defineField({name: 'city', title: 'City', type: 'string'}),
      ]
    : []

  return defineType({
    name,
    title,
    type: 'object',
    icon: SetlistIcon,
    fields: [
      ...headerFields,
      defineField({
        name: 'sections',
        title: 'Sections',
        description: 'Main set, encores, an acoustic block — each with its own songs.',
        type: 'array',
        of: [defineArrayMember({type: sectionType})],
        validation: (rule) => rule.min(1).error('A setlist needs at least one section'),
      }),
      defineField({
        name: 'sourceUrl',
        title: 'Source',
        description: 'Where the setlist came from, e.g. a setlist database.',
        type: 'url',
        validation: (rule) => rule.uri({scheme: ['http', 'https']}),
      }),
    ],
    preview: {
      select: {
        artist: 'artist',
        refArtist: 'concert.artist',
        refTitle: 'concert.title',
        date: 'date',
        venue: 'venue',
        sections: 'sections',
      },
      prepare(selection) {
        const sections = Array.isArray(selection.sections) ? selection.sections : []
        const songs = sections.reduce(
          (total: number, section: unknown) => total + arrayField(section, 'songs').length,
          0,
        )
        const artist =
          stringField(selection, 'refArtist') ||
          stringField(selection, 'refTitle') ||
          stringField(selection, 'artist')
        const facts = [
          stringField(selection, 'venue'),
          stringField(selection, 'date'),
          `${songs} song${songs === 1 ? '' : 's'}`,
        ].filter(Boolean)

        return {
          title: artist ? `Setlist — ${artist}` : 'Setlist',
          subtitle: facts.join(' · '),
          media: SetlistIcon,
        }
      },
    },
  })
}
