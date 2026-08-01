import {describe, expect, it} from 'vitest'

import {
  isEmptyHeader,
  numberSetlist,
  resolveHeader,
  songCount,
  songMarkers,
  usableSongs,
} from './setlist'
import type {SetlistSection} from './types'

const sections: SetlistSection[] = [
  {
    _key: 's1',
    title: 'Main set',
    songs: [
      {_key: 'a', title: 'Armee der Tristen'},
      {_key: 'b', title: 'Zeit'},
      {_key: 'c', title: 'Links 2-3-4'},
    ],
  },
  {
    _key: 's2',
    title: 'Encore',
    songs: [
      {_key: 'd', title: 'Engel'},
      {_key: 'e', title: 'Sonne'},
    ],
  },
]

describe('numberSetlist', () => {
  it('counts straight through the encore instead of starting over', () => {
    const numbered = numberSetlist(sections)
    expect(numbered.map((section) => section.songs.map((song) => song.number))).toEqual([
      [1, 2, 3],
      [4, 5],
    ])
  })

  it('renumbers when a song is inserted — nothing is stored', () => {
    const withInsert: SetlistSection[] = [
      {...sections[0], songs: [{_key: 'x', title: 'Intro'}, ...(sections[0].songs ?? [])]},
      sections[1],
    ]
    const numbered = numberSetlist(withInsert)
    expect(numbered[1].songs[0]).toMatchObject({title: 'Engel', number: 5})
  })

  it('skips songs without a title, so they take no number', () => {
    const messy: SetlistSection[] = [
      {_key: 's', songs: [{title: 'Real'}, {title: '   '}, {}, {title: 'Also real'}]},
    ]
    expect(numberSetlist(messy)[0].songs.map((song) => song.number)).toEqual([1, 2])
  })

  it('drops sections that ended up empty, heading included', () => {
    const withEmpty: SetlistSection[] = [
      {_key: 'a', title: 'Main set', songs: [{title: 'One'}]},
      {_key: 'b', title: 'Encore', songs: []},
      {_key: 'c', title: 'Encore 2', songs: [{title: 'Two'}]},
    ]
    const numbered = numberSetlist(withEmpty)
    expect(numbered.map((section) => section.title)).toEqual(['Main set', 'Encore 2'])
    expect(numbered[1].songs[0].number).toBe(2)
  })

  it('survives empty input', () => {
    expect(numberSetlist(undefined)).toEqual([])
    expect(numberSetlist([])).toEqual([])
  })
})

describe('songCount', () => {
  it('counts the whole evening', () => {
    expect(songCount(sections)).toBe(5)
    expect(songCount(undefined)).toBe(0)
  })
})

describe('usableSongs', () => {
  it('keeps only titled songs', () => {
    expect(usableSongs([{title: 'A'}, {title: ' '}, {}]).length).toBe(1)
    expect(usableSongs(undefined)).toEqual([])
  })
})

describe('songMarkers', () => {
  it('keeps known markers in the stored order', () => {
    expect(songMarkers({title: 'X', markers: ['cover', 'acoustic']})).toEqual(['cover', 'acoustic'])
  })

  it('drops values a schema change left behind', () => {
    const stored = JSON.parse('{"markers": ["cover", "yodelled", "premiere"]}')
    expect(songMarkers({title: 'X', ...stored})).toEqual(['cover', 'premiere'])
  })

  it('survives songs without markers', () => {
    expect(songMarkers({title: 'X'})).toEqual([])
    expect(songMarkers(undefined)).toEqual([])
  })
})

describe('resolveHeader', () => {
  it('prefers the resolved concert document', () => {
    const header = resolveHeader(
      {artist: 'Typed', venue: 'Typed venue', concert: {_id: 'c1'}},
      () => ({artist: 'Referenced', venue: 'Waldbühne', city: 'Berlin', date: '2026-07-15'}),
    )
    expect(header).toEqual({
      artist: 'Referenced',
      venue: 'Waldbühne',
      city: 'Berlin',
      date: '2026-07-15',
    })
  })

  it('fills gaps the reference leaves open with the typed values', () => {
    const header = resolveHeader({city: 'Berlin', concert: {_id: 'c1'}}, () => ({
      artist: 'Referenced',
    }))
    expect(header).toMatchObject({artist: 'Referenced', city: 'Berlin'})
  })

  it('reads plain fields off the document when no resolver is given', () => {
    const header = resolveHeader({concert: {title: 'Rammstein', venue: 'Waldbühne'}})
    expect(header).toMatchObject({artist: 'Rammstein', venue: 'Waldbühne'})
  })

  it('works without any reference at all', () => {
    expect(resolveHeader({artist: ' Rammstein '})).toMatchObject({artist: 'Rammstein'})
    expect(resolveHeader(undefined)).toEqual({
      artist: undefined,
      date: undefined,
      venue: undefined,
      city: undefined,
    })
  })
})

describe('isEmptyHeader', () => {
  it('knows when there is nothing to show', () => {
    expect(isEmptyHeader({})).toBe(true)
    expect(isEmptyHeader({city: 'Berlin'})).toBe(false)
  })
})
