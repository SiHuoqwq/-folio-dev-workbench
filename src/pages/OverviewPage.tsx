import { useState } from "react";
import {
  ArrowDownWideNarrow,
  ArrowRight,
  ArrowUpRight,
  Box,
  CheckCheck,
  CircleDot,
  FolderKanban,
  GitBranch,
  ListTodo,
  Plus,
  Search,
  Sparkles,
  TriangleAlert,
} from "lucide-react";
import { progress, shortStages, stages, type Project } from "../domain/types";
import { ActivityFeed, Mark, type Open } from "../components/Common";
function Focus({ p, open }: { p: Project; open: Open }) {
  return (
    <section className="focus">
      <div className="blueprint" aria-hidden="true">
        <div className="plates">
          <b />
          <b />
          <b />
          <b />
        </div>
      </div>
      <div className="focuscopy">
        <div className="kicker">
          <span className="pip" />
          当前焦点 <span>/</span> PROJECT FOCUS
        </div>
        <h2>{p.name}</h2>
        <p>{p.description}</p>
        <div className="chips">
          <span>
            <GitBranch size={13} />
            {p.version}
          </span>
          <span>
            <CircleDot size={13} />
            {stages[p.stage]}
          </span>
        </div>
      </div>
      <button className="focuslink" onClick={() => open(p.id, "process")}>
        查看全过程 <ArrowUpRight size={17} />
      </button>
    </section>
  );
}
export function OverviewPage({
  projects,
  open,
  add,
}: {
  projects: Project[];
  open: Open;
  add: () => void;
}) {
  const [query, search] = useState(""),
    [filter, choose] = useState("全部"),
    [sort, order] = useState("最近更新"),
    [phase, setPhase] = useState("");
  const active = projects.filter((p) => !p.archived);
  const focus = [...active].sort((a, b) =>
    b.updated.localeCompare(a.updated),
  )[0];
  const visible = projects
    .filter(
      (p) =>
        p.name.toLowerCase().includes(query.trim().toLowerCase()) &&
        (filter === "全部" || p.archived === (filter === "已归档")) &&
        (phase === "" || p.stage === Number(phase)),
    )
    .sort((a, b) =>
      sort === "项目名称"
        ? a.name.localeCompare(b.name, "zh")
        : b.updated.localeCompare(a.updated),
    );
  const metrics = [
    {
      label: "进行中项目",
      val: active.length,
      icon: FolderKanban,
      color: "c0",
    },
    {
      label: "待完成任务",
      val: active.flatMap((p) => p.tasks).filter((t) => t.state !== "已完成")
        .length,
      icon: ListTodo,
      color: "c1",
    },
    {
      label: "待处理问题",
      val: active.flatMap((p) => p.issues).filter((t) => t.state !== "已解决")
        .length,
      icon: TriangleAlert,
      color: "c3",
    },
    {
      label: "AI 协作记录",
      val: projects.flatMap((p) => p.logs).length,
      icon: Sparkles,
      color: "c2",
    },
  ];
  return (
    <>
      <div className="pagehead">
        <div>
          <h1>工作台总览</h1>
          <p>项目进度、开发任务与 AI 协作动态</p>
        </div>
        <button className="primary" onClick={add}>
          <Plus size={17} />
          新建项目
        </button>
      </div>
      <div className="metrics">
        {metrics.map(({ label, val, icon: Icon, color }) => (
          <div key={label}>
            <span className={"metricicon " + color}>
              <Icon size={20} />
            </span>
            <div>
              <small>{label}</small>
              <strong>{String(val).padStart(2, "0")}</strong>
            </div>
          </div>
        ))}
      </div>
      {focus && <Focus p={focus} open={open} />}
      <section className="directory">
        <div className="sectionhead">
          <h2>
            项目目录 <sup>{projects.length}</sup>
          </h2>
          <div className="search">
            <Search size={15} />
            <input
              placeholder="搜索项目"
              aria-label="搜索项目"
              value={query}
              onChange={(e) => search(e.target.value)}
            />
          </div>
        </div>
        <div className="filters">
          <div className="tabs">
            {["全部", "进行中", "已归档"].map((f) => (
              <button
                key={f}
                aria-pressed={f === filter}
                onClick={() => choose(f)}
              >
                {f}
              </button>
            ))}
          </div>
          <div className="sort">
            <select
              aria-label="阶段筛选"
              value={phase}
              onChange={(e) => setPhase(e.target.value)}
            >
              <option value="">所有阶段</option>
              {stages.map((s, i) => (
                <option key={s} value={i}>
                  {s}
                </option>
              ))}
            </select>
            <ArrowDownWideNarrow size={14} />
            <select
              value={sort}
              aria-label="项目排序"
              onChange={(e) => order(e.target.value)}
            >
              <option>最近更新</option>
              <option>项目名称</option>
            </select>
          </div>
        </div>
        <div className="cards">
          {visible.map((p) => (
            <button
              key={p.id}
              className="projectcard"
              aria-label={p.name + " 进入"}
              onClick={() => open(p.id, "project")}
            >
              <div className="cardtop">
                <Mark color={p.color} />
                <span className="badge">
                  {p.archived ? "已归档" : "进行中"}
                </span>
              </div>
              <h3>{p.name}</h3>
              <p>{p.description || "暂无项目简介"}</p>
              <div className="minirail">
                {shortStages.map((s, i) => (
                  <span
                    key={s}
                    className={
                      i < p.stage ? "past" : i === p.stage ? "current" : ""
                    }
                  >
                    <i />
                    {s}
                  </span>
                ))}
              </div>
              <footer>
                <span>
                  <CheckCheck size={14} />
                  {p.tasks.filter((t) => t.state === "已完成").length}/
                  {p.tasks.length}
                </span>
                <span>
                  <Box size={13} />
                  {progress(p)}%
                </span>
                <ArrowRight size={16} />
              </footer>
            </button>
          ))}
        </div>
        {!visible.length && <p className="empty">没有符合条件的项目。</p>}
      </section>
      <ActivityFeed projects={projects} />
    </>
  );
}
