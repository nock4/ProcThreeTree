import { crown, tree } from './regions.js'
import { pinnate, shrub, simple } from './profiles.js'

// Open-grown specimens; see docs/michigan.md for habit and seasonal cues.
// prettier-ignore
export const woodyTrees = {
  Serviceberry: tree(93107,[6,.103,.11,.475,.86,6,10,.41,.58,.13],['bloom',.119,1.24,'#a58052','#fffdf2'],['fine','#595752',.78,.86,.18]),
  'Staghorn Sumac': tree(93113,[4.5,.149,.29,.48,.76,6,4,.59,.79,.12],['bloom',.4,.94,'#609439','#c71834'],['fine','#625749',.97,.74,.08]),
  'American Beech (Michigan)': tree(93127,[22,.68,.12,.37,.23,24,9,.16,.32,.16],['oval',.21,1.25,'#739b40','#c7d65a'],['fine','#999296',.23,1.21,.022]),
  'Black Cherry': tree(93131,[22,.49,.33,.365,.42,16,8,.083,.53,.16],['lance',.184,.94,'#386331','#78a149'],['plate','#403736',2,1.18,.12]),
  'Sassafras (Michigan)': tree(93133,[12,.33,.21,.38,.12,16,7,.34,.48,.09],['oval',.283,1.21,'#72a23e','#bed760'],['furrowed','#605649',1.64,.95,.16]),
}

// prettier-ignore
export const woodyCrowns = {
  Serviceberry: crown(.039,[.61,.83,1,.91,.51],.19,1.22),
  'Staghorn Sumac': crown(.036,[.95,1,.89,.74,.43],-.22,1.37),
  'American Beech (Michigan)': crown(.97,[1.12,.97,.85,.68,.26],.025,.51,false,8),
  'Black Cherry': crown(.91,[.74,1,.96,.88,.48],.105,.85),
  'Sassafras (Michigan)': crown(.97,[.82,1,.89,.79,.44],.015,.21,false,4),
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
