import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { it, expect, vi } from "vitest";
import { createProject } from "../domain/types";
import { EntryEditor } from "./EntryEditor";

it("previews and saves an image attached to an output", async () => {
  const save = vi.fn();
  const file = new File(["image"], "verification.png", { type: "image/png" });
  HTMLDialogElement.prototype.showModal = vi.fn();
  HTMLDialogElement.prototype.close = vi.fn();

  render(
    <EntryEditor
      p={createProject("示例项目")}
      kind="outputs"
      stage={4}
      close={() => {}}
      save={save}
    />,
  );

  fireEvent.change(screen.getByLabelText("上传图片"), {
    target: { files: [file] },
  });
  await waitFor(() =>
    expect(screen.getByAltText("已上传图片 1")).toBeTruthy(),
  );
  fireEvent.change(screen.getByLabelText("标题"), {
    target: { value: "回归截图" },
  });
  fireEvent.submit(screen.getByText("保存记录").closest("form")!);

  expect(save).toHaveBeenCalledWith(
    expect.objectContaining({
      title: "回归截图",
      images: [expect.stringContaining("data:image/png")],
    }),
  );
});

it("accepts an image dropped onto the upload area", async () => {
  const file = new File(["image"], "evidence.png", { type: "image/png" });
  HTMLDialogElement.prototype.showModal = vi.fn();
  HTMLDialogElement.prototype.close = vi.fn();

  render(
    <EntryEditor
      p={createProject("示例项目")}
      kind="outputs"
      stage={4}
      close={() => {}}
      save={() => {}}
    />,
  );

  const dropzone = screen
    .getByText("拖拽图片到这里")
    .closest("label") as HTMLLabelElement;
  fireEvent.drop(dropzone, { dataTransfer: { files: [file] } });

  await waitFor(() =>
    expect(screen.getByAltText("已上传图片 1")).toBeTruthy(),
  );
});
