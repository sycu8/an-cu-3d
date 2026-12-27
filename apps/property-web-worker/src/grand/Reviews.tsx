import {useState} from "react";
import {UnitScene} from "./Diagram";
import type {FloorPlanDocument} from "../types";
import "./explorer.css";

type Item={digest:string;url:string;updated:string;state:string;doc:FloorPlanDocument|null};
const labels:Record<string,string>={review:"Chờ duyệt",failed:"Cần kiểm tra ảnh hoặc kết quả AI",approved:"Đã duyệt nội bộ",rejected:"Đã loại",archived:"Đã lưu nguồn"};
export function Reviews({headers}:{headers:Record<string,string>}){
  const [rows,show]=useState<Item[]>([]);
  const [status,tell]=useState("");
  const [busy,disable]=useState(false);
  async function run(action?:string,digest?:string){
    disable(true);
    try{
      const response=await fetch("/api/admin/grand-park/plans",{headers,method:action?"POST":"GET",body:action?JSON.stringify({action,digest}):undefined});
      if(!response.ok)throw Error();
      const data=await response.json() as {rows:Item[];states?:string[]};
      show(data.rows);
      tell(data.states?"Đã xử lý "+data.states.length+" nguồn. Không tải được "+data.states.filter(x=>x==="unavailable").length+" nguồn.":data.rows.length+" hồ sơ gần nhất.");
    }catch{tell("Không đọc được dữ liệu. Kiểm tra phiên đăng nhập, D1 và R2.")}
    finally{disable(false)}
  }
  return <section className="admin-section gp"><h2>Grand Park · Duyệt bản vẽ</h2>
    <p>Thu thập PDF và ảnh S1.01 theo danh sách nguồn cố định. Workers AI chỉ dựng bản nháp theo loại căn. Với ảnh nhiều phương án, chỉ lấy bản bên trái. Không gán các bản nháp này cho căn cụ thể. Duyệt nội bộ không tự công bố.</p>
    <div className="gp-row"><button disabled={busy} onClick={()=>void run()}>Xem hồ sơ</button>
      <button disabled={busy} onClick={()=>void run("refresh")}>Đồng bộ và dựng bản nháp</button></div>
    <p role="status">{busy?"Đang xử lý…":status}</p>
    {rows.map(r=><details key={r.digest}><summary>{labels[r.state]} · {r.updated} UTC</summary>
      <a href={r.url} target="_blank" rel="noreferrer">Mở bản gốc</a>
      {r.doc&&<><h3>{r.doc.label}</h3><UnitScene doc={r.doc} three/>
      {r.state==="review"&&<div className="gp-row"><button disabled={busy} onClick={()=>void run("approved",r.digest)}>Duyệt nội bộ</button>
        <button disabled={busy} onClick={()=>void run("rejected",r.digest)}>Loại bản nháp</button></div>}</>}
    </details>)}
  </section>
}
