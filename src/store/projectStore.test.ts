import { it, expect } from "vitest";
import {
  createProject,
  loadProjects,
  saveProjects,
  applyChange,
  KEY,
} from "./projectStore";
it("preserves empty collections and restores old project defaults", () => {
  localStorage.setItem(KEY, "[]");
  expect(loadProjects()).toEqual([]);
  localStorage.setItem(KEY, JSON.stringify([{ id: "x", name: "旧项目" }]));
  expect(loadProjects()[0].tasks).toEqual([]);
});
it("isolates changes and persists activity together with the edit", () => {
  const a = createProject("A"),
    b = createProject("B");
  const next = applyChange([a, b], a.id, { stage: 4 }, "进入测试");
  saveProjects(next);
  const read = loadProjects();
  expect(read[0].stage).toBe(4);
  expect(read[0].activity[0].title).toBe("进入测试");
  expect(read[1].stage).toBe(0);
});
