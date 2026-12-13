import { crown, tree } from './regions.js'
import { pinnate, shrub, simple } from './profiles.js'

// Open-grown specimens; see docs/michigan.md for habit and seasonal cues.
// prettier-ignore
export const woodyTrees = {
  Serviceberry: tree(93107,[6,.103,.11,.475,.86,6,10,.41,.58,.13],['bloom',.119,1.24,'#a58052','#fffdf2'],['fine','#595752',.78,.86,.18]),
  'Staghorn Sumac': tree(93113,[4.5,.128,.29,.48,.76,6,4,.59,.79,.12],['bloom',.4,.94,'#609439','#791a31'],['fine','#625749',.97,.74,.08]),
  'American Beech (Michigan)': tree(93127,[22,.72,.24,.51,.53,26,10,.19,.38,.24],['oval',.201,1.45,'#588439','#adbf58'],['fine','#666765',.54,1.21,.09]),
  'Black Cherry': tree(93131,[21,.46,.22,.437,.75,24,10,.24,.48,.25],['lance',.205,1.36,'#51833e','#89ae4f'],['plate','#372e2d',2,1.18,.16]),
  'Sassafras (Michigan)': tree(93133,[12,.319,.22,.45,.46,17,8,.49,.64,.16],['oval',.283,1.21,'#527d32','#bed760'],['furrowed','#764931',1.64,.95,.16]),
}

// prettier-ignore
export const woodyCrowns = {
  Serviceberry: crown(.039,[.61,.83,1,.91,.51],.19,1.22),
  'Staghorn Sumac': crown(.036,[.95,1,.89,.74,.43],-.22,1.37),
  'American Beech (Michigan)': crown(.83,[.85,1,.94,.76,.32],.13,.59,false,6),
  'Black Cherry': crown(.92,[.83,1,.98,.86,.43],.08,.93),
  'Sassafras (Michigan)': crown(.94,[1,.98,1,.97,.79],.04,.36,false,4),
}

export const woodyLeaves = {
  Serviceberry: { ...simple(.32, 'obovate', 8, 21), bloom: .54 },
  Ninebark: { width: .47, lobes: 3, depth: .52, tooth: .043 },
  'American Elderberry': { ...pinnate(.36, 3), compound: true, lengthScale: 1.56 },
  Spicebush: simple(.29, 'obovate', 6),
  'Black Chokeberry': simple(.27, 'pointed', 7, 18),
  Winterberry: simple(.27, 'pointed', 9, 23),
  'Staghorn Sumac': { ...pinnate(.31, 7), compound: true },
  'American Beech (Michigan)': simple(.29, 'chestnut', 11, 11),
  'Black Cherry': simple(.21, 'pointed', 12, 30, .035),
  'Sassafras (Michigan)': simple(.43, 'mitten', 6),
}

// prettier-ignore
export const woodyShrubs = {
  Ninebark: { ...shrub(2,.43,13,.4,'#669149','#ffece4','bloom','globe',.44), forks:7, start:.1, twist:.58, bark:'#684637', barkType:'paper' },
  'American Elderberry': { ...shrub(2.6,.59,11,.4,'#659442','#fffce5','bloom','flat',.61), forks:5, start:.21, twist:.47, bark:'#887361' },
  Spicebush: { ...shrub(3,.52,9,.345,'#739342','#ffd52e','bloom','globe',.69), forks:7, start:.18, twist:.79, bark:'#75634f' },
  'Black Chokeberry': { ...shrub(1.5,.39,13,.4,'#609246','#221d31','bloom','berries',.56), forks:5, start:.12, twist:.39, nodes:1, berries:8, fruitScale:1.48, bark:'#493d38' },
  Winterberry: { ...shrub(2.4,.61,15,.276,'#37552a','#d91621','bloom','berries',.81), forks:6, start:.08, twist:.34, nodes:4, berries:3, bark:'#61564a' },
}
