export const stages = [
  "项目初始化",
  "需求与方案",
  "任务拆解",
  "开发实现",
  "测试与调试",
  "发布与归档",
];
export const goals = [
  "明确目标、使用场景和验收标准",
  "确认功能范围与设计方案",
  "拆分可验证的交付任务",
  "实现功能并记录关键决策",
  "完成回归验证并关闭问题",
  "记录发布版本与交付地址",
];
export const shortStages = ["初始化", "方案", "拆解", "开发", "测试", "发布"];
export type Kind = "tasks" | "issues" | "logs" | "tools" | "outputs";
export const labels: Record<Kind, string> = {
  tasks: "任务",
  issues: "问题",
  logs: "AI 协作",
  tools: "工具与技能",
  outputs: "产出与验证",
};
export const taskStates = ["待开始", "进行中", "待验证", "已完成", "已阻塞"];
export const issueStates = ["新发现", "修复中", "待回归", "已解决"];
export interface Entry {
  id: string;
  title: string;
  stage: number;
  state: string;
  detail: string;
  summary: string;
  adjustment: string;
  reason: string;
  result: string;
  relation: string;
  priority: string;
  owner: string;
  created: string;
  images: string[];
}
export interface Project {
  id: string;
  name: string;
  description: string;
  stage: number;
  color: number;
  archived: boolean;
  version: string;
  github: string;
  deploy: string;
  updated: string;
  tasks: Entry[];
  issues: Entry[];
  logs: Entry[];
  tools: Entry[];
  outputs: Entry[];
  activity: { id: string; title: string; date: string }[];
}
export const uid = () => crypto.randomUUID();
export const now = () => new Date().toISOString();
export function entry(title: string, stage: number, state = "待开始"): Entry {
  return {
    id: uid(),
    title,
    stage,
    state,
    detail: "",
    summary: "",
    adjustment: "",
    reason: "",
    result: "",
    relation: "",
    priority: "普通",
    owner: "",
    created: now(),
    images: [],
  };
}
export function createProject(name: string): Project {
  return {
    id: uid(),
    name,
    description: "",
    stage: 0,
    color: 0,
    archived: false,
    version: "v0.1",
    github: "",
    deploy: "",
    updated: now(),
    tasks: [],
    issues: [],
    logs: [],
    tools: [],
    outputs: [],
    activity: [],
  };
}
export function progress(p: Project) {
  return p.tasks.length
    ? Math.round(
        (100 * p.tasks.filter((t) => t.state === "已完成").length) /
          p.tasks.length,
      )
    : 0;
}
export type Update = (
  changes: Partial<Project>,
  message: string,
) => boolean | void;
