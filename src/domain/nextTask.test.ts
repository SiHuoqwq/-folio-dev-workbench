import { expect, it } from "vitest";
import { entry } from "./types";
import { nextTask } from "./nextTask";

it("continues active work by priority within the current stage", () => {
  const tasks = ["已阻塞","已完成","待开始","待验证","进行中","进行中"].map(state => entry(state, 3, state));
  tasks[5].priority = "高";
  expect(nextTask([entry("其他阶段", 2, "进行中"), ...tasks], 3)).toBe(tasks[5]);
  expect(nextTask(tasks.slice(0, 4), 3)).toBe(tasks[3]);
  expect(nextTask(tasks.slice(0, 2), 3)).toBeUndefined();
});
