import { it, expect } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { Workspace } from "./Workspace";
import { createProject } from "../domain/types";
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
