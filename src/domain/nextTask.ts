import type { Entry } from "./types";

const states = ["进行中", "待验证", "待开始"];
const priorities = ["紧急", "高", "普通", "低"];

function priority(task: Entry) {
  const index = priorities.indexOf(task.priority);
  return index < 0 ? priorities.indexOf("普通") : index;
}

export function nextTask(tasks: Entry[], stage: number) {
  return tasks
    .filter(task => task.stage === stage && states.includes(task.state))
    .sort((a, b) => states.indexOf(a.state) - states.indexOf(b.state)
      || priority(a) - priority(b))[0];
}
