import { Link } from "react-router";
import { BRAND, TAGLINE } from "@ancu/shared";
import { FAQ } from "../seo/site-copy";
import { ProjectCard } from "../components/ProjectCard";
import { ProjectSearchPanel } from "../components/ProjectSearchPanel";

import { useProjectSummaries } from "../hooks/useProjects";
import { districtProjectCounts, listDistrictOptions } from "../lib/projectFilters";
import skyline from "../assets/riverside.webp";
import "./HomePage.css";

const TOOLS = [
  {
    to: "/tools/loan",
    title: "Tính khoản vay",
    desc: "Ước tính trả góp theo lãi Big 4 — có nguồn, không báo giá ngân hàng.",
  },
  {
    to: "/tools/investment",
    title: "Phân tích phù hợp",
    desc: "Ngân sách, không gian, đi lại — xếp hạng dự án theo tiêu chí của bạn.",
  },
  {
    to: "/map",
    title: "Tiện ích xung quanh",
    desc: "Lọc trường học, bệnh viện, công viên trên bản đồ dự án.",
  },
  {
    to: "/compare",
    title: "So sánh dự án",
    desc: "Đối chiếu tối đa 3 dự án với trọng số bạn chọn.",
  },
] as const;

const BUYER_STEPS = [
  {
    step: 1,
    title: "Lập kế hoạch",
    points: ["Chọn loại hình & khu vực", "Khung ngân sách thật", "Hồ sơ tín dụng"],
  },
  {
    step: 2,
    title: "Tìm & lọc",
    points: ["Tiêu chí nâng cao", "Tiện ích xung quanh", "Nguồn giá rõ ràng"],
  },
  {
    step: 3,
    title: "Hiểu căn nhà",
    points: ["Mặt bằng tin cậy", "Không gian 2D/3D", "Điểm phù hợp"],
  },
  {
    step: 4,
    title: "Vay & tài chính",
    points: ["Ước tính khoản vay", "Khả năng trả góp", "Rủi ro lãi suất"],
  },
  {
    step: 5,
    title: "Quyết định",
    points: ["So sánh dự án", "Pháp lý & bàn giao", "Nguồn dữ liệu"],
  },
  {
    step: 6,
    title: "Vào ở",
    points: ["Showroom nội thất", "Tiện ích khu vực", "Theo dõi sau mua"],
  },
] as const;

