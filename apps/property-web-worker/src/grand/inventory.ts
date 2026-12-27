// The Rainbow S1.01, marketing plan p.2, typical levels 3–25.
// Store tenths of m² to avoid floating-point drift. Positions are schematic.
export const slug = "vinhomes-grand-park";
export const brochure = "https://dongtayland.vn/wp-content/uploads/2019/07/M%E1%BA%B7t-b%E1%BA%B1ng-chi-ti%E1%BA%BFt-ph%C3%A2n-khu-S1-The-Rain-Bow-Vinhomes-Grand-Park.pdf";
export const towerUrl = "https://market.vinhomes.vn/toa-nha/s1-01-vinhomes-grand-park";
export const range = Array.from({ length: 23 }, (_, i) => i + 3);
export type Kind = "Studio" | "1PN+" | "2PN" | "2PN+" | "3PN" | "1PN" | "3PN+";
type Row = [Kind, number, number, number, number, number, number, boolean, boolean];
const rows: Row[] = [
  // type, gross, net, x, y, width, height, mirror X, mirror Y
  ["2PN+",692,634,12,342,72,84,false,false],
  ["1PN+",465,432,12,285,72,55,false,false],
  ["Studio",338,305,4,247,80,36,false,false],
  ["2PN",591,548,4,177,80,68,false,true],
  ["2PN",591,546,4,107,80,68,false,false],
  ["3PN",815,754,4,16,80,89,false,true],
  ["2PN+",692,632,102,23,72,82,true,true],
  ["2PN",592,548,102,107,80,68,true,false],
  ["2PN",591,548,102,177,80,68,true,true],
  ["Studio",309,280,102,247,74,36,true,true],
  ["2PN+",692,635,194,297,72,84,true,true],
  ["2PN",591,548,194,383,80,68,true,false],
  ["2PN",589,546,194,453,80,68,true,true],
  ["1PN+",517,482,194,523,80,55,true,false],
  ["2PN+",692,635,194,580,72,84,true,false],
  ["2PN+",692,631,104,580,72,84,false,false],
  ["1PN+",467,433,104,523,72,55,false,true],
  ["1PN+",467,433,104,466,72,55,false,false],
  ["Studio",336,303,104,428,72,36,false,false],
];
// The east wing enters from the west corridor.
export const units = rows.map(([kind,gross,net,x,y,width,height,mx,my],i) => ({
  code: "CH-"+String(i+1).padStart(2,"0"), kind, gross:gross/10, net:net/10,
  beds:kind==="Studio"?0:Number(kind[0]), x,y,width,height,mx,my,
}));
export type Unit = typeof units[number];
export const byCode = (code: string) => units.find(u=>u.code===code);
export const fmt = (n:number) => n.toLocaleString("vi-VN",{maximumFractionDigits:2});
export const views = ["site","floor","2d","3d","analysis","compare","advisor"] as const;
export type View = typeof views[number];
export function selection(p:URLSearchParams) {
  const floor = Number(p.get("floor")??"3");
  const unit = byCode(p.get("unit")??"CH-01");
  const view = views.find(v=>v===(p.get("view")??"site"));
  if (!unit || !view || !range.includes(floor) || (p.get("tower")??"S1.01")!=="S1.01") return null;
  return {floor,unit,view};
}
export function legacy(unit:string|null,view:string|null){
  const code:Record<string,string>={"1br":"CH-02","2br":"CH-04","3br":"CH-06","studio":"CH-03"};
  const found=unit && Object.hasOwn(code,unit) ? code[unit] : null;
  return "/projects/"+slug+"/3d"+(found?"?tower=S1.01&floor=3&unit="+found+"&view="+(view==="3d"||view==="auto"?"3d":"2d"):"?view=floor");
}
export function suitability(u:Unit, bedrooms:number, office:boolean){
  const missing=bedrooms+Number(office)-u.beds;
  return missing>0 ? "Thiếu "+missing+" phòng riêng" : missing===0 ? "Vừa đủ số phòng riêng" : "Dư "+(-missing)+" phòng riêng";
}
export type Money = { price:string; rent:string; empty:string; costs:string; debt:string; setup:string };
export const blank:Money = {price:"",rent:"",empty:"0",costs:"0",debt:"0",setup:"0"};
export function scenario(u:Unit, fields:Money){
  if(Object.values(fields).some(s=>!s.trim()||!Number.isFinite(Number(s))||Number(s)<0||Number(s)>1e9)) return null;
  const {price,rent,empty,costs,debt,setup}=fields;
  if(+price<=0||+empty>12) return null;
  const gross=+rent*(12-Number(empty));
  const net=gross-12*Number(costs);
  const annual=net-12*Number(debt);
  return {perM2:+price/u.net, gross, net, annual, yield:100*net/(+price+Number(setup)),breakEven:+rent>0?12*(+costs+Number(debt))/(+rent):null};
}
