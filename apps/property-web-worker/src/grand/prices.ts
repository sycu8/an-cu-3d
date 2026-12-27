// Amounts are millions of VND per apartment (per month for rent).
export type Metric="sale"|"rent";
export type Point={zone:number;beds:number;metric:Metric;day:string;amount:number;count:number};
export const feeds={
  sale:"https://tuananhrealty.com/blog/gia-can-ho-vinhomes-grand-park-theo-phan-khu",
  rent:"https://cudangrandpark.com/gia-thue-can-ho-vinhomes-grand-park/"
};
export const zoneNames:Record<number,string>={0:"The Rainbow",1:"The Origami",3:"The Beverly",4:"The Beverly Solari",5:"Glory Heights",7:"Masteri Centre Point",8:"Lumière Boulevard"};
export const localDay=(time=Date.now())=>new Date(time+7*3600000).toISOString().slice(0,10);
export function months(day:string){
  const [year,month]=day.split("-").map(Number);
  return Array.from({length:12},(_,i)=>new Date(Date.UTC(year,month-12+i,1)).toISOString().slice(0,7));
}
const baseline:Record<number,number[][]>={
  0:[[1600,8,6,10],[1960,24,7,72],[2750,25,7.5,125],[3250,10,10.25,38]],
  1:[[1600,6,5.8,33],[2100,9,7,59],[2830,25,8.5,208],[3600,7,13,35]],
  3:[[0,0,5.5,9],[3050,9,9.5,42],[4700,15,12.25,94],[8400,6,24,11]],
  4:[[],[2500,8],[3100,13]],
  5:[[],[2550,14,10,7],[3650,10,12,38],[4300,5,16,5]],
  7:[[],[0,0,11.5,4],[4200,20,12.25,52],[7550,8,23,29]],
  8:[[],[0,0,9,23],[4500,7,13,107],[0,0,19.25,34]]
};
export const seed:Point[]=[];
for(const [zone,rows] of Object.entries(baseline)){
  rows.forEach(([sale,n,rent,m],beds)=>{
    if(sale)seed.push({zone:+zone,beds,metric:"sale",amount:sale,count:n,day:"2026-12-15"});
    if(rent)seed.push({zone:+zone,beds,metric:"rent",amount:rent,count:m,day:"2026-12-27"});
  });
}
export function validPoint(p:Point,today:string){
  return !!p&&Object.hasOwn(zoneNames,p.zone)&&Number.isInteger(p.zone)&&
    Number.isInteger(p.beds)&&p.beds>=0&&p.beds<=3&&
    Number.isInteger(p.count)&&p.count>=(p.metric==="sale"?5:3)&&p.count<=100000&&
    Number.isFinite(p.amount)&&(p.metric==="sale"?p.amount>=300&&p.amount<=100000:
      p.metric==="rent"&&p.amount>=1&&p.amount<=500)&&
    typeof p.day==="string"&&/^20\d\d-\d\d-\d\d$/.test(p.day)&&p.day<=today&&
    Number.isFinite(Date.parse(p.day))&&new Date(p.day).toISOString().startsWith(p.day);
}
// A revision replaces only its own series and month. Never forward-fill.
export function combine(rows:Point[],today:string){
  const first=months(today)[0],map=new Map<string,Point>();
  for(const p of rows){
    if(!validPoint(p,today)||p.day<first)continue;
    const id=[p.zone,p.beds,p.metric,p.day.slice(0,7)].join("/");
    if((map.get(id)?.day??"")<=p.day)map.set(id,p);
  }
  return [...map.values()].sort((a,b)=>a.day.localeCompare(b.day));
}
