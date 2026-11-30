import { fireEvent, render, screen } from "@testing-library/react";
import { it, expect } from "vitest";
import { ActivityFeed } from "./components/Common";
import { Workspace } from "./pages/Workspace";
import { loadProjects, createProject, KEY } from "./store/projectStore";
it("normalizes legacy activity dates", () => {
  localStorage.setItem(
    KEY,
    JSON.stringify([{ name: "Older", activity: [{ title: "Created" }] }]),
  );
  expect(loadProjects()[0].activity[0].date).toEqual(expect.any(String));
});
it("keeps the full history available in the archive", () => {
  const p = createProject("Example");
  p.activity = Array.from({ length: 10 }, (_, i) => ({
    id: String(i),
    title: "Activity " + i,
    date: p.updated,
  }));
  render(<ActivityFeed projects={[p]} full />);
  fireEvent.click(screen.getByRole("button", { name: "下一页活动" }));
  expect(screen.getByText("Activity 9")).toBeTruthy();
});
it("paginates activity history without growing the feed", () => {
  const p = createProject("Example");
  p.activity = Array.from({ length: 17 }, (_, i) => ({
    id: String(i),
    title: "Activity " + i,
    date: new Date(Date.now() - i * 1000).toISOString(),
  }));
  render(<ActivityFeed projects={[p]} />);

  expect(screen.getByText("Activity 0")).toBeTruthy();
  expect(screen.queryByText("Activity 8")).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "下一页活动" }));
  expect(screen.getByText("Activity 8")).toBeTruthy();
  expect(screen.getByText("第 2 / 3 页")).toBeTruthy();
});
it("selects the new stage after editing project settings", () => {
  const p = createProject("Example");
  const props = {
    process: true,
    update: () => true,
    navigate: () => {},
    edit: () => {},
  };
  const view = render(<Workspace p={p} {...props} />);
  view.rerender(<Workspace p={{ ...p, stage: 5 }} {...props} />);
  expect(screen.getByText("记录发布版本与交付地址")).toBeTruthy();
});