export default function HomePage() {
  const state = useProjectSummaries();

  const projects = state.status==="loading"?[]:(state.data??[]);
  const featured = projects.slice(0, 6);
  const districts = listDistrictOptions(projects);
  const areaCounts = districtProjectCounts(projects);

  return (
    <div className="home">
      <div className="container ac-intro">
        <section className="ac-panorama" aria-label={BRAND}>
          <img fetchPriority="high" src={skyline} alt="" />
          <div className="ac-copy">
            <p>AN CƯ <span>/</span> 3D</p>
            <h1>{TAGLINE}</h1>
            <Link to="/projects/vinhomes-grand-park/3d">Khám phá Grand Park <span aria-hidden="true">↗</span></Link>
          </div>
          <small>Phối cảnh minh họa</small>
        </section>
        <div className="ac-start">
          <nav aria-label="Khám phá theo loại nhà">{[
            ["Căn hộ","Chọn tòa, tầng và căn","/projects","M5 21V3H16V21M16 10H21V21M9 7H12M9 11H12M9 15H12M3 21H22"],
            ["Nhà phố","Liền kề và shophouse","/projects?type=house","M2 9L7 4L12 9V21H2ZM12 9L17 4L22 9V21H12M6 21V15H8V21M16 13H18"],
            ["Biệt thự","Sân vườn và villa ven sông","/projects?type=villa","M2 21H22M4 21V9L12 4L20 9V21M3 13H21M10 21V16H14V21M11 9H13"],
          ].map(([label,note,url,path])=><Link key={url} to={url}><svg viewBox="0 0 24 24" width="32" height="32" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" aria-hidden="true"><path d={path}/></svg>
            <span><strong>{label}</strong><small>{note}</small></span><span aria-hidden="true">→</span></Link>)}</nav>
          <ProjectSearchPanel variant="hero" districts={districts} mode="navigate" />
          {state.status==="error"&&<p role="alert">Chưa tải được danh sách căn hộ. Bạn vẫn có thể xem Grand Park và nhà thấp tầng.</p>}
        </div>
        <div className="ac-highlight">
          <div><p className="ac-kicker">TP.HCM · 4 phân khu căn hộ</p><h2>Vinhomes Grand Park</h2>
          <p>Chọn một trong 49 tòa để xem mặt bằng, giá tham khảo và dòng tiền cho thuê.</p></div>
          <div><Link to="/projects/vinhomes-grand-park/3d?tower=S6.03&floor=12&unit=CH-01&view=3d">Tham quan căn mẫu ↗</Link>
          <Link to="/projects/vinhomes-grand-park/3d?view=advisor">Tư vấn chọn căn →</Link></div>
        </div>
      </div>
      <section id="tools" className="home-tools">
        <div className="container">
          <header className="section-head section-head--row">
            <div>
              <h2>Tính toán trước khi mua</h2>
              <p className="section-desc">
                Ước tính khoản vay, xem tiện ích và so sánh các dự án.
              </p>
            </div>
            <Link to="/tools" className="section-link">
              Tất cả công cụ
            </Link>
          </header>
          <ul className="home-tools-rail">
            {TOOLS.map((tool, i) => (
              <li key={tool.to} style={{ animationDelay: `${i * 60}ms` }}>
                <Link to={tool.to} className="home-tool-link">
                  <strong>{tool.title}</strong>
                  <span>{tool.desc}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="featured" className="container home-featured">
        <header className="section-head section-head--row">
          <div>
            <h2>Dự án nổi bật</h2>
            <p className="section-desc">Xem thông tin dự án và nguồn dữ liệu.</p>
          </div>
          <Link to="/projects" className="section-link">
            Tất cả dự án
          </Link>
        </header>
        <div className="home-project-rail" role="list">
          {featured.map((p, i) => (
            <div
              key={p.id}
              role="listitem"
              className="home-card-enter"
              style={{ animationDelay: `${Math.min(i, 5) * 70}ms` }}
            >
              <ProjectCard project={p} />
            </div>
          ))}
        </div>
      </section>

      <section className="home-areas" aria-labelledby="areas-heading">
        <div className="container">
          <header className="section-head">
            <h2 id="areas-heading">Dự án theo khu vực</h2>
            <p className="section-desc">Chọn khu vực để xem các dự án đã có trong danh mục.</p>
          </header>
          <ul className="home-areas-grid">
            {areaCounts.map((area, i) => (
              <li key={area.district} style={{ animationDelay: `${i * 50}ms` }}>
                <Link
                  to={`/projects?district=${encodeURIComponent(area.district)}`}
                  className="home-area-link"
                >
                  <strong>{area.district}</strong>
                  <span>
                    {area.count} dự án
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="home-guide container" aria-labelledby="guide-heading">
        <header className="section-head section-head--row">
          <div>
            <h2 id="guide-heading">Cẩm nang mua nhà lần đầu</h2>
            <p className="section-desc">Sáu bước từ lập kế hoạch đến nhận nhà.</p>
          </div>
          <Link to="/blog" className="section-link">
            Kiến thức BĐS
          </Link>
        </header>
        <ol className="home-guide-steps">
          {BUYER_STEPS.map((item) => (
            <li key={item.step}>
              <p className="home-guide-stepnum">Bước {item.step}</p>
              <h3>{item.title}</h3>
              <ul>
                {item.points.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
        <div className="home-guide-cta">
          <Link to="/tools/loan" className="btn btn-secondary">
            Bắt đầu với tính vay
          </Link>
          <Link to="/compare" className="btn btn-ghost">
            So sánh dự án
          </Link>
        </div>
      </section>

      <section className="home-faq container" id="faq" aria-labelledby="faq-heading">
        <header className="section-head">
          <h2 id="faq-heading">Câu hỏi thường gặp</h2>
          <p className="section-desc">
            AnCư 3D là một phần của <a href="https://orangecloud.vn/">Orange Cloud</a>.
            {" "}
            <span lang="en">Frequently asked questions.</span>
          </p>
        </header>
        <div className="home-faq-list">
          {FAQ.map((item) => (
            <article key={item.qVi} className="home-faq-item">
              <h3>{item.qVi}</h3>
              <p>{item.aVi}</p>
              <h3 lang="en">{item.qEn}</h3>
              <p lang="en">{item.aEn}</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
