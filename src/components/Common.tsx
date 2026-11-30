import { useEffect, useRef, useState, type ReactNode } from "react";
import { Layers3, Orbit, Sprout, Workflow, X } from "lucide-react";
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
    [kind, filterKind] = useState("");
  const items = projects
    .filter((p) => !full || !project || p.id === project)
    .flatMap((p) => p.activity.map((a) => ({ ...a, name: p.name })))
    .filter((a) => !full || !kind || a.title.includes(kind))
    .sort((a, b) => b.date.localeCompare(a.date));
  return (
    <section className="activity">
      {full ? (
        <div className="filters">
          <select
            aria-label="活动项目"
            value={project}
            onChange={(e) => filterProject(e.target.value)}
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
            onChange={(e) => filterKind(e.target.value)}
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
      {(full ? items : items.slice(0, 8)).map((a) => (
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
    </section>
  );
}
export type View = "overview" | "project" | "process";
export type Open = (id: string, view: View) => void;
