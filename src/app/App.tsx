import { useEffect, useRef, useState } from "react";
import {
  Activity,
  ChevronRight,
  Clock3,
  HardDrive,
  LayoutDashboard,
  Layers3,
  Map,
  Menu,
  Plus,
  PanelLeftClose,
} from "lucide-react";
import {
  loadProjects,
  saveProjects,
  applyChange,
  KEY,
} from "../store/projectStore";
import { createProject, now, uid, stages, type Project } from "../domain/types";
import { ActivityFeed, type View } from "../components/Common";
import { ProjectEditor } from "../components/ProjectEditor";
import { OverviewPage } from "../pages/OverviewPage";
import { Workspace } from "../pages/Workspace";
const names = {
  overview: "工作台总览",
  project: "项目工作区",
  process: "开发全过程",
  activity: "活动记录",
};
function route() {
  const [view, id] = location.hash.slice(1).split("/");
  return {
    view: Object.hasOwn(names, view)
      ? (view as keyof typeof names)
      : ("overview" as const),
    id,
  };
}
function init() {
  try {
    const projects = loadProjects();
    if (localStorage.getItem(KEY) === null) saveProjects(projects);
    return { projects, error: "" };
  } catch {
    return {
      projects: [],
      error: "无法读取本地项目数据，请检查浏览器存储后刷新。",
    };
  }
}
export function App() {
  const [initial] = useState(init),
    [projects, set] = useState(initial.projects),
    [error, alert] = useState(initial.error),
    [page, go] = useState(route),
    [drawer, menu] = useState(false),
    [form, edit] = useState<Project | null>(null);
  const revision = useRef<string | null>(null);
  useEffect(() => {
    try {
      revision.current = localStorage.getItem(KEY);
    } catch {}
    const change = () => {
      go(route());
      menu(false);
      edit(null);
      window.scrollTo(0, 0);
    };
    const sync = (e: StorageEvent) => {
      if (e.key !== KEY && e.key !== null) return;
      try {
        const next = loadProjects();
        revision.current = localStorage.getItem(KEY);
        set(next);
      } catch {
        alert("其他标签页的数据无法读取，请保留当前草稿。");
      }
    };
    window.addEventListener("hashchange", change);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("hashchange", change);
      window.removeEventListener("storage", sync);
    };
  }, []);
  const requestedProject = projects.find((project) => project.id === page.id);
  const projectView = page.view === "project" || page.view === "process";
  const missingProject = projectView && Boolean(page.id) && !requestedProject;
  const p = missingProject ? undefined :
    requestedProject || projects.find((project) => !project.archived) || projects[0];
  const view =
    !p && projectView && !missingProject ? "overview" : page.view;
  function open(id: string, v: View | "activity") {
    location.hash = v + (id ? "/" + id : "");
    menu(false);
  }
  function commit(next: Project[]) {
    try {
      if (initial.error || localStorage.getItem(KEY) !== revision.current)
        throw Error();
      saveProjects(next);
      revision.current = localStorage.getItem(KEY);
      set(next);
      alert("");
      return true;
    } catch {
      alert("保存失败，请检查可用存储空间，或刷新以载入最新项目。");
      return false;
    }
  }
  function add() {
    const n = createProject("");
    n.color = projects.length % 4;
    edit(n);
  }
  function persist(item: Project) {
    const existing = projects.some((p) => p.id === item.id);
    const current = projects.find((p) => p.id === item.id);
    const metadata = {
      name: item.name,
      description: item.description,
      version: item.version,
      github: item.github,
      deploy: item.deploy,
      stage: item.stage,
      archived: item.archived,
    };
    const note =
      current?.stage !== item.stage
        ? "切换阶段 · " + stages[item.stage]
        : "更新项目设置";
    const next = existing
      ? applyChange(projects, item.id, metadata, note)
      : [
          {
            ...item,
            activity: [{ id: uid(), date: now(), title: "创建了项目" }],
          },
          ...projects,
        ];
    if (commit(next)) {
      edit(null);
      if (!existing) open(item.id, "project");
    }
  }
  return (
    <div className="shell">
      {drawer && (
        <button
          className="shade"
          aria-label="收起导航"
          onClick={() => menu(false)}
        />
      )}
      <aside className={"sidebar " + (drawer ? "shown" : "")}>
        <div className="brand">
          <span className="logo">
            <Layers3 />
          </span>
          Folio<span className="branddot">.</span>
        </div>
        <div className="sidecontent">
          <small className="navlabel">工作空间</small>
          <nav>
            {(
              [
                [LayoutDashboard, "overview"],
                [Map, "process"],
                [Activity, "activity"],
              ] as const
            ).map(([Icon, v]) => (
              <button
                disabled={v === "process" && !p}
                className={view === v ? "active" : ""}
                key={v}
                onClick={() => open(p?.id || "", v)}
              >
                <Icon size={17} />
                {names[v]}
              </button>
            ))}
          </nav>
          <div className="navlabel recent">
            我的项目{" "}
            <button aria-label="新增项目" onClick={add}>
              <Plus size={15} />
            </button>
          </div>
          <nav className="shortcuts">
            {projects
              .filter((p) => !p.archived)
              .map((item) => (
                <button
                  className={
                    p?.id === item.id && view === "project" ? "active" : ""
                  }
                  key={item.id}
                  onClick={() => open(item.id, "project")}
                >
                  <i className={"dot c" + (item.color % 4)} />
                  {item.name}
                </button>
              ))}
          </nav>
        </div>
        <div className="local">
          <HardDrive size={17} />
          <div>
            本地工作空间<small>浏览器存储</small>
          </div>
        </div>
      </aside>
      <main>
        <div className="topbar">
          <button
            className="mobilemenu"
            aria-label="导航菜单"
            onClick={() => menu(!drawer)}
          >
            {drawer ? <PanelLeftClose /> : <Menu />}
          </button>
          <span>个人工作空间</span>
          <ChevronRight size={13} />
          <strong>{names[view]}</strong>
          <time>
            <Clock3 size={14} />
            {new Date().toLocaleDateString("zh-CN")}
          </time>
        </div>
        <div className="content">
          {error && <p role="alert">{error}</p>}
          {missingProject ? (
            <section className="panel">
              <h1>此浏览器中找不到该项目</h1>
              <button onClick={() => open("", "overview")}>返回项目目录</button>
            </section>
          ) : view === "overview" ? (
            <OverviewPage projects={projects} open={open} add={add} />
          ) : view === "activity" ? (
            <>
              <div className="pagehead">
                <h1>活动记录</h1>
              </div>
              <ActivityFeed projects={projects} full />
            </>
          ) : (
            p && (
              <Workspace
                key={p.id + view}
                p={p}
                process={view === "process"}
                edit={() => edit(p)}
                update={(changes, msg) => {
                  return commit(applyChange(projects, p.id, changes, msg));
                }}
                navigate={(v) => open(p.id, v)}
              />
            )
          )}
        </div>
      </main>
      {form && (
        <ProjectEditor
          fresh={!projects.some((p) => p.id === form.id)}
          initial={form}
          save={persist}
          close={() => edit(null)}
        />
      )}
    </div>
  );
}
