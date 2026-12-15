import fs from 'node:fs'
import { Resvg } from '@resvg/resvg-js'
const month = day => new Date(Date.UTC(2025,0,day)).toLocaleString('en',{month:'short',timeZone:'UTC'})
export function publish(out,input,bed,traits,calendar) {
  const {placements,garden:g}=bed.config, b=g.basin
  const ids=[...new Set(placements.map(p=>p.id))].sort((a,b)=>a-b)
  const rows=ids.map(id=>{
    const t=traits[id], c=calendar[id]
    return [t.common,t.latin,placements.filter(p=>p.id===id).length,t.spacingM,t.heightM,c.bloom_start&&c.bloom_end?[...new Set([month(c.bloom_start),month(c.bloom_end)])].join('–'):'—',t.light.join('/'),t.moisture.join('/')]
  })
  const header=['Common','Latin','Qty','Spacing m','Height m','Bloom','Light','Moisture']
  fs.mkdirSync(out,{recursive:true})
  const save=(file,value)=>fs.writeFileSync(out+'/'+file,value)
  save('bed.json',JSON.stringify(bed,null,2)+'\n')
  save('plants.csv',[header,...rows].map(row=>row.map(v=>JSON.stringify(v)).join(',')).join('\n')+'\n')
  save('plants.md',[header,header.map(()=>'---'),...rows].map(row=>row.join(' | ')).join('\n')+'\n\nMichigan native nurseries: Wildtype (Mason), Michigan Wildflower Farm (Portland). Confirm local stock.\n')
  save('design.md',`# ${g.style} · ${input.county.value} County\n\n${input.description.value}. Concept only; verify dimensions, utilities and permissions. ${placements.length} plugs. Maintain a mown reveal and cut standing stems in spring. `+(b?`${input.downspouts.value[0].roofM2} m² roof × 25% = ${b.area} m² (MSU Tollgate). Clay sizing assumption. Level ${Math.round(b.depth*100)} cm basin, buried lead to stone inlet, spill toward street via lawn. Verify infiltration before construction.`:'Repeat low blocks along the walk and leave taller stems behind them.')+'\n')
  const maxZ=Math.max(...g.lot.map(p=>p[1])), maxX=Math.max(...g.lot.map(p=>p[0]))
  const top=Math.max(0,Math.min(g.doors[0][1],...g.beds.flat().map(p=>p[1]))-2)
  const k=Math.min(850/maxX,1070/(maxZ-top)), X=x=>40+x*k,Y=z=>120+(z-top)*k
  let svg=`<svg xmlns="http://www.w3.org/2000/svg" width="1540" height="1300" font-family="Arial" fill="#233e35"><rect width="100%" height="100%" fill="#faf7eb"/><clipPath id="plot"><rect x="40" y="120" width="850" height="1070"/></clipPath><g clip-path="url(#plot)">`
  const label=(x,y,text,size=25)=>svg+=`<text x="${x}" y="${y}" font-size="${size}">${text}</text>`
  const dot=(x,y,r,c)=>svg+=`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="#34432c"/>`
  const poly=(p,c)=>svg+=`<polygon points="${p.map(([x,y])=>X(x)+','+Y(y)).join(' ')}" fill="${c}" stroke="#666453"/>`
  poly(g.lot,'#d8e4bc');poly(g.house,'#cf9981')
  for(const p of [...g.walks,...g.driveway,...g.patio]) poly(p,'#dad7cd')
  for(const p of g.beds) poly(p,'#ebd9ae')
  for(const t of g.trees) dot(X(t.at[0]),Y(t.at[1]),k*t.canopyM,'#8cab76')
  if(b){
    for(const f of [b.rim,b.bottom])dot(X(b.x),Y(b.z),k*f*b.radius,f===b.rim?'#b5ceb3':'#86b8bc')
    svg+=`<path d="M${X(b.feed[0])} ${Y(b.feed[1])} L${X(b.x)} ${Y(b.inlet[1])}" stroke-dasharray="9 7" stroke="#467482" stroke-width="6"/>`
    label(X(b.x)+12,Y(b.inlet[1])-10,'Stone inlet',18);label(X(b.x)-56,Y(b.overflow[1])+26,'↓ Spill to lawn',18)
  }
  const color=i=>`hsl(${i*137%360},52%,56%)`
  for(const {id,x,z} of placements)dot(X(x),Y(z),k*(traits[id].spreadM??traits[id].spacingM)/2,color(ids.indexOf(id)))
  svg+='</g>'
  label(40,70,'NOCK   /   '+g.style.toUpperCase().replaceAll('-',' '),44)
  label(940,145,`${placements.length} plants   /   ${ids.length} natives`,32)
  rows.forEach(([name,,qty],i)=>{const y=207+36*i;dot(950,y-8,10,color(i));label(975,y,ids[i]+'   '+name,22);label(1440,y,qty,22)})
  label(940,1160,'Concept   /   Field verification required',22)
  svg+=`<path d="M40 1240h${2*k}" stroke="#233e35" stroke-width="8"/><g transform="translate(820 1240) rotate(${g.north})"><text font-size="30">↑ N</text></g>`
  label(55+2*k,1250,'2 m');label(955,1245,'Michigan   /   Planting plan',26)
  save('plan.png',new Resvg(svg+'</svg>').render().asPng())
}
