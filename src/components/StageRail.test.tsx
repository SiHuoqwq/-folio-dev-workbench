import { it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { StageRail } from "./StageRail";
it("browses six phases without moving the active phase", () => {
  const pick = vi.fn();
  render(<StageRail current={3} selected={0} pick={pick} />);
  expect(screen.getAllByRole("button")).toHaveLength(6);
  fireEvent.click(screen.getByRole("button", { name: /测试与调试/ }));
  expect(pick).toHaveBeenCalledWith(4);
  expect(
    screen
      .getByRole("button", { name: /开发实现/ })
      .getAttribute("aria-current"),
  ).toBe("step");
});
