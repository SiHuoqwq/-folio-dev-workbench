import { it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { OverviewPage } from "./OverviewPage";
import { seed } from "../data/seed";
it("opens a project from a filtered directory", () => {
  const items = seed(),
    open = vi.fn();
  render(<OverviewPage projects={items} open={open} add={() => {}} />);
  fireEvent.change(screen.getByPlaceholderText("搜索项目"), {
    target: { value: "Orbit" },
  });
  fireEvent.click(screen.getByRole("button", { name: /Orbit 数据面板.*进入/ }));
  expect(open).toHaveBeenCalledWith(items[1].id, "project");
});
