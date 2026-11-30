import { render, screen } from "@testing-library/react";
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
  expect(screen.getByText("Activity 9")).toBeTruthy();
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
