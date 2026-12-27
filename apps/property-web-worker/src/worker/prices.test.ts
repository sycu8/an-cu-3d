import {afterEach,expect,it,vi} from "vitest";
import {combine,localDay,months,seed,validPoint,feeds} from "../grand/prices";
import {parsePrices,refreshPrices,bootstrapPrices} from "./prices";
import {towers} from "../grand/locations";
import {buildings} from "../grand/atlas";

const day="2026-12-27";
const row=(...cells:string[])=>"<tr><td>"+cells.join("</td><td>")+"</td></tr>";
const sale="Tin đăng 03/11 đến <b>15/12/2026</b><table>"+row("Khu","1PN","2PN","3PN")+
  ["The Beverly Solari","The Beverly"].map(name=>row(name,"1–3; giữa 2,55 (14 tin)","giữa 3,65 (10 tin)","8 tỷ (1 tin)")).join("")+"</table>";
const rent="Dữ liệu đến ngày 27/12/2026.<table>"+row("Phân khu","Phòng ngủ","Số tin","Trung vị","P25","P75")+
  ["Rainbow","Origami"].map(name=>row(name,"Studio","33","5,8&nbsp;triệu","4","7")+row(name,"2 PN","208","8,5 triệu","6","10")).join("")+"</table>";
afterEach(()=>vi.unstubAllGlobals());
it("uses VN dates and rolls over at midnight",()=>{
  expect(localDay(Date.parse("2026-12-31T17:00:00Z"))).toBe("2027-01-01");
  expect(months("2027-01-01")[0]).toBe("2026-02");
  expect(combine(seed,"2027-12-01")).toEqual([]);
});
it("retains the latest report per group, month and metric",()=>{
  expect(combine(seed,day)).toHaveLength(seed.length);
  const p=seed[0];
  expect(combine([p,{...p,day:"2026-12-25",amount:1800},p],day)[0].amount).toBe(1800);
  expect(validPoint({...p,day:"2026-02-30"},day)).toBe(false);
  expect(validPoint({...p,count:1},day)).toBe(false);
  expect(validPoint({...p,amount:Infinity},day)).toBe(false);
});
it("extracts only middle sale asks, in millions, from recognised columns",()=>{
  const rows=parsePrices(sale,"sale",day);
  expect(rows.map(r=>r.zone)).toEqual([4,4,3,3]);
  expect(rows[1]).toMatchObject({amount:3650,day:"2026-12-15",count:10,beds:2});
  expect(parsePrices(sale.replace("2PN","2WC"),"sale",day)).toEqual([]);
});
it("rejects stale markup, future dates, ambiguous rows and too few listings",()=>{
  expect(parsePrices(rent,"rent",day)[2]).toMatchObject({zone:1,amount:5.8,count:33,beds:0});
  expect(parsePrices(rent,"rent","2026-12-26")).toEqual([]);
  expect(parsePrices(rent.replace("Trung vị","P90"),"rent",day)).toEqual([]);
  expect(parsePrices(rent.replaceAll("208","1"),"rent",day)).toEqual([]);
  expect(parsePrices(rent+rent,"rent",day)).toEqual([]);
});
it("keeps good historical values when only rent refreshes",async()=>{
  let saved="";
  const bucket={get:async()=>({json:async()=>({rows:[{...seed[0],day:"2026-11-15"}]})}),put:async(_:string,s:string)=>{saved=s}} as unknown as R2Bucket;
  vi.stubGlobal("fetch",async(url:string)=>new Response(url===feeds.rent?rent:"unavailable",{headers:{"Content-Type":"text/html"}}));
  await refreshPrices(bucket,day);
  expect(JSON.parse(saved).received).toEqual(["rent"]);
  expect(JSON.parse(saved).rows).toHaveLength(seed.length+1);
});
it("cannot trigger another first run after reservation",async()=>{
  const get=vi.fn();
  await bootstrapPrices({get,put:async()=>null} as unknown as R2Bucket);
  expect(get).not.toHaveBeenCalled();
});
it("only links known Grand Park towers to OSM",()=>{
  for(const [code,[lng,lat,id]] of Object.entries(towers)){
    expect(buildings.some(b=>b[0]===code)).toBe(true);
    expect(lng>106.82&&lng<106.85&&lat>10.83&&lat<10.86).toBe(true);
    expect(id).toMatch(/^[NW]\d+$/);
  }
});
