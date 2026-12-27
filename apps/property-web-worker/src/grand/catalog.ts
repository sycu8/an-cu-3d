import {schedules,sources} from "./schedules";
import {buildings,pages,sheets} from "./atlas";
import {brochure,units,type Unit,type Kind} from "./inventory";
import {layout} from "./geometry";
import {buildPlan} from "./model";

export const rainbow=buildings.filter(b=>b[1]===0);
export const kinds:Kind[]=["Studio","1PN+","2PN","2PN+","3PN","1PN","3PN+"];
export function levels(tower:string){
  const extra=schedules.filter(r=>r[0]===tower);
  if(extra.length)return extra.flatMap(([,lo,hi])=>Array.from({length:hi-lo+1},(_,i)=>lo+i));
  const max=rainbow.find(b=>b[0]===tower)?.[2]??0;
  return Array.from({length:Math.max(0,max-2)},(_,i)=>i+3);
}
const catalog=new Map<string,Unit[]>();
export function sheet(tower:string,n:number){
  if(!Number.isInteger(n))return;
  return schedules.find(r=>r[0]===tower&&r[1]<=n&&n<=r[2])??pages.find(r=>r[0]===tower&&r[1]===n&&r[2]===n)
    ??pages.find(r=>r[0]===tower&&r[1]<=n&&n<=r[2]);
}
export function reference(tower:string,n:number){
  const p=sheet(tower,n);
  return p?(sources[tower]??brochure.replace("S1-",tower.slice(0,2)+"-"))+"#page="+p[3]:"";
}
export function inventory(tower:string,n:number):Unit[]{
  const page=sheet(tower,n);
  if(!page)return [];
  if(tower==="S1.01")return units;
  const id=tower+"/"+page[1]+"/"+page[3];
  const cached=catalog.get(id);
  if(cached)return cached;
  const extra=typeof page[4]!=="number";
  const list=(typeof page[4]==="number"?sheets[page[4]]:page[4]).map(([number,t,gross,net])=>{
    const kind=kinds[t];
    const i=number-1;
    const slot=extra?{x:(i%5)*82,y:Math.floor(i/5)*62,width:77,height:56,mx:false,my:false}:position(tower,number);
    return {code:"CH-"+String(number).padStart(2,"0"),kind,gross:gross/10,net:net/10,
      beds:kind==="Studio"?0:Number(kind[0]),...slot};
  });
  catalog.set(id,list);
  return list;
}

// Grid positions describe stack order, not dimensions or compass bearings.
function position(tower:string,c:number){
  const row=(codes:number[],y:number,start:number)=>codes.map((v,i)=>[v,i+start,y]);
  const z=["S1.03","S3.01","S3.03","S5.02"].includes(tower);
  const u=tower==="S5.01";
  const a=["S1.02","S1.07","S2.05","S5.03"].includes(tower);
  const slots=u?[...row([13,14,15,16,17],0,0),...row([22,23,24,25,26],0,9),
    ...row([12,11,10],1,0),...row([18,19,20,21],1,5),...row([28,27],1,12),
    ...row([9,8,7,6,5,4,3,2,1,30],2,2),[29,11,1]]:
    z?[...row([5,6,7,8,9,10],0,4),...row([19,18,17,16,15],1,0),...row([4,3,2,1],1,6),...row([14,13,12,11],2,0)]:
    ["S2.01","S2.03"].includes(tower)?[...row([1,2,3,4,5,6],0,4),...row([16,17,18,19],1,0),...row([10,9,8,7],1,6),...row([15,14,13,12,11],2,0)]:
    a?[...row([10,11],0,3),...row([9,12],1,3),[13,4,2],[14,4,3],
      ...row([5,6,7,8],4,0),...row([4,3,2,1],5,0),...row([15,16,17],5,5),...row([21,20,19,18],6,4)]:
      [...row([15,16,17,18],0,4),...row([11,12,13,14],1,0),...row([21,20,19],1,5),
       ...row([10,9,8,7],2,0),[1,4,2],[2,4,3],...row([6,3],4,3),...row([5,4],5,3)];
  const [,x,y]=slots.find(r=>r[0]===c)!;
  return {x:x*82,y:y*62,width:77,height:56,mx:false,my:false};
}
export function planFor(tower:string,n:number,unit:Unit){
  if(tower==="S1.01")return buildPlan(unit);
  const doc=layout(tower,unit);
  doc.id=tower+"-"+n+"-"+unit.code;
  doc.label=tower+" · "+unit.code+" · Mẫu "+unit.kind;
  doc.source={...doc.source,buildingId:tower,sourceUrl:reference(tower,n)};
  return doc;
}
export function resolve(key:string){
  const [tower,level,code]=key.split("/");
  return {tower,floor:+level,unit:inventory(tower,+level).find(u=>u.code===code)!};
}

import {views} from "./inventory";
export function chooseAddress(params:URLSearchParams){
  const tower=params.get("tower")??"S1.01",floor=Number(params.get("floor")??"3");
  const view=views.find(v=>v===(params.get("view")??"site"));
  const unit=inventory(tower,floor).find(u=>u.code===(params.get("unit")??"CH-01"));
  return unit&&view?{tower,unit,floor,view}:null;
}
