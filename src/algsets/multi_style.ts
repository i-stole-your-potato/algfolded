import type { AlgCase, Algset, AlgsetLevel } from '@/algsets/types'
import type { ToLetter } from '@/helpers/helpers'
import { DEFAULT_EDGE_BUFFER_ORDER, SPEFFZ } from '@/algsets/commutators'
import { parseRaw } from '@/algsets/load_json'

const SEP = '·'
const stickersByLetter = (length: number) => new Map(
  Object.entries(SPEFFZ).filter(([sticker]) => sticker.length === length)
    .map(([sticker, letter]) => [letter, sticker]),
)
const corners = stickersByLetter(3)
const edges = stickersByLetter(2)
const decode = (memo: string, stickers: Map<string, string>): string[] =>
  Array.from(memo, letter => stickers.get(letter)!)

const lettersOf = (segment: string, toLetter: ToLetter): string =>
  segment.split(SEP).map(toLetter).join('')

const levels: AlgsetLevel[] = [
  { id: 'buffer', display: (v, ctx) => ({ primary: v, secondary: ctx.toLetter(v) }) },
  { id: 'case', display: (v, ctx) => ({ primary: lettersOf(v, ctx.toLetter) }) },
]

const cycleCase = (cycle: string[], algs: string[], group = cycle[0]): AlgCase => ({
  id: cycle.join(' '),
  path: [group, cycle.slice(1).join(SEP)],
  algs,
  scrambles: [], // makeScramble() uses the inverse of the first algorithm.
})

const caseDisplay = {
  usesLetterScheme: true,
  levels,
  caseLabel: (c: AlgCase, toLetter: ToLetter) => lettersOf(c.path[1], toLetter),
  caseSecondary: (c: AlgCase) => c.id.replaceAll(' ', '-'),
}

const cornerCase = (memo: string, alg: string): AlgCase => {
  const targets = decode(memo, corners)
  return cycleCase(['UFR', ...targets], [alg.trim()], targets[0])
}

const corner4Display = {
  ...caseDisplay,
  levels: [
    { id: 'firstLetter', display: (v, ctx) => ({ primary: ctx.toLetter(v) }) },
    levels[1],
  ] satisfies AlgsetLevel[],
  caseSecondary: (c: AlgCase) => c.id.replaceAll(' ', '-') + ' · UF↔UR',
  statsGroupFilter: true,
}

export const corner4Style: Algset = {
  ...corner4Display,
  id: 'corner4Style',
  name: 'algset.corner4Style',
  load: () => import('../../corner_4style_UF-UR_Speffz.txt?raw').then(m => m.default),
  derive: (raw) => Array.from((raw as string).matchAll(/^([A-X]{3}) +\|[^|\r\n]+\| *([^\r\n]+)$/gm),
    ([, memo, alg]) => cornerCase(memo, alg)),
}

export const corner4Style2GenF2Ls: Algset = {
  ...corner4Display,
  id: 'corner4Style2GenF2Ls',
  name: 'algset.corner4Style2GenF2Ls',
  load: () => import('@/assets/corner_4style_2gen_f2ls.json?raw')
    .then(m => parseRaw<Record<string, string>>(m.default)),
  derive: (raw) => Object.entries(raw as Record<string, string>)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([memo, alg]) => cornerCase(memo, alg)),
}

interface EdgeCycle {
  stickers: string[]
  algs: string[]
}

function parse4Mover(raw: string): EdgeCycle[] {
  // Only numbered rows in the main table. The UF index repeats those rows.
  return Array.from(raw.matchAll(/^\d{3} +([A-X]{5}) +[A-X]{5} +\[[^\r\n]+\] +([^\r\n]+)$/gm),
    ([, cycle, alg]) => ({ stickers: decode(cycle, edges), algs: [alg.trim()] }))
}

function parse6Mover(raw: string): EdgeCycle[] {
  return Array.from(raw.matchAll(/^([A-X]{5}) *\|([^|\r\n]+)\| *\d+ +([^\r\n]+)$/gm),
    ([, cycle, alg, wideAlg]) => ({
      stickers: decode(cycle, edges),
      algs: [...new Set([alg.trim(), wideAlg.trim()])],
    }))
}

function casesByBuffer(rows: EdgeCycle[], preferredOrder: string[]): AlgCase[] {
  const bufferOrder = [...new Set([...preferredOrder, ...DEFAULT_EDGE_BUFFER_ORDER, 'BR', 'BL'])]
  const byBuffer = new Map(bufferOrder.map(buffer => [buffer, [] as AlgCase[]]))
  for (const { stickers, algs } of rows) {
    const flipped = stickers.map(sticker => sticker[1] + sticker[0])
    // A physical permutation has two parallel sticker cycles. Use whichever
    // one contains the tracked buffer sticker and rotate it without reversing.
    for (const cycle of [stickers, flipped]) {
      for (const [index, buffer] of cycle.entries()) {
        byBuffer.get(buffer)?.push(cycleCase([...cycle.slice(index), ...cycle.slice(0, index)], algs))
      }
    }
  }
  const speffz = (c: AlgCase) => lettersOf(c.path[1], sticker => SPEFFZ[sticker])
  return [...byBuffer.values()].flatMap(cases =>
    cases.sort((a, b) => speffz(a).localeCompare(speffz(b))))
}

function edge5Style(
  id: 'edge5Style4Mover' | 'edge5Style6Mover',
  load: Algset['load'],
  parse: (raw: string) => EdgeCycle[],
): Algset {
  return {
    ...caseDisplay,
    id,
    name: 'algset.' + id,
    load,
    derive: (raw, deps) => casesByBuffer(parse(raw as string), deps.edgeBufferOrder),
    inversePath: ([buffer, targets]) => [buffer, targets.split(SEP).reverse().join(SEP)],
    statsGroupFilter: true,
  }
}

export const edge5Style4Mover = edge5Style('edge5Style4Mover',
  () => import('../../Edge_5style_4STM_Speffz_96.txt?raw').then(m => m.default), parse4Mover)
export const edge5Style6Mover = edge5Style('edge5Style6Mover',
  () => import('../../All_buffer_edge_5style_6STM_Speffz.txt?raw').then(m => m.default), parse6Mover)
