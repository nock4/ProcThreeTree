import { random } from '../rules.js'

const lily = 'Fragrant White Water Lily'
const arrow = 'Broad-leaved Arrowhead'

// Signed distance to the bank. The planner, sedges and water surface must
// all follow the same curve, including when the bed seed or size changes.
export function bank(site, x, z) {
  const centre = site.radius * .18 * Math.sin(3 * z / site.radius + site.phase)
  return Math.abs(x - centre) - site.channel
}

export function plantBed(site, config, instances, models) {
  const rng = random(config.seed + 3923)
  const { radius, spacing } = site
  const wet = config.bed === 'wet' && !site.amplitude
  const pond = models.every(m => m.species === lily)
  if (wet) site.channel = radius * (pond ? 4 : .3)
  const placed = []
  // Draw recruits around seeded mother plants with
  // rejection for occupied crowns. Place floating rosettes first.
  const name = p => models[p.model].species
  const order = instances.slice().sort((a, b) => Number(name(b) === lily) - Number(name(a) === lily))
  for (const p of order) {
    const pad = name(p) === lily
    const emergent = name(p) === arrow
    const seed = (config.seed + placed.length * 7919) % 1000000
    const rand = random(seed)
    p.seed = seed
    p.lean = pad ? 0 : (rand() - .5) * .28 * config.variation
    if (pad) {
      p.height = p.width = p.depth = .73 + .19 * rand()
    } else {
      const factor = 1 + config.variation * (.42 * rand() - .24)
      p.height *= factor
      p.width *= factor
      p.depth *= factor
    }
    const mother = instances[p.group]
    const clearance = pad ? .41 * p.width : spacing * .26
    let best = -Infinity, candidate
    for (let j = 0; j < 64; j++) {
      const angle = rand() * 2 * Math.PI
      const cluster = j < 24 && mother !== p && !pad
      const reach = cluster ? spacing * (.5 + 1.65 * rand()) : radius * Math.sqrt(rand())
      const x = (cluster ? mother.x : 0) + Math.cos(angle) * reach
      const z = (cluster ? mother.z : 0) + Math.sin(angle) * reach
      if (Math.hypot(x, z) > radius) continue
      if (wet && (pad || emergent ? bank(site, x, z) > (pad ? -clearance : 0) : bank(site, x, z) < 0)) continue
      let gap = Infinity
      for (const other of placed) gap = Math.min(gap, Math.hypot(x - other.x, z - other.z) - clearance - other.clearance)
      if (gap > best) {
        best = gap
        candidate = { x, z, clearance }
      }
      if (gap >= 0) break
    }
    if (candidate) {
      p.x = candidate.x
      p.z = candidate.z
      placed.push(candidate)
    }
  }
}
