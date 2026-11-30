import { createProject, entry, goals, stages, uid } from "../domain/types";
const examples = [
  [
    "Atlas 设计系统",
    "为团队维护组件、设计变量与交互规范。",
    3,
    [
      "梳理组件清单",
      "确认颜色变量",
      "设计导航结构",
      "编写按钮组件",
      "实现表单组件",
      "验证键盘操作",
    ],
  ],
  [
    "Orbit 数据面板",
    "面向运营团队的实时指标工作区。",
    4,
    ["梳理指标口径", "绘制趋势图", "接入演示数据", "验证筛选联动"],
  ],
  [
    "个人知识花园",
    "整理阅读笔记与主题索引。",
    1,
    ["明确笔记分类", "设计双向链接", "梳理搜索需求"],
  ],
  [
    "Relay 接口服务",
    "统一项目接口与发布流程。",
    2,
    ["梳理接口边界", "定义错误响应", "拆分鉴权任务", "编写接口示例"],
  ],
] as const;
export function seed() {
  return examples.map(([name, description, stage, titles], i) => {
    const p = createProject(name);
    Object.assign(p, {
      id: "demo-" + i,
      description,
      stage,
      color: i,
      version: ["v0.6", "v0.9", "v0.2", "v0.3"][i],
      updated: new Date(Date.now() - i * 3600000).toISOString(),
    });
    p.tasks = titles.map((t, n) =>
      entry(
        t,
        n < stage ? Math.min(n, stage) : stage,
        n < stage ? "已完成" : "进行中",
      ),
    );
    p.tools = [
      "Markdown",
      "Figma",
      "GitHub Issues",
      "Codex",
      "DevTools",
      "Git",
    ].map((t, n) => ({ ...entry(t, n, "工具"), detail: goals[n] }));
    p.tools.push(entry("代码审查", 3, "技能"));
    const log = {
      ...entry("细化" + stages[stage] + "的验收条件", stage),
      detail: "请根据当前阶段目标列出可逐项验证的验收条件。",
      summary: "按主要使用路径整理验收清单。",
      adjustment: "加入键盘操作和空状态检查。",
      result: "已更新阶段任务。",
      relation: p.tasks.at(-1)!.id,
    };
    p.logs = [log];
    if (i < 2)
      p.issues = [
        entry(
          i === 0 ? "表单焦点样式待统一" : "日期筛选边界待验证",
          stage,
          "待回归",
        ),
      ];
    p.activity = [
      { id: uid(), title: "记录了 AI 协作 · " + log.title, date: p.updated },
    ];
    return p;
  });
}
