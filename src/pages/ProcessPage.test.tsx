import { it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { Workspace } from "./Workspace";
import { createProject, entry } from "../domain/types";
it("displays all six phases and offers adding a tool in an empty phase", () => {
  render(
    <Workspace
      p={createProject("新项目")}
      process
      update={() => {}}
      navigate={() => {}}
      edit={() => {}}
    />,
  );
  fireEvent.click(screen.getByRole("button", { name: /测试与调试/ }));
  expect(screen.getByText("完成回归验证并关闭问题")).toBeTruthy();
  expect(screen.getByRole("button", { name: "添加工具与技能" })).toBeTruthy();
});

it("changes a task's phase directly from the task row", () => {
  const project = createProject("新项目");
  project.tasks = [entry("标记已读", 0, "待开始")];
  const update = vi.fn(() => true);

  render(
    <Workspace
      p={project}
      process={false}
      update={update}
      navigate={() => {}}
      edit={() => {}}
    />,
  );

  fireEvent.change(screen.getByLabelText("标记已读所属阶段"), {
    target: { value: "4" },
  });

  expect(update).toHaveBeenCalledWith(
    expect.objectContaining({
      tasks: [expect.objectContaining({ title: "标记已读", stage: 4 })],
    }),
    "更新任务 · 标记已读",
  );
});

it("keeps the phase action readable on the dark stage panel", () => {
  const project = createProject("新项目");
  project.stage = 4;

  render(
    <Workspace
      p={project}
      process
      update={() => true}
      navigate={() => {}}
      edit={() => {}}
    />,
  );
  fireEvent.click(screen.getByRole("button", { name: /项目初始化/ }));

  expect(
    screen.getByRole("button", { name: "设为当前阶段" }).classList.contains("stage-action"),
  ).toBe(true);
});
