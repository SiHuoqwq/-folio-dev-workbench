import { Check } from "lucide-react";
import { stages } from "../domain/types";
export function StageRail({
  current,
  selected,
  pick,
}: {
  current: number;
  selected: number;
  pick: (i: number) => void;
}) {
  return (
    <nav className="rail" aria-label="阶段地图">
      {stages.map((s, i) => (
        <button
          key={s}
          onClick={() => pick(i)}
          className={[
            i < current ? "passed" : "",
            selected === i ? "selected" : "",
          ].join(" ")}
          aria-pressed={selected === i}
          aria-current={i === current ? "step" : undefined}
        >
          <i>
            {i < current ? <Check size={13} /> : String(i + 1).padStart(2, "0")}
          </i>
          {s}
        </button>
      ))}
    </nav>
  );
}
