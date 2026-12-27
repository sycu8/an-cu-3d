import type {FloorPlanDocument} from "../types";
import type {Unit} from "./inventory";
import {buildPlan,type Zone} from "./model";

// S6.03, typical plan sheet 1. Trace wall and entrance proportions in a
// right-entry coordinate frame. Reflect the stack across the corridor,
// then swap axes to restore the page orientation in both renderers.
const studio:Zone[]=[
 ["balcony",0,0,2,1.35],["other",0,1.35,2,2.65],
 ["living",2,0,2.8,4],["kitchen",4.8,0,2.8,1.05],
 ["corridor",4.8,1.05,2.8,1.1],["bathroom",4.8,2.15,2.8,1.85]
];
const twin:Zone[]=[
 ["balcony",0,0,1,3.1],["living",1,0,3.9,3.1],
 ["bedroom",0,3.1,3.4,3.1],["bathroom",3.4,3.1,1.8,3.1],
 ["corridor",4.9,0,.3,3.1],["corridor",5.2,0,1.15,7.2],
 ["kitchen",6.35,0,1.95,2.3],["bathroom",6.35,2.3,1.95,2.1],
 ["bedroom",6.35,4.4,1.95,2.8],["balcony",3.4,6.2,1.8,1]
];
export function bearing(tower:string,code:string){
  if(tower!=="S6.03")return;
  const n=Number(code.slice(3));
  if([1,2,3,17,18].includes(n))return "Tây Bắc";
  if([6,7,8,11,13].includes(n))return "Đông Nam";
}
export function layout(tower:string,u:Unit){
  const face=bearing(tower,u.code);
  const n=Number(u.code.slice(3));
  const single=u.kind==="Studio";
  const copy={...u,mx:face==="Đông Nam",my:[3,7,11,18].includes(n)};
  const doc=face?buildPlan(copy,single?{w:7.6,h:4,entry:1.55,zones:studio}
    :{w:8.3,h:7.2,entry:1.37,zones:twin}):buildPlan(u);
  if(face){
    // Reposition the façade openings on the original outside edge.
    doc.windows=[];
    const add=(id:string,offsetM:number,widthM:number)=>doc.windows.push({
      id,wallId:"w2",widthM,offsetM,sillHeightM:.85,heightM:1.35
    });
    add("loggia",.12,single?1.11:2.86);
    add("bed",single?1.6:3.52,single?1.86:2.16);
    if(!single){
      const tip=copy.my?0:7.2,edge=copy.my?1:6.2,cut=copy.mx?4.9:3.4;
      doc.walls[1].start=[cut,tip];
      doc.walls[2].end=[doc.walls[2].start[0],edge];
      doc.walls.push({...doc.walls[1],id:"recess",start:doc.walls[2].end,end:[cut,edge]});
    }
    if(single){
      const room=doc.rooms[1];
      room.name="Khu ngủ";
      doc.furniture.push({id:"bed1",roomId:room.id,catalogId:"bed-single",position:[copy.mx?6.6:1,copy.my?1.32:2.68],rotationRad:0,scale:1});
    }
  }
  normalize(doc,u.net,!!face);
  return doc;
}

// Match total polygon area to the published net area. This is one
// uniform display scale, never a source for exact room dimensions.
export function normalize(doc:FloorPlanDocument,area:number,swap:boolean){
  const total=doc.rooms.reduce((sum,r)=>sum+Math.abs(r.polygon.reduce((a,[x,y],i,p)=>{
    const [l,t]=p[(i+1)%p.length];
    return a+x*t-l*y;
  },0))/2,0);
  const scale=Math.sqrt(area/total);
  function point([x,y]:[number,number]):[number,number]{return swap?[y*scale,x*scale]:[x*scale,y*scale]}
  for(const wall of doc.walls){wall.start=point(wall.start);wall.end=point(wall.end)}
  for(const r of doc.rooms)r.polygon=r.polygon.map(point);
  for(const o of [...doc.doors,...doc.windows]){o.widthM*=scale;o.offsetM*=scale}
  for(const f of doc.furniture){f.position=point(f.position);if(swap)f.rotationRad=Math.PI/2}
}
