import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderToString } from "react-dom/server";
import { describe, it, expect, vi, afterEach } from "vitest";
import { RichText } from "../rich-text";

// Tiptap uses DOM APIs — smoke test only
describe("RichText", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("renders without crashing", () => {
    const { container } = render(<RichText onValueChange={vi.fn()} />);
    expect(container.firstChild).toBeInTheDocument();
  });

  it("renders with initial content", () => {
    render(<RichText value="Hello editor" onValueChange={vi.fn()} />);
    expect(screen.getByText("Hello editor")).toBeInTheDocument();
  });

  it("disables every toolbar button when disabled", async () => {
    render(<RichText value="<p>Read only</p>" disabled />);
    const bold = await screen.findByLabelText("Bold");
    const heading = await screen.findByLabelText("Heading 1");
    expect(bold).toBeDisabled();
    expect(heading).toBeDisabled();
  });

  it("server-renders the toolbar, disabled, without the tiptap SSR warning", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const html = renderToString(<RichText value="<p>Draft</p>" />);
    expect(html).toContain('aria-label="Bold"');
    expect(html).toContain('aria-label="Redo"');
    expect(html).toContain("eluan-rich-text-content");
    const logged = [...warn.mock.calls, ...error.mock.calls].flat().join(" ");
    expect(logged).not.toMatch(/immediatelyRender/);
  });

  it("enables the toolbar once the editor mounts", async () => {
    render(<RichText value="<p>Draft</p>" />);
    await waitFor(() => expect(screen.getByLabelText("Bold")).toBeEnabled());
  });

  it("shows the placeholder in an empty editor", async () => {
    const { container } = render(<RichText placeholder="Write a note" />);
    await waitFor(() =>
      expect(container.querySelector('[data-placeholder="Write a note"]')).not.toBeNull()
    );
  });

  it("reports edits through onValueChange", async () => {
    const onValueChange = vi.fn();
    render(<RichText value="<p>Draft</p>" onValueChange={onValueChange} />);
    await waitFor(() => expect(screen.getByLabelText("Heading 1")).toBeEnabled());
    await userEvent.click(screen.getByLabelText("Heading 1"));
    await waitFor(() =>
      expect(onValueChange).toHaveBeenLastCalledWith(expect.stringContaining("<h1>Draft</h1>"))
    );
  });

  it("follows a controlled value", async () => {
    const { rerender } = render(<RichText value="<p>First</p>" onValueChange={vi.fn()} />);
    expect(await screen.findByText("First")).toBeInTheDocument();
    rerender(<RichText value="<p>Second</p>" onValueChange={vi.fn()} />);
    expect(await screen.findByText("Second")).toBeInTheDocument();
    expect(screen.queryByText("First")).not.toBeInTheDocument();
  });
});
