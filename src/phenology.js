import { Color } from 'three'
import calendar from '../docs/phenology/michigan-phenology.json' with { type: 'json' }
import { supportsAutumn } from './autumn.js'

const ids = new Map(Object.entries(calendar).map(([id, row]) => [row.name, Number(id)]))
export const phenologyId = name => ids.get(name)
const ramp = (x, a, b) => Math.max(0, Math.min(1, (x - a) / Math.max(1, b - a)))
const mix = (a, b, t) => '#' + new Color(a).lerp(new Color(b), t).getHexString()

export function wholeDay(day) {
  if (!Number.isFinite(day) || day < 1 || day > 365) throw RangeError('Expected day of year 1–365')
  return Math.round(day)
}

export function phenology(id, day, seed) {
  const c = calendar[id]
  if (!c || day == null) return
  const offset = seed == null ? 0 : ((Math.imul(seed, 2654435761) >>> 0) % 13) - 6
  const d = (wholeDay(day) + offset + 364) % 365 + 1
  const winter = c.winter_habit
  const woody = winter.startsWith('woody')
  const retained = winter.endsWith('evergreen')
  const before = d < c.emerge
  const resting = before || (c.senesce != null && d >= c.senesce)
  const leafFrac = retained ? 1 : resting ? 0 : ramp(d, c.emerge, c.leafout_full) *
    (woody ? 1 - ramp(d, c.fall_colour_peak, c.senesce) ** 3 : 1)
  const fall = ramp(d, c.fall_colour_start, c.fall_colour_peak)
  const bud = c.bud_start != null && d >= c.bud_start && d < c.bloom_start
  const flowering = c.bloom_start != null && d >= c.bloom_start && d <= c.bloom_end
  const flowerOpen = flowering ? Math.min(ramp(d, c.bloom_start - 2, c.bloom_peak),
    1 - ramp(d, c.bloom_peak, c.bloom_end + 2)) : 0
  // Independent crop clock: Jan/Feb are the tail of last year's display.
  // Witch hazel ripens last year's capsules before this year's flowers.
  const end = c.seed_persist_until
  const cropDay = d < c.seed_start && end < c.seed_start ? d + 365 : d
  const seedFrac = c.seed_start != null && cropDay <= end + (end < c.seed_start ? 365 : 0)
    ? ramp(cropDay, c.seed_start - 1, c.seed_start + 12) : 0
  const stage = bud ? 'bud' : flowering ? (d > c.bloom_peak ? 'fading' : 'bloom') :
    resting ? (before && d >= 60 ? 'dormant' : 'winter') :
    d >= c.fall_colour_start ? 'fall' : seedFrac ? 'seed' : d < c.leafout_full ? 'emerging' : 'vegetative'
  const h = c.height_progression
  const age = d - c.emerge
  const mature = Math.max(31, (c.bloom_start ?? c.leafout_full) - c.emerge)
  const heightFrac = woody || retained ? 1 : resting ? (winter === 'collapses' ? .015 : .86) :
    age < 14 ? .04 + (h.emerge_plus_14 - .04) * age / 14 :
    age < 30 ? h.emerge_plus_14 + (h.emerge_plus_30 - h.emerge_plus_14) * (age - 14) / 16 :
    h.emerge_plus_30 + ((h.bloom_start ?? 1) - h.emerge_plus_30) * ramp(age, 30, mature) +
      (1 - (h.bloom_start ?? 1)) * ramp(age, mature, mature + 14)
  return { day: d, stage, heightFrac, leafFrac, flowerOpen, seedFrac, winter, resting,
    foliageColour: { hex: c.fall_colour_hex, mix: retained ? .25 * fall : fall },
    flower: c.flower_colour_hex, dry: c.winter_colour_hex }
}

// Never bake the overrides back into the saved adult recipe.
export function seasonalRecipe(p) {
  if (!p.phenology) return p
  const s = phenology(ids.get(p.species), p.phenology.day)
  if (!s) return p
  const q = { ...p, season: s, height: p.height * s.heightFrac }
  const { hex, mix: amount } = s.foliageColour
  if (s.winter.endsWith('evergreen')) {
    q.leaf = mix(p.leaf, s.dry, s.resting || amount ? .38 : 0)
  } else if (s.winter.startsWith('woody')) {
    if (supportsAutumn(p)) Object.assign(q, { autumn: amount, autumnColour: hex })
    else q.leaf = mix(p.leaf, hex, amount)
    if (s.resting && !s.flowerOpen && !s.seedFrac) q.habit = 'winter'
    q.density *= Math.max(s.leafFrac, s.flowerOpen, s.seedFrac)
    if (p.species === 'Serviceberry') {
      q.tips = s.seedFrac ? mix('#d03738', '#622547', ramp(s.day, 153, 180)) : s.flower
      q.leaf = '#467537'
      q.autumnColour = '#dc5524'
      q.leafSize *= .55 + .95 * s.leafFrac
    }
  } else {
    q.leaf = s.resting ? s.dry : mix(p.leaf, hex, amount)
    // The calendar measures shoots, not the old crown. In a maintained bed
    // cut last year's grass down shortly before the warm-season flush.
    if (s.winter.startsWith('standing')) {
      const grass = p.species === 'Prairie Dropseed' || p.species === 'Little Bluestem (Michigan)'
      if (grass && s.stage === 'dormant') q.height *= 1 - .76 * ramp(s.day, 85, 112)
      if (!s.resting) q.height = p.height * (grass ? .2 + .8 * s.heightFrac : Math.max(.12, s.heightFrac))
      if (p.species === 'Little Bluestem (Michigan)' && !s.resting) q.leaf = mix('#50887e', hex, amount)
      if (!grass && amount && !s.resting) q.leaf = mix(q.leaf, s.dry, .68 * ramp(s.day, 282, 295))
    }
    q.tips = s.seedFrac ? mix(p.tips, s.dry, s.seedFrac) : s.flowerOpen ? p.tips : q.leaf
  }
  return q
}

export function seasonWeather(day) {
  const d = wholeDay(day)
  const frost = d > 288 ? ramp(d, 288, 330) : 1 - ramp(d, 60, 104)
  const snow = (d >= 335 || d <= 90) ? frost * (.55 + .35 * Math.cos((d - 15) * Math.PI * 16 / 365)) : 0
  return { snow, frost, litter: ramp(d, 260, 305) * (1 - ramp(d, 330, 365)) }
}
