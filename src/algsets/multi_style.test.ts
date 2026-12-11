// @vitest-environment node
import { expect, it } from 'vitest'
import { puzzles } from 'cubing/puzzles'
import type { KPattern } from 'cubing/kpuzzle'
import { DEFAULT_CORNER_BUFFER_ORDER, DEFAULT_EDGE_BUFFER_ORDER, SPEFFZ } from './commutators'
import { buildTree, flattenLeaves } from './tree'
import { corner4Style, corner4Style2GenF2Ls, edge5Style4Mover, edge5Style6Mover } from './multi_style'
import { makeScramble } from '@/helpers/scramble_utils'

const deps = { bufferOrder: DEFAULT_CORNER_BUFFER_ORDER, edgeBufferOrder: DEFAULT_EDGE_BUFFER_ORDER }

// Sticker order in cubing.js's 3x3x3 pattern orbits.
const homes = {
  CORNERS: [
    ['UFR', 'FUR', 'RUF'], ['UBR', 'RUB', 'BUR'], ['UBL', 'BUL', 'LUB'], ['UFL', 'LUF', 'FUL'],
    ['DFR', 'RDF', 'FDR'], ['DFL', 'FDL', 'LDF'], ['DBL', 'LDB', 'BDL'], ['DBR', 'BDR', 'RDB'],
  ],
  EDGES: ['UF', 'UR', 'UB', 'UL', 'DF', 'DR', 'DB', 'DL', 'FR', 'FL', 'BR', 'BL']
    .map(sticker => [sticker, sticker[1] + sticker[0]]),
}
const nextCornerSticker = new Map(homes.CORNERS.flatMap(stickers =>
  stickers.map((sticker, i) => [sticker, stickers[(i + 1) % 3]] as const)))

const expectedPermutation = (cycles: string[][]): Map<string, string> =>
  new Map(cycles.flatMap(cycle => cycle.map((sticker, i) => [cycle[(i + 1) % cycle.length], sticker] as const)))

function matches(pattern: KPattern, orbit: keyof typeof homes, cycles: string[][]): boolean {
  const home = homes[orbit]
  const data = pattern.patternData[orbit]
  const expected = expectedPermutation(cycles)
  return home.every((stickers, pos) => stickers.every((sticker, slot) =>
    home[data.pieces[pos]][(slot + data.orientation[pos]) % stickers.length] === (expected.get(sticker) ?? sticker)))
}

it.each([
  { set: corner4Style, count: 162, length: 4, groups: 9 },
  { set: corner4Style2GenF2Ls, count: 14, length: 4, groups: 8 },
  { set: edge5Style4Mover, count: 96, length: 5, groups: 12 },
  { set: edge5Style6Mover, count: 1728, length: 5, groups: 12 },
])('loads all $set.id cases and verifies their labelled sticker cycles', async ({ set, count, length, groups }) => {
  const cases = set.derive(await set.load(), deps)
  const tree = buildTree(cases, set.levels)
  const corner = length === 4
  expect(tree).toHaveLength(groups)
  expect(flattenLeaves(tree)).toHaveLength(count * (corner ? 1 : 5))
  expect(new Set(cases.map(c => c.id)).size).toBe(cases.length)

  const solved = (await puzzles['3x3x3'].kpuzzle()).defaultPattern()
  const bad: string[] = []
  for (const c of cases) {
    const cycle = c.id.split(' ')
    if (corner) expect(c.path[0]).toBe(cycle[1])
    const next = (sticker: string) => nextCornerSticker.get(sticker)!
    const cornerCycles = corner ? [cycle, cycle.map(next), cycle.map(s => next(next(s)))] : []
    const edgeCycles = corner ? [['UF', 'UR'], ['FU', 'RU']]
      : [cycle, cycle.map(s => s[1] + s[0])]
    const scrambled = solved.applyAlg(makeScramble(c))
    for (const alg of c.algs) {
      const pattern = solved.applyAlg(alg)
      if (!matches(pattern, 'CORNERS', cornerCycles) || !matches(pattern, 'EDGES', edgeCycles) ||
          !scrambled.applyAlg(alg).isIdentical(solved)) bad.push(c.id + ': ' + alg)
    }
  }
  expect(bad.slice(0, 10)).toEqual([])
})

it('keeps the existing ZBLL & PLL case IDs when grouping by the first letter', async () => {
  const cases = corner4Style.derive(await corner4Style.load(), deps)
  const abd = cases.find(c => corner4Style.caseLabel(c, s => SPEFFZ[s]) === 'ABD')
  expect(abd).toMatchObject({ id: 'UFR UBL UBR UFL', path: ['UBL', 'UBL·UBR·UFL'] })
  expect(corner4Style.levels[0].display('UBL', { toLetter: () => 'Z' }).primary).toBe('Z')
})

it('preserves the four-move UF index and displays custom letters', async () => {
  const cases = edge5Style4Mover.derive(await edge5Style4Mover.load(), deps)
  const uf = cases.filter(c => c.path[0] === 'UF')
  expect(uf).toHaveLength(40)
  const first = uf[0]
  expect(edge5Style4Mover.caseLabel(first, sticker => SPEFFZ[sticker])).toBe('BEWQ')
  expect(first.algs).toEqual(["M U M' U'"])
  expect(edge5Style4Mover.caseLabel(first, sticker => sticker === 'UR' ? 'Z' : SPEFFZ[sticker])).toBe('ZEWQ')
})
