import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Layers3,
  Orbit,
  Sprout,
  Workflow,
  X,
} from "lucide-react";
import type { Project } from "../domain/types";
export function Mark({ color }: { color: number }) {
  const Icon = [Layers3, Orbit, Sprout, Workflow][color % 4] || Layers3;
  return (
    <span className={"mark c" + (color % 4)}>
      <Icon size={22} />
    </span>
  );
}
export function Modal({
  title,
  close,
  children,
}: {
  title: string;
  close: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    d?.showModal();
    return () => d?.close();
  }, []);
  return (
    <dialog
      ref={ref}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div className="dialogbody">
        <header>
          <h2>{title}</h2>
          <button aria-label="关闭" onClick={close}>
            <X size={18} />
          </button>
        </header>
        {children}
      </div>
    </dialog>
  );
}
export function ActivityFeed({
  projects,
  full = false,
}: {
  projects: Project[];
  full?: boolean;
}) {
  const [project, filterProject] = useState(""),
    [kind, filterKind] = useState(""),
    [page, setPage] = useState(0);
  const items = projects
    .filter((p) => !full || !project || p.id === project)
    .flatMap((p) => p.activity.map((a) => ({ ...a, name: p.name })))
    .filter((a) => !full || !kind || a.title.includes(kind))
    .sort((a, b) => b.date.localeCompare(a.date));
  const pageSize = 8;
  const pageCount = Math.max(1, Math.ceil(items.length / pageSize));
  const activePage = Math.min(page, pageCount - 1);
  const pageItems = items.slice(
    activePage * pageSize,
    (activePage + 1) * pageSize,
  );
  function resetPage(callback: (value: string) => void, value: string) {
    setPage(0);
    callback(value);
  }
  return (
    <section className="activity">
      {full ? (
        <div className="filters">
          <select
            aria-label="活动项目"
            value={project}
            onChange={(e) => resetPage(filterProject, e.target.value)}
          >
            <option value="">全部项目</option>
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
          <select
            aria-label="活动类型"
            value={kind}
            onChange={(e) => resetPage(filterKind, e.target.value)}
          >
            <option value="">全部类型</option>
            {[
              "项目",
              "阶段",
              "任务",
              "问题",
              "AI 协作",
              "工具与技能",
              "产出与验证",
            ].map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </div>
      ) : (
        <h2>最近活动</h2>
      )}
      {pageItems.map((a) => (
        <div key={a.id}>
          <i />
          <span>
            {a.title}
            <small>{a.name}</small>
          </span>
          <time>
            {new Date(a.date).toLocaleString("zh-CN", {
              month: "2-digit",
              day: "2-digit",
              hour: "2-digit",
              minute: "2-digit",
            })}
          </time>
        </div>
      ))}
      {!items.length && <p>项目的更新会显示在这里。</p>}
      {items.length > pageSize && (
        <div className="activity-pagination">
          <button
            aria-label="上一页活动"
            disabled={activePage === 0}
            onClick={() => setPage((current) => Math.max(0, current - 1))}
          >
            <ChevronLeft size={14} />
            上一页
          </button>
          <span>
            第 {activePage + 1} / {pageCount} 页
          </span>
          <button
            aria-label="下一页活动"
            disabled={activePage === pageCount - 1}
            onClick={() =>
              setPage((current) => Math.min(pageCount - 1, current + 1))
            }
          >
            下一页
            <ChevronRight size={14} />
          </button>
        </div>
      )}
    </section>
  );
}
export type View = "overview" | "project" | "process";
export type Open = (id: string, view: View) => void;
