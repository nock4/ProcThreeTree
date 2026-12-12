import { crown, tree } from './regions.js'
import { pinnate, shrub, simple } from './profiles.js'

// Open-grown specimens; see docs/michigan.md for habit and seasonal cues.
// prettier-ignore
export const woodyTrees = {
  Serviceberry: tree(93107,[6,.135,.11,.43,.86,16,7,.41,.58,.13],['bloom',.235,1.24,'#758046','#fffdf2'],['fine','#80776d',.78,.86,.18]),
  'Staghorn Sumac': tree(93113,[4.5,.132,.29,.59,.76,8,4,.59,.79,.12],['compound',.4,.73,'#37632b','#a1bb50'],['fine','#745340',.97,.74,.08]),
  'American Beech': tree(93127,[22,.67,.15,.51,.49,23,9,.19,.38,.24],['oval',.201,1.45,'#41652c','#adbf58'],['fine','#a09f99',.54,1.21,.09]),
  'Black Cherry': tree(93131,[21,.41,.31,.36,.8,19,8,.24,.48,.25],['lance',.205,1.36,'#2e5530','#89ae4f'],['plate','#413836',1.85,.67,.16]),
  Sassafras: tree(93133,[12,.319,.22,.39,.71,15,7,.49,.64,.16],['oval',.283,1.21,'#527d32','#bed760'],['furrowed','#764931',1.64,.95,.16]),
}

// prettier-ignore
export const woodyCrowns = {
  Serviceberry: crown(.69,[.61,.83,1,.91,.51],.19,1.22),
  'Staghorn Sumac': crown(.61,[.95,1,.89,.74,.43],-.22,1.37),
  'American Beech': crown(.83,[.85,1,.94,.76,.32],.13,.59,false,6),
  'Black Cherry': crown(.94,[.78,1,.87,.59,.19],.08,.93),
  Sassafras: crown(.78,[1,.87,.76,.47,.19],.23,.84,false,4),
}

export const woodyLeaves = {
  Serviceberry: { ...simple(.32, 'obovate', 8, 21), bloom: .54 },
  Ninebark: { width: .47, lobes: 3, depth: .42, tooth: .043 },
  'American Elderberry': { ...pinnate(.4, 3), compound: true, lengthScale: 1.56 },
  Spicebush: simple(.29, 'obovate', 6),
  'Black Chokeberry': simple(.33, 'obovate', 7, 18),
  Winterberry: simple(.27, 'pointed', 9, 23),
  'Staghorn Sumac': { ...pinnate(.265, 9), tipSpray: true, lengthScale: 2.65 },
  'American Beech': simple(.32, 'chestnut', 11, 11),
  'Black Cherry': simple(.21, 'pointed', 12, 30, .035),
  Sassafras: simple(.43, 'mitten', 6),
}

// prettier-ignore
export const woodyShrubs = {
  Ninebark: { ...shrub(2,.49,16,.38,'#456734','#ffece4','bloom','globe',.44), forks:7, start:.1, twist:.58, bark:'#975836', barkType:'paper' },
  'American Elderberry': { ...shrub(2.6,.58,12,.4,'#37572b','#fffce5','bloom','flat',.61), forks:5, start:.21, twist:.47, bark:'#887361' },
  Spicebush: { ...shrub(3,.52,9,.345,'#50792d','#b7ca55','oval',null,.69), forks:7, start:.18, twist:.79, bark:'#75634f' },
  'Black Chokeberry': { ...shrub(1.5,.52,16,.31,'#385229','#292438','bloom','berries',.56), forks:5, start:.12, twist:.39, nodes:1, berries:8, fruitScale:1.48, bark:'#704336' },
  Winterberry: { ...shrub(2.4,.38,19,.276,'#37552a','#ec3016','bloom','berries',.81), forks:6, start:.08, twist:.34, nodes:4, berries:3, bark:'#61564a' },
}
