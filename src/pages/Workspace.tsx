import { useState, useEffect } from "react";
import { ArrowRight, GitBranch, Map, Plus, Settings2 } from "lucide-react";
import { ActivityFeed, Mark, type View } from "../components/Common";
import { StageRail } from "../components/StageRail";
import { nextTask } from "../domain/nextTask";
import { choices, EntryEditor } from "../components/EntryEditor";
import {
  goals,
  labels,
  progress,
  stages,
  taskStates,
  type Entry,
  type Kind,
  type Project,
  type Update,
} from "../domain/types";
type Editor = { kind: Kind; item?: Entry };
function safeLink(url: string) {
  return /^https?:\/\//i.test(url) ? url : undefined;
}
export function Workspace({
  p,
  process,
  update,
  navigate,
  edit,
}: {
  p: Project;
  process: boolean;
  update: Update;
  navigate: (v: View) => void;
  edit: () => void;
}) {
  const [stage, select] = useState(p.stage),
    [editor, show] = useState<Editor | null>(null),
    [board, toggle] = useState(false);
  useEffect(() => select(p.stage), [p.stage]);
  const scope = process ? stage : p.stage;
  const next = nextTask(p.tasks, scope);
  const blocked = p.tasks.filter(t => t.stage === scope && t.state === "已阻塞");
  const records = (kind: Kind) =>
    p[kind].filter((e) => !process || e.stage === stage);
  function persistEntry(kind: Kind, item: Entry) {
    const existing = p[kind].some((e) => e.id === item.id);
    const next = existing
      ? p[kind].map((e) => (e.id === item.id ? item : e))
      : [item, ...p[kind]];
    return update(
        { [kind]: next },
        (existing ? "更新" : "添加") + labels[kind] + " · " + item.title,
      ) !== false;
  }
  function save(kind: Kind, item: Entry) {
    const saved = persistEntry(kind, item);
    if (saved) show(null);
    return saved;
  }
  function row(kind: Kind, r: Entry) {
    return (
      <div key={r.id} className="record">
        <button className="rowtitle" onClick={() => show({ kind, item: r })}>
          <strong>{r.title}</strong>
          <small>
            {stages[r.stage]}
            {r.owner ? " · " + r.owner : ""}
            {r.result ? " · " + r.result : ""}
          </small>
          {kind === "outputs" && !!r.images.length && (
            <span className="record-images">
              {r.images.map((image, index) => (
                <img
                  key={image}
                  src={image}
                  alt={r.title + " 图片 " + (index + 1)}
                />
              ))}
            </span>
          )}
        </button>
        {["tasks", "issues"].includes(kind) ? (
          <div className="row-controls">
            {kind === "tasks" && (
              <select
                className="task-stage"
                aria-label={r.title + "所属阶段"}
                value={r.stage}
                onChange={(e) => save(kind, { ...r, stage: Number(e.target.value) })}
              >
                {stages.map((s, i) => (
                  <option key={s} value={i}>
                    {s}
                  </option>
                ))}
              </select>
            )}
            <select
              aria-label={r.title + "状态"}
              value={r.state}
              onChange={(e) => save(kind, { ...r, state: e.target.value })}
            >
              {choices[kind].map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </div>
        ) : (
          <button
            onClick={() => show({ kind, item: r })}
            aria-label={"查看" + r.title}
          >
            {r.state && kind !== "logs" ? r.state : "详情"}{" "}
            <ArrowRight size={12} />
          </button>
        )}
      </div>
    );
  }
  function group(kind: Kind) {
    const list = records(kind);
    return (
      <section className="panel" key={kind} id={"group-" + kind} tabIndex={-1}>
        <header>
          <h2>
            {labels[kind]} <sup>{list.length}</sup>
          </h2>
          <div>
            {kind === "tasks" && (
              <button onClick={() => toggle(!board)}>
                {board ? "列表" : "看板"}
              </button>
            )}
            <button
              aria-label={"添加" + labels[kind]}
              onClick={() => show({ kind })}
            >
              <Plus size={16} />
              添加
            </button>
          </div>
        </header>
        {kind === "tasks" && board ? (
          <div className="board">
            {taskStates.map((s) => (
              <div key={s}>
                <small>{s}</small>
                {list.filter((r) => r.state === s).map((r) => row(kind, r))}
              </div>
            ))}
          </div>
        ) : list.length ? (
          list.map((r) => row(kind, r))
        ) : (
          <p className="empty">暂无{labels[kind]}记录</p>
        )}
      </section>
    );
  }
  return (
    <>
      <div className="pagehead">
        <div>
          <div className="projectname">
            <Mark color={p.color} />
            <h1>{p.name}</h1>
          </div>
          <p className="project-description">{p.description}</p>
        </div>
        <button onClick={edit}>
          <Settings2 size={16} />
          项目设置
        </button>
      </div>
      <div className="viewtabs">
        <button aria-pressed={!process} onClick={() => navigate("project")}>
          项目工作区
        </button>
        <button aria-pressed={process} onClick={() => navigate("process")}>
          <Map size={15} />
          开发全过程
        </button>
      </div>
      {process && (
        <>
          <h2 className="striptitle">开发流程地图</h2>
          <StageRail current={p.stage} selected={stage} pick={select} />
        </>
      )}
      <div className="workspace">
        <div>
          <section className="stagehead">
            <small>
              {process ? "阶段目标" : "当前工作"} · {stages[scope]}
            </small>
            <h2>{goals[scope]}</h2>
            {process && scope !== p.stage && (
              <button
                className="stage-action"
                onClick={() =>
                  update({ stage: scope }, "切换至" + stages[scope])
                }
              >
                设为当前阶段
              </button>
            )}
            {!process && (
              <>
                {next ? (
                  <button className="stage-action" onClick={() => show({ kind: "tasks", item: next })}>
                    {next.state === "待验证" ? "去验证" : "继续处理"} · {next.title}
                    <ArrowRight size={15} />
                  </button>
                ) : (
                  <p>本阶段暂无可执行任务。<button className="stage-action" onClick={() => document.getElementById("group-tasks")?.focus()}>查看全部任务</button></p>
                )}
                {blocked.length > 0 && (
                  <details className="blocked-tasks">
                    <summary>需要解除的阻塞 · {blocked.length}</summary>
                    <ul>{blocked.map(task => <li key={task.id}>
                      <button className="stage-action" onClick={() => show({kind: "tasks", item: task})}>{task.title}</button>
                      {" "}{task.reason || "待补充阻塞原因"}
                    </li>)}</ul>
                  </details>
                )}
              </>
            )}
          </section>
          {(["tasks", "issues", "logs", "outputs"] as Kind[]).map(group)}
        </div>
        <aside>
          {group("tools")}
          <section className="panel">
            <header>
              <h2>项目状态</h2>
            </header>
            <dl>
              <dt>当前阶段</dt>
              <dd>{stages[p.stage]}</dd>
              <dt>任务完成</dt>
              <dd>{progress(p)}%</dd>
              <dt>版本</dt>
              <dd>
                <GitBranch size={13} /> {p.version}
              </dd>
              <dt>状态</dt>
              <dd>{p.archived ? "已归档" : "进行中"}</dd>
            </dl>
            {[
              [p.github, "GitHub 仓库"],
              [p.deploy, "部署地址"],
            ].map(
              ([url, label]) =>
                safeLink(url) && (
                  <a key={label} href={url} target="_blank" rel="noreferrer">
                    {label} ↗
                  </a>
                ),
            )}
          </section>
        </aside>
      </div>
      {!process && <ActivityFeed projects={[p]} />}
      {editor && (
        <EntryEditor
          kind={editor.kind}
          p={p}
          stage={scope}
          existing={editor.item}
          close={() => show(null)}
          save={(r) => save(editor.kind, r)}
          saveVerification={(r) => persistEntry("outputs", r)}
        />
      )}
    </>
  );
}
