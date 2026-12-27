import { useEffect, useState, lazy, Suspense } from "react";
import { Link, useParams } from "react-router";
import { PageSkeleton } from "../components/PageSkeleton";
import { useProject } from "../hooks/useProjects";
import { brochure, slug as pilot } from "../grand/inventory";

const Explorer = lazy(() => import("../grand/Explorer"));

function Pilot(){
  const [enabled,setEnabled]=useState<boolean|null>(null);
  useEffect(()=>{
    const c=new AbortController();
    const timeout=setTimeout(()=>c.abort(),3000);
    let mounted=true;
    fetch("/api/grand-park/config",{signal:c.signal,cache:"no-store"})
      .then(async r=>r.ok?(await r.json() as {enabled?:boolean}).enabled!==false:true)
      .catch(()=>true).then(value=>{if(mounted)setEnabled(value)})
      .finally(()=>clearTimeout(timeout));
    return ()=>{mounted=false;clearTimeout(timeout);c.abort()};
  },[]);
  if(enabled===null)return <PageSkeleton/>;
  if(!enabled)return <div className="container page-header"><h1>Vinhomes Grand Park</h1>
    <p>Trình xem căn hộ đang được bảo trì. Bạn vẫn có thể xem tài liệu tầng 3–25 của S1.01.</p>
    <a className="btn btn-primary" href={brochure+"#page=2"}>Bản vẽ tầng điển hình</a>{" "}
    <Link to={"/projects/"+pilot}>Về dự án</Link></div>;
  return <Suspense fallback={<PageSkeleton />}><Explorer /></Suspense>;
}

export default function Project3DPage() {
  const { slug } = useParams<{ slug: string }>();
  const state = useProject(slug);
  if (state.status === "loading") return <PageSkeleton />;
  if (state.status === "error" || !state.data) {
    return <div className="container page-header"><h1>Không tìm thấy dự án</h1><Link to="/projects">← Dự án</Link></div>;
  }
  if (slug === pilot) return <Pilot/>;
  const project = state.data;
  return <div className="container page-header">
    <Link to={"/projects/"+slug}>← {project.name}</Link>
    <h1>Khám phá {project.name}</h1>
    <p>Chưa có đường bao và vị trí từng tòa để dựng mô hình toàn khu.</p>
    {project.handoverUnits?.map(p=><p key={p.id}>{p.label}</p>)}
    <Link className="btn btn-primary" to={"/projects/"+slug+"/apartments"}>Xem căn hộ</Link>{" "}
    <Link className="btn btn-secondary" to={"/map?project="+slug}>Vị trí và tiện ích</Link>
  </div>;
}
