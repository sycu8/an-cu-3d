import { describe, expect, it } from "vitest";
import { parseFloorPlanDocument } from "@ancu/shared";
import { blank, range, scenario, selection, units, suitability, legacy } from "./inventory";
import { buildPlan } from "./model";
import { parseDraft } from "../worker/plan-import";
import worker from "../worker/index";
import type { Env } from "../worker/types";

describe("The Rainbow S1.01",()=>{
  it("resolves 437 unique addresses with consistent counts, openings and floor areas",()=>{
    const codes=new Set<string>();
    for(const u of units){
      const doc=parseFloorPlanDocument(buildPlan(u));
      expect(doc.rooms.filter(r=>r.type==="bedroom")).toHaveLength(u.beds);
      expect(doc.source.verificationStatus).toBe("illustrative");
      for(const r of doc.rooms.filter(room=>["bedroom","bathroom","balcony"].includes(room.type))){
        expect(doc.doors.some(d=>d.connectsRoomIds?.includes(r.id)),u.code+" "+r.name).toBe(true);
      }
      expect(doc.netAreaSqM).toBeLessThan(u.gross);
      for(const opening of [...doc.windows,...doc.doors]){
        const a=doc.walls.find(w=>w.id===opening.wallId)!;
        expect(opening.offsetM).toBeGreaterThanOrEqual(0);
        expect(opening.offsetM+opening.widthM).toBeLessThanOrEqual(Math.hypot(a.start[0]-a.end[0],a.start[1]-a.end[1])+.001);
      }
      for(const floor of range){
        const loc=selection(new URLSearchParams({floor:String(floor),unit:u.code,view:"2d"}));
        expect(loc?.unit).toBe(u);
        codes.add(loc?.floor+"/"+loc?.unit.code);
      }
    }
    for(const u of units.filter(item=>item.kind==="Studio")){
      const plan=buildPlan(u);
      expect(plan.rooms.filter(r=>r.type==="living")).toHaveLength(1);
      expect(plan.rooms.some(r=>r.name==="Khu ngủ")).toBe(true);
    }
    for(const u of units.filter(item=>item.kind==="2PN")){
      expect(buildPlan(u).rooms.filter(r=>r.type==="balcony")).toHaveLength(2);
    }
    expect(codes.size).toBe(437);
    expect(legacy("3br","3d")).toContain("CH-06");
    expect(suitability(units[5],3,true)).toContain("Thiếu 1");
    expect(buildPlan(units[3]).rooms[0].polygon).not.toEqual(buildPlan(units[4]).rooms[0].polygon);
    for(const bad of ["tower=S1.02","floor=26","floor=2","floor=3.5","unit=CH-20","view=unknown"])expect(selection(new URLSearchParams(bad))).toBeNull();
  });
  it("separates debt from operating yield and rejects incomplete data",()=>{
    expect(scenario(units[0],blank)).toBeNull();
    const terms={price:"3000",setup:"100",empty:"1",rent:"15",costs:"2",debt:"10"};
    const result=scenario(units[0],terms)!;
    expect(result.annual).toEqual(21);
    expect(result.yield).toBeCloseTo(141/3100*100);
    expect(scenario(units[0],{...terms,empty:"13"})).toBeNull();
  });
  it("keeps AI geometry private and rejects mismatches and overlaps",async()=>{
    const input=JSON.stringify({w:6,h:4,entry:2,zones:[["bedroom",0,0,3,4],["living",3,0,3,4]]});
    expect(parseFloorPlanDocument(parseDraft(input,1)).publicationState).toBe("needs_review");
    expect(()=>parseDraft(input,2)).toThrow();
    expect(()=>parseDraft(input.replace('"living",3','"living",2'),1)).toThrow();
    for(const method of ["GET","POST"]){
      const res=await worker.fetch(new Request("https://home.orangecloud.vn/api/admin/grand-park/plans",{method}),{} as Env);
      expect(res.status).toBe(401);
    }
    const res=await worker.fetch(new Request("https://home.orangecloud.vn/api/media/private-plans/draft.json"),{} as Env);
    expect(res.status).toBe(400);
  });
});

import {checkSize,emptySize} from "./measure";
it("uses visit measurements only, budgeting for the requested walkway",()=>{
  expect(checkSize(emptySize)).toBeNull();
  const entered={width:"160",depth:"200",space:"168",length:"240",clearance:"50"};
  expect(checkSize(entered)).toEqual({across:8,front:-10,ok:false});
  expect(checkSize({...entered,clearance:"40"})?.ok).toBe(true);
  expect(checkSize({...entered,depth:"-3"})).toBeNull();
});
it("can disable the pilot without editing any inventory",async()=>{
  const get=(path:string)=>worker.fetch(new Request("https://home.orangecloud.vn/api/"+path),{GRAND_PARK_ENABLED:"0"} as Env);
  expect(await (await get("grand-park/config")).json()).toMatchObject({enabled:false});
  expect((await get("projects/vinhomes-grand-park/S1.01/3/CH-04")).status).toBe(404);
  expect((await get("grand-park/events/plan")).status).toBe(204);
  expect((await get("grand-park/events/user-price")).status).toBe(404);
});
