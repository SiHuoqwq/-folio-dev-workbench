import { useState } from "react";
import { Modal } from "./Common";
import {
  entry,
  issueStates,
  labels,
  stages,
  taskStates,
  type Entry,
  type Kind,
  type Project,
} from "../domain/types";
export const choices: Record<Kind, string[]> = {
  tasks: taskStates,
  issues: issueStates,
  tools: ["工具", "技能"],
  outputs: ["文件", "版本", "测试结果", "链接"],
  logs: [],
};
export function EntryEditor({
  p,
  kind,
  stage,
  existing,
  close,
  save,
}: {
  p: Project;
  kind: Kind;
  stage: number;
  existing?: Entry;
  close: () => void;
  save: (item: Entry) => void;
}) {
  const [item, set] = useState(
    () => existing || entry("", stage, choices[kind][0] || ""),
  );
  const [dragging, setDragging] = useState(false);
  function change<K extends keyof Entry>(key: K, value: Entry[K]) {
    set({ ...item, [key]: value });
  }
  function addImages(files: FileList | null) {
    if (!files?.length) return;
    Array.from(files).forEach((file) => {
      if (!file.type.startsWith("image/")) return;
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === "string") {
          set((current) => ({
            ...current,
            images: [...current.images, reader.result as string],
          }));
        }
      };
      reader.readAsDataURL(file);
    });
  }
  const textField = (
    label: string,
    key: "detail" | "summary" | "adjustment" | "reason" | "result",
    required = false,
  ) => (
    <label>
      {label}
      <textarea
        required={required}
        value={item[key]}
        onChange={(e) => change(key, e.target.value)}
        rows={key === "detail" ? 4 : 2}
      />
    </label>
  );
  const related = [...p.tasks, ...p.issues, ...p.outputs].filter(
    (r) => r.id !== item.id,
  );
  return (
    <Modal title={(existing ? "编辑" : "添加") + labels[kind]} close={close}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (item.title.trim()) save({ ...item, title: item.title.trim() });
        }}
      >
        <label>
          标题
          <input
            required
            autoFocus
            pattern=".*\S.*"
            value={item.title}
            onChange={(e) => change("title", e.target.value)}
          />
        </label>
        <div className="formrow">
          <label>
            所属阶段
            <select
              value={item.stage}
              onChange={(e) => change("stage", Number(e.target.value))}
            >
              {stages.map((s, i) => (
                <option key={s} value={i}>
                  {s}
                </option>
              ))}
            </select>
          </label>
          {!!choices[kind].length && (
            <label>
              {["tasks", "issues"].includes(kind) ? "状态" : "类别"}
              <select
                value={item.state}
                onChange={(e) => change("state", e.target.value)}
              >
                {choices[kind].map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </label>
          )}
        </div>
        {["tasks", "issues"].includes(kind) && (
          <div className="formrow">
            <label>
              {kind === "tasks" ? "优先级" : "严重程度"}
              <select
                value={item.priority}
                onChange={(e) => change("priority", e.target.value)}
              >
                {["低", "普通", "高", "紧急"].map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </label>
            <label>
              负责人
              <input
                value={item.owner}
                onChange={(e) => change("owner", e.target.value)}
              />
            </label>
          </div>
        )}
        {textField(
          kind === "logs"
            ? "发给 AI 的原话"
            : kind === "outputs"
              ? "内容或链接"
              : "说明",
          "detail",
          kind === "logs",
        )}
        {kind === "logs" && (
          <>
            {textField("AI 输出摘要", "summary")}
            {textField("人工调整", "adjustment")}
            {textField("调整原因", "reason")}
            {textField("协作结果", "result")}
          </>
        )}
        {kind === "issues" && (
          <>
            {textField("修复方案", "adjustment")}
            {textField("回归结果", "result")}
          </>
        )}
        {kind === "outputs" && (
          <div className="upload-field">
            <label
              className={"upload-dropzone" + (dragging ? " dragging" : "")}
              onDragEnter={(e) => {
                e.preventDefault();
                setDragging(true);
              }}
              onDragOver={(e) => e.preventDefault()}
              onDragLeave={(e) => {
                if (e.currentTarget === e.target) setDragging(false);
              }}
              onDrop={(e) => {
                e.preventDefault();
                setDragging(false);
                addImages(e.dataTransfer.files);
              }}
            >
              <strong>拖拽图片到这里</strong>
              <span>或点击选择文件</span>
              <input
                type="file"
                accept="image/*"
                multiple
                aria-label="上传图片"
                onChange={(e) => addImages(e.target.files)}
              />
            </label>
            {!!item.images.length && (
              <div className="upload-previews">
                {item.images.map((image, index) => (
                  <div className="upload-preview" key={image}>
                    <img src={image} alt={"已上传图片 " + (index + 1)} />
                    <button
                      type="button"
                      aria-label={"删除图片 " + (index + 1)}
                      onClick={() =>
                        set((current) => ({
                          ...current,
                          images: current.images.filter((_, i) => i !== index),
                        }))
                      }
                    >
                      删除
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
        {["logs", "tasks", "issues"].includes(kind) && (
          <label>
            {kind === "tasks" ? "依赖或关联记录" : "关联任务、问题或版本"}
            <select
              value={item.relation}
              onChange={(e) => change("relation", e.target.value)}
            >
              <option value="">无关联</option>
              {related.map((r) => (
                <option value={r.id} key={r.id}>
                  {r.title}
                </option>
              ))}
            </select>
          </label>
        )}
        <div className="actions">
          <button type="button" onClick={close}>
            取消
          </button>
          <button className="primary">保存记录</button>
        </div>
      </form>
    </Modal>
  );
}
