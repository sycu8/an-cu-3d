import type {FloorPlanDocument} from "../types";

export function walkable(doc:FloorPlanDocument,x:number,z:number){
  const inside=doc.rooms.some(r=>{
    let hit=false;
    const v=r.polygon;
    for(let i=0,j=v.length-1;i<v.length;j=i++){
      const [a,b]=v[i],[c,d]=v[j];
      if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)hit=!hit;
    }
    return hit;
  });
  if(!inside)return false;
  for(const w of doc.walls){
    const [a,b]=w.start,dx=w.end[0]-a,dz=w.end[1]-b;
    const len=Math.hypot(dx,dz);
    if(!len)continue;
    const s=Math.max(0,Math.min(len,((x-a)*dx+(z-b)*dz)/len));
    if(Math.hypot(x-a-dx*s/len,z-b-dz*s/len)<.14+w.thicknessM/2&&
      !doc.doors.some(d=>d.wallId===w.id&&s>d.offsetM+.14&&s<d.offsetM+d.widthM-.14))return false;
  }
  return true;
}
