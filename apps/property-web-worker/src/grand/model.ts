import type { FloorPlanDocument, Room, Wall } from "../types";
import { brochure, slug, type Kind, type Unit } from "./inventory";

export type Zone = [Room["type"],number,number,number,number];
type Plan = {w:number; h:number; entry:number; zones:Zone[]};
// Original simplified room diagrams based on page 2. Coordinates are local
// proportions, never measurements. "Plus" areas are not counted as bedrooms.
const plans:Record<Exclude<Kind,"3PN+">,Plan>={
  "1PN":{w:6.5,h:5.3,entry:1.2,zones:[
    ["balcony",0,0,1,2.7],["living",1,0,3,2.7],["kitchen",4,0,2.5,2.7],
    ["bedroom",0,2.7,3.6,2.6],["corridor",3.6,2.7,1,2.6],["bathroom",4.6,2.7,1.9,2.6],
  ]},
  "2PN+":{w:7,h:8.4,entry:1.7,zones:[
    ["balcony",0,0,1,2.8],["living",1,0,3.1,2.8],["kitchen",4.1,0,2.9,2.8],
    ["other",0,2.8,3.1,2.4],["corridor",3.1,2.8,1.1,3.6],
    ["bathroom",4.2,2.8,2.8,1.26],["bathroom",4.2,4.06,2.8,1.14],
    ["bedroom",0,5.2,3.1,3.2],["bedroom",4.2,5.2,2.8,3.2],["balcony",3.1,6.4,1.1,2],
  ]},
  "1PN+":{w:7,h:5.6,entry:1.65,zones:[
    ["balcony",0,0,1,2.8],["living",1,0,3.45,2.8],["kitchen",4.45,0,2.55,2.8],
    ["bedroom",0,2.8,3.2,2.8],["other",3.2,2.8,2.2,2.8],["bathroom",5.4,2.8,1.6,2.8],
  ]},
  "2PN":{w:8,h:7,entry:1.15,zones:[
    ["balcony",0,0,1,2.85],["living",1,0,3.9,2.85],["kitchen",4.9,0,3.1,2.85],
    ["bedroom",0,2.85,3.5,3.05],
    ["corridor",3.5,2.85,1.65,2.7],["balcony",3.5,5.55,1.65,1.45],
    ["bathroom",5.15,2.85,1.27,1.7],["bathroom",6.42,2.85,1.58,1.7],
    ["bedroom",5.15,4.55,2.85,2.45],
  ]},
  "3PN":{w:8,h:9.45,entry:1.1,zones:[
    ["balcony",0,0,1,3],["living",1,0,3.7,3],["kitchen",4.7,0,3.3,3],
    ["bedroom",0,3,3.3,3.1],["corridor",3.3,3,1.4,4.5],
    ["bathroom",4.7,3,3.3,1.5],["bathroom",4.7,4.5,3.3,1.45],
    ["bedroom",0,6.1,3.3,3.35],["bedroom",4.7,5.95,3.3,3.5],["balcony",3.3,7.5,1.4,1.95],
  ]},
  Studio:{w:7.1,h:4,entry:1.48,zones:[
    ["balcony",0,0,1.5,1.24],["other",0,1.24,3,2.76],["living",3,2,2.2,2],
    ["corridor",1.5,0,1.5,1.24],["kitchen",3,0,4.1,2],["bathroom",5.2,2,1.9,2],
  ]},
};
export const names:Record<Room["type"],string>={living:"Khách",bedroom:"PN",balcony:"Lô gia",other:"Đa năng",kitchen:"Bếp",corridor:"Lối đi",bathroom:"WC",storage:"Kho"};
export function buildPlan(u:Unit, raw?:Plan):FloorPlanDocument {
  const {w,h,entry,zones}=raw??plans[u.kind==="3PN+"?"3PN":u.kind];
  const at=(x:number,y:number):[number,number]=>[u.mx?w-x:x,u.my?h-y:y];
  const rooms:Room[]=[],walls:Wall[]=[],doors:FloorPlanDocument["doors"]=[],windows:FloorPlanDocument["windows"]=[],furniture:FloorPlanDocument["furniture"]=[];
  function wall(a:number,b:number,c:number,d:number,exterior=false){
    const id="w"+walls.length;
    walls.push({id,start:at(a,b),end:at(c,d),thicknessM:exterior?.12:.085,heightM:2.7,heightDefaulted:true,exterior});
    return id;
  }
  wall(0,0,w,0,true);
  // On the two-bedroom stack the service recess abuts the adjacent
  // apartment. Do not turn the recess into an extra balcony.
  const notch=!raw&&u.kind==="2PN";
  wall(notch?3.5:0,h,w,h,true);
  wall(0,0,0,notch?5.9:h,true);
  if(notch){
    wall(0,5.9,3.5,5.9,true);
    wall(3.5,5.9,3.5,h,true);
  }
  doors.push({id:"entry",wallId:wall(w,0,w,h,true),widthM:.86,heightM:2.1,swing:"unknown",offsetM:entry-.43});
  for(const [type,x,y,a,b] of zones){
    const id="r"+rooms.length;
    const num=rooms.filter(r=>r.type===type).length+1;
    const sleeping=!raw&&u.kind==="Studio"&&type==="other";
    const name=sleeping?"Khu ngủ":names[type]+(type==="bedroom"||num>1?" "+num:"");
    rooms.push({type,id,name,polygon:[at(x,y),at(x+a,y),at(x+a,y+b),at(x,y+b)]});
    if((sleeping||type==="bedroom"||type==="living")&&a>=2&&b>=2){
      furniture.push({id:"f"+id,catalogId:sleeping||type==="bedroom"?"bed-single":"sofa-3seat",roomId:id,position:at(x+a/2,y+b/2),rotationRad:0,scale:1});
    }
    if(sleeping||type==="bedroom"||type==="balcony"){
      const side=y===0?0:Math.abs(y+b-h)<.001?1:x===0?2:-1;
      if(side>=0)windows.push({id:"win"+id,wallId:"w"+side,widthM:(side===2?b:a)*.55,offsetM:(side===2?y:x)+(side===2?b:a)*.2-(side===1&&notch?3.5:0),sillHeightM:.85,heightM:1.35});
    }
  }
  // Partition shared edges only once. Leave living, kitchen and passage open.
  const enclosed=new Set(["bedroom","bathroom","balcony","storage"]);
  const connected=new Set<number>();
  for(const [i,[type,x,y,a,b]] of zones.entries())for(const [j,[other,l,t,r,s]] of zones.entries()){
    if(!enclosed.has(type)&&!enclosed.has(other)) continue;
    const vertical=Math.abs(x+a-l)<.001;
    const horizontal=Math.abs(y+b-t)<.001;
    if(!vertical&&!horizontal)continue;
    const start=vertical?Math.max(y,t):Math.max(x,l), end=vertical?Math.min(y+b,t+s):Math.min(x+a,l+r);
    if(end-start<.01)continue;
    const wallId=vertical?wall(l,start,l,end):wall(start,t,end,t);
    const idx=enclosed.has(type)?i:j;
    const access=!enclosed.has(type)||!enclosed.has(other);
    if(access&&end-start>=.8&&!connected.has(idx)){
      doors.push({id:"d"+wallId,wallId,widthM:.74,heightM:2.1,offsetM:(end-start-.74)/2,swing:"unknown",connectsRoomIds:[rooms[i].id,rooms[j].id]});
      connected.add(idx);
    }
  }
  const stamp="2026-12-27T00:00:00.000Z";
  return {id:"s101-"+u.code,label:"S1.01 · "+u.code,createdAt:stamp,updatedAt:stamp,schemaVersion:1,coordinateUnit:"meter",netAreaSqM:u.net,bedroomCount:u.beds,
    source:{projectSlug:slug,buildingId:"S1.01",unitTypeCode:u.code,sourceClass:"marketing_pdf",assetClass:"floorplan_pdf",sourceUrl:brochure+"#page=2",verificationStatus:"illustrative"},
    scale:{metersPerUnit:1,unit:"meter",method:"estimated",confidence:0,estimated:true},confidence:{overall:0,reviewStatus:"unreviewed"},
    validation:{valid:false,errors:[],warnings:[{code:"schematic",severity:"warning",message:"Chưa kiểm tra tỷ lệ và các cửa tại hiện trường."}]},
    walls,rooms,doors,windows,fixtures:[],furniture};
}
