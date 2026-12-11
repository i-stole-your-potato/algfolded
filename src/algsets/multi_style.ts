import type { AlgCase, Algset, AlgsetLevel } from '@/algsets/types'
import type { ToLetter } from '@/helpers/helpers'
import { DEFAULT_EDGE_BUFFER_ORDER, SPEFFZ } from '@/algsets/commutators'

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

const cycleCase = (cycle: string[], algs: string[]): AlgCase => ({
  id: cycle.join(' '),
  path: [cycle[0], cycle.slice(1).join(SEP)],
  algs,
  scrambles: [], // makeScramble() uses the inverse of the first algorithm.
})

const caseDisplay = {
  usesLetterScheme: true,
  levels,
  caseLabel: (c: AlgCase, toLetter: ToLetter) => lettersOf(c.path[1], toLetter),
  caseSecondary: (c: AlgCase) => c.id.replaceAll(' ', '-'),
}

export const corner4Style: Algset = {
  ...caseDisplay,
  id: 'corner4Style',
  name: 'algset.corner4Style',
  load: () => import('../../corner_4style_UF-UR_Speffz.txt?raw').then(m => m.default),
  derive: (raw) => Array.from((raw as string).matchAll(/^([A-X]{3}) +\|[^|\r\n]+\| *([^\r\n]+)$/gm),
    ([, memo, alg]) => cycleCase(['UFR', ...decode(memo, corners)], [alg.trim()])),
  caseSecondary: (c) => c.id.replaceAll(' ', '-') + ' · UF↔UR',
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
