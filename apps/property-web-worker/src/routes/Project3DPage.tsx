import { lazy, Suspense } from "react";
import { Link, useParams } from "react-router";
import { PageSkeleton } from "../components/PageSkeleton";
import { useProject } from "../hooks/useProjects";
import { slug as pilot } from "../grand/inventory";

const Explorer = lazy(() => import("../grand/Explorer"));

export default function Project3DPage() {
  const { slug } = useParams<{ slug: string }>();
  const state = useProject(slug);
  if (state.status === "loading") return <PageSkeleton />;
  if (state.status === "error" || !state.data) {
    return <div className="container page-header"><h1>Không tìm thấy dự án</h1><Link to="/projects">← Dự án</Link></div>;
  }
  if (slug === pilot) return <Suspense fallback={<PageSkeleton />}><Explorer /></Suspense>;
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
