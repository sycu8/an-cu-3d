import {it,expect} from "vitest";
import {inventory,levels,planFor,chooseAddress,rainbow} from "./catalog";
import {buildings,pages} from "./atlas";
import {shortlist,validated} from "./recommend";
import {walkable} from "../viewer/walk";
import worker from "../worker/index";
import type {Env} from "../worker/types";
import {blank} from "./inventory";

it("indexes each documented Rainbow floor exactly once and separates other districts",()=>{
  expect(buildings.map(b=>b[0])).toHaveLength(49);
  expect(new Set(buildings.map(b=>b[0])).size).toBe(49);
  expect(rainbow).toHaveLength(17);
  expect(pages).toHaveLength(38);
  const addresses=new Set<string>();
  for(const [tower] of rainbow)for(const level of levels(tower)){
    const floor=inventory(tower,level);
    expect(floor.length).toBeGreaterThan(0);
    expect(new Set(floor.map(u=>u.x+"/"+u.y)).size).toEqual(floor.length);
    for(const u of floor){
      if(!u.kind||u.gross<=u.net||u.net<20)throw Error(tower+u.code);
      addresses.add(tower+"/"+level+"/"+u.code);
    }
  }
  expect(addresses.size).toBe(9947);
  expect(inventory("S2.02",34)).toHaveLength(17);
  expect(inventory("S5.01",20)).toHaveLength(23);
  expect(inventory("S5.01",34)).toHaveLength(0);
  expect(chooseAddress(new URLSearchParams("tower=S1.02&floor=20&unit=CH-06"))).toBeNull();
  expect(chooseAddress(new URLSearchParams("tower=BE1&floor=14&unit=CH-01"))).toBeNull();
  expect(inventory("S1.03",3)[0].net).toBe(28);
  expect(inventory("S1.01",3)[0].net).toBe(63.4);
});
it("supports exact plan reads, rejects absent stacks and confines the walker",async()=>{
  const get=(addr:string)=>worker.fetch(new Request("https://home.orangecloud.vn/api/projects/vinhomes-grand-park/"+addr),{} as Env);
  const ok=await get("S3.05/20/CH-01");
  expect(await ok.json()).toMatchObject({doc:{source:{buildingId:"S3.05",unitTypeCode:"CH-01",verificationStatus:"illustrative"}}});
  expect((await get("S3.05/20/CH-07")).status).toEqual(404);
  const doc=planFor("S1.01",3,inventory("S1.01",3)[0]);
  expect(walkable(doc,2,1)).toBe(true);
  expect(walkable(doc,2,0)).toBe(false);
  expect(walkable(doc,2,-1)).toBe(false);
});
it("enforces limits before AI and ranks entered rental assumptions separately",()=>{
  const options={rooms:2,goal:"home" as const,people:3,rate:50,budget:3000,floor:3,tower:""};
  const choices=shortlist(options,{});
  expect(choices).toHaveLength(6);
  expect(choices.every(r=>r.cost<=3000&&r.unit.beds>=2)).toBe(true);
  expect(shortlist({...options,rooms:3},{})).toHaveLength(0);
  expect(shortlist({...options,rate:0},{})).toHaveLength(0);
  const first=shortlist({...options,goal:"rent"},{"S1.01/3/CH-04":{...blank,rent:"10",price:"2900"}})[0];
  expect(first.key).toBe("S1.01/3/CH-04");
  expect(validated({pick:6,check:"fees"},6)).toBeNull();
  expect(validated({pick:0,check:"bogus"},6)).toBeNull();
});
it("accepts only anonymous numeric options and returns a constrained selection",async()=>{
  const run=async(options:unknown)=>worker.fetch(new Request("https://home.orangecloud.vn/api/grand-park/advisor",{method:"POST",headers:{"Origin":"https://home.orangecloud.vn","Content-Type":"application/json","Content-Length":"92"},body:JSON.stringify({goal:"home",people:2,office:false,options})}),{AI:{run:async()=>({choices:[{message:{content:JSON.stringify({pick:0,check:"fees",extra:"ignored"})}}]})}} as unknown as Env);
  expect(await (await run([["prompt",2,3,4]])).json()).toEqual({choice:null});
  expect(await (await run([[2,58,1,0]])).json()).toEqual({choice:{pick:0,check:"fees"}});
});

it("indexes only the published address ranges in all four districts",()=>{
  let total=0;
  for(const [name,district] of buildings){
    if(district===0)continue;
    const floors=levels(name);
    expect(floors.length).toBeGreaterThan(0);
    expect(new Set(floors).size).toBe(floors.length);
    for(const f of floors){
      const options=inventory(name,f);
      expect(new Set(options.map(unit=>unit.code)).size).toBe(options.length);
      for(const unit of options){
        total++;
        if(!unit.kind||unit.gross<=unit.net||unit.net<20)throw Error(name+unit.code);
      }
    }
  }
  expect(total).toBe(16104);
  expect(inventory("BE2",14)).toHaveLength(0);
  expect(inventory("BE2",15)).toHaveLength(15);
  expect(inventory("GH3",20)).toHaveLength(22);
  expect(inventory("GH3",21)).toHaveLength(30);
  expect(inventory("S10.02",3)).toHaveLength(9);
  expect(inventory("S10.02",4)).toHaveLength(21);
});
it("scales polygon area, reflects the entrance and preserves room access",()=>{
  for(const u of inventory("S6.03",12)){
    const doc=planFor("S6.03",12,u);
    const area=doc.rooms.reduce((sum,r)=>{
      const [a,,b]=r.polygon;
      return sum+Math.abs((b[0]-a[0])*(b[1]-a[1]));
    },0);
    expect(area).toBeCloseTo(u.net,4);
    expect(doc.rooms.filter(r=>r.type==="bedroom")).toHaveLength(u.beds);
    for(const r of doc.rooms.filter(r=>["bedroom","bathroom","balcony"].includes(r.type)))
      expect(doc.doors.some(d=>d.connectsRoomIds?.includes(r.id)),u.code+"/"+r.id).toBe(true);
    if(["CH-01","CH-08"].includes(u.code)){
      const entry=doc.walls.find(w=>w.id===doc.doors[0].wallId)!;
      expect(entry.start[1]===0).toBe(u.code==="CH-08");
    }
  }
});
