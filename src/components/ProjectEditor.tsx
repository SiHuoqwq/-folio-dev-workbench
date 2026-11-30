import { useState } from "react";
import { Modal } from "./Common";
import { stages, type Project } from "../domain/types";
export function ProjectEditor({
  initial,
  fresh,
  close,
  save,
}: {
  initial: Project;
  fresh: boolean;
  close: () => void;
  save: (project: Project) => void;
}) {
  const [p, set] = useState(initial);
  const field = (
    label: string,
    key: "name" | "version" | "github" | "deploy",
    url = false,
  ) => (
    <label>
      {label}
      <input
        type={url ? "url" : "text"}
        required={key === "name"}
        pattern={url ? "https?://.+" : key === "name" ? ".*\\S.*" : undefined}
        value={p[key]}
        onChange={(e) => set({ ...p, [key]: e.target.value })}
      />
    </label>
  );
  return (
    <Modal title={fresh ? "新建项目" : "项目设置"} close={close}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          save({ ...p, name: p.name.trim() });
        }}
      >
        {field("项目名称", "name")}
        <label>
          项目简介
          <textarea
            rows={4}
            value={p.description}
            onChange={(e) => set({ ...p, description: e.target.value })}
          />
        </label>
        <div className="formrow">
          <label>
            当前阶段
            <select
              value={p.stage}
              onChange={(e) => set({ ...p, stage: Number(e.target.value) })}
            >
              {stages.map((s, i) => (
                <option key={s} value={i}>
                  {s}
                </option>
              ))}
            </select>
          </label>
          {field("版本", "version")}
        </div>
        {field("GitHub 地址", "github", true)}
        {field("部署地址", "deploy", true)}
        {!fresh && (
          <label className="inline">
            <input
              type="checkbox"
              checked={p.archived}
              onChange={(e) => set({ ...p, archived: e.target.checked })}
            />
            归档项目
          </label>
        )}
        <div className="actions">
          <button type="button" onClick={close}>
            取消
          </button>
          <button className="primary">{fresh ? "创建项目" : "保存设置"}</button>
        </div>
      </form>
    </Modal>
  );
}
