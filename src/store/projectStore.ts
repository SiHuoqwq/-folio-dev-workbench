import {
  createProject,
  entry,
  labels,
  now,
  uid,
  type Project,
  type Kind,
} from "../domain/types";
import { seed } from "../data/seed";
export { createProject };
export const KEY = "folio.projects.v1";
export function loadProjects(): Project[] {
  const raw = localStorage.getItem(KEY);
  if (raw === null) return seed();
  const parsed: unknown = JSON.parse(raw);
  if (!Array.isArray(parsed)) throw new Error("项目存储格式无法识别");
  return parsed
    .filter((p) => p && typeof p.name === "string")
    .map((p) => {
      const base = createProject(p.name);
      const result = {
        ...base,
        ...p,
        stage:
          Number.isInteger(p.stage) && p.stage >= 0 && p.stage < 6
            ? p.stage
            : 0,
      };
      for (const k of Object.keys(labels) as Kind[])
        result[k] = Array.isArray(p[k])
          ? p[k]
              .filter(
                (e: unknown) => e && typeof e === "object" && "title" in e,
              )
              .map((e: Project[Kind][number]) => ({ ...entry("", 0), ...e }))
          : [];
      result.updated =
        typeof p.updated === "string" && Number.isFinite(Date.parse(p.updated))
          ? p.updated
          : base.updated;
      result.activity = Array.isArray(p.activity)
        ? p.activity
            .filter((a: unknown) => a && typeof a === "object" && "title" in a)
            .map((a: Project["activity"][number]) => ({
              id: a.id || uid(),
              title: String(a.title),
              date: Number.isFinite(Date.parse(a.date))
                ? a.date
                : result.updated,
            }))
        : [];
      return result;
    });
}
export function saveProjects(projects: Project[]) {
  localStorage.setItem(KEY, JSON.stringify(projects));
}
export function applyChange(
  projects: Project[],
  id: string,
  changes: Partial<Project>,
  message: string,
) {
  const date = now();
  return projects.map((p) =>
    p.id === id
      ? {
          ...p,
          ...changes,
          updated: date,
          activity: [{ id: uid(), title: message, date }, ...p.activity],
        }
      : p,
  );
}
