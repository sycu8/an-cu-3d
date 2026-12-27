import {buildings} from "./atlas";
import {inventory} from "./catalog";
import {scenario,type Money} from "./inventory";
export type Goal="home"|"rent"|"balance";
export type Criteria={goal:Goal;people:number;rooms:number;budget:number;rate:number;floor:number;tower:string};
export function shortlist(p:Criteria,money:Record<string,Money>){
  if(![p.budget,p.rate,p.people,p.floor,p.rooms].every(Number.isFinite)||p.people<1||p.people>12||p.rooms<0||p.rate<0||p.budget<0)return [];
  const seen=new Set<string>();
  const rows=buildings.flatMap(([tower])=>p.tower&&tower!==p.tower?[]:inventory(tower,p.floor).flatMap(unit=>{
    if(unit.beds<p.rooms)return [];
    const key=tower+"/"+p.floor+"/"+unit.code;
    const m=money[key],custom=m?.price.trim()&&Number(m.price)>0;
    const cost=custom?Number(m.price)+Number(m.setup):p.rate?Math.round(p.rate*unit.net*100)/100:0;
    if(p.budget&&(!cost||cost>p.budget))return [];
    const result=m?scenario(unit,m):null;
    return [{key,unit,tower,cost,custom,netYield:result?.yield,annual:result?.annual,space:unit.net/p.people}];
  }));
  // Distinct choices first. Different asks for the same layout remain eligible.
  const sorted=rows.sort((a,b)=>{
    if(p.goal!=="home"&&(a.netYield!=null||b.netYield!=null)){
      if(a.netYield==null)return 1;
      if(b.netYield==null)return -1;
      if(a.netYield!==b.netYield)return b.netYield-a.netYield;
    }
    if(p.goal==="rent")return (a.cost||Infinity)-(b.cost||Infinity)||a.unit.net-b.unit.net;
    if(p.goal==="balance")return Math.abs(a.unit.beds-p.rooms)-Math.abs(b.unit.beds-p.rooms)||b.space-a.space;
    return b.space-a.space||a.cost-b.cost;
  });
  return sorted.filter(r=>{
    const signature=r.custom?r.key:r.tower+"/"+r.unit.kind;
    if(seen.has(signature))return false;
    seen.add(signature);return true;
  }).slice(0,6);
}
export type Pick={pick:number;check:"storage"|"noise"|"office"|"lease"|"fees"};
export const tips={
  storage:"Đo khoảng trống sau khi mở tủ và chừa lối đi quanh giường.",
  noise:"Đến xem vào giờ cao điểm, đóng cửa sổ rồi nghe thử tiếng hành lang và đường xe.",
  office:"Thử đặt bàn trong phòng riêng, kiểm tra ổ cắm và khả năng cách âm.",
  lease:"Đối chiếu hợp đồng thuê của căn cùng loại, số tháng trống và chi phí môi giới.",
  fees:"Kiểm tra phí quản lý, chi phí nội thất, bảo trì và các khoản phải trả khi cho thuê."
};
export function validated(value:unknown,count:number):Pick|null{
  const v=value as Pick;
  if(!v||!Number.isInteger(v.pick)||v.pick<0||v.pick>=count||typeof v.check!=="string"||!Object.hasOwn(tips,v.check))return null;
  return {pick:v.pick,check:v.check};
}
