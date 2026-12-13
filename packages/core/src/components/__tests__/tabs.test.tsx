import * as React from "react";
import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, it, expect, vi } from "vitest";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "../tabs";

const TestTabs = () => (
  <Tabs defaultValue="tab1">
    <TabsList>
      <TabsTrigger value="tab1">Tab 1</TabsTrigger>
      <TabsTrigger value="tab2">Tab 2</TabsTrigger>
    </TabsList>
    <TabsContent value="tab1">Panel One</TabsContent>
    <TabsContent value="tab2">Panel Two</TabsContent>
  </Tabs>
);


// jsdom has no layout: give every tab a `tabWidth`-wide box in a row (100px
// unless a test changes it), and the tablist the row's width, so the sliding
// indicator can be measured.
let tabWidth = 100;
function stubTabLayout() {
  tabWidth = 100;
  return vi
    .spyOn(HTMLElement.prototype, "getBoundingClientRect")
    .mockImplementation(function (this: HTMLElement) {
      const box = (left: number, width: number) =>
        ({
          bottom: 32,
          height: 32,
          left,
          right: left + width,
          top: 0,
          width,
          x: left,
          y: 0,
          toJSON: () => ({}),
        }) as DOMRect;
      if (this.getAttribute("role") === "tab") {
        const tabs = Array.from(
          this.parentElement?.querySelectorAll('[role="tab"]') ?? []
        );
        return box(tabs.indexOf(this) * tabWidth, tabWidth);
      }
      if (this.getAttribute("role") === "tablist") {
        return box(0, this.querySelectorAll('[role="tab"]').length * tabWidth);
      }
      return box(0, 0);
    });
}

// jsdom has no ResizeObserver: a stand-in whose callbacks a test can fire.
function stubResizeObserver() {
  const callbacks: Array<() => void> = [];
  class FakeResizeObserver {
    constructor(callback: () => void) {
      callbacks.push(callback);
    }
    observe() {}
    unobserve() {}
    disconnect() {}
  }
  vi.stubGlobal("ResizeObserver", FakeResizeObserver);
  return () => callbacks.forEach((callback) => callback());
}

describe("Tabs", () => {
  it("renders tab triggers", () => {
    render(<TestTabs />);
    expect(screen.getByRole("tab", { name: "Tab 1" })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "Tab 2" })).toBeInTheDocument();
  });

  it("shows default tab content", () => {
    render(<TestTabs />);
    expect(screen.getByText("Panel One")).toBeVisible();
  });

  it("switches tab content on click", async () => {
    render(<TestTabs />);
    await userEvent.click(screen.getByRole("tab", { name: "Tab 2" }));
    expect(screen.getByText("Panel Two")).toBeVisible();
  });

  it("marks active tab as selected", async () => {
    render(<TestTabs />);
    const tab1 = screen.getByRole("tab", { name: "Tab 1" });
    expect(tab1).toHaveAttribute("data-state", "active");
    await userEvent.click(screen.getByRole("tab", { name: "Tab 2" }));
    expect(tab1).toHaveAttribute("data-state", "inactive");
  });

  it("does not forward className overrides to TabsList", () => {
    render(
      <Tabs defaultValue="a">
        <TabsList {...({ className: "custom-list" } as never)}>
          <TabsTrigger value="a">A</TabsTrigger>
        </TabsList>
        <TabsContent value="a">A content</TabsContent>
      </Tabs>
    );
    expect(screen.getByRole("tablist")).not.toHaveClass("custom-list");
  });

  describe("sliding indicator", () => {
    afterEach(() => {
      vi.restoreAllMocks();
      vi.unstubAllGlobals();
    });

    const indicator = () =>
      document.querySelector<HTMLElement>("[data-tabs-indicator]");

    it("is not drawn until it can be measured; the active tab keeps its own cap", () => {
      render(<TestTabs />);
      // jsdom reports no layout, so there is nothing to measure.
      expect(indicator()).toBeNull();
      expect(screen.getByRole("tab", { name: "Tab 1" })).toHaveAttribute(
        "data-state",
        "active"
      );
    });

    it("sits on the active tab and follows a click", async () => {
      stubTabLayout();
      render(<TestTabs />);
      expect(indicator()).not.toBeNull();
      expect(indicator()).toHaveAttribute("aria-hidden", "true");
      // Placed by its edges against the track: the first of two 100px tabs.
      expect(indicator()!.style.left).toBe("0px");
      expect(indicator()!.style.right).toBe("100px");
      expect(indicator()!.style.top).toBe("0px");
      expect(indicator()!.style.height).toBe("32px");

      await userEvent.click(screen.getByRole("tab", { name: "Tab 2" }));
      await waitFor(() => expect(indicator()!.style.left).toBe("100px"));
      expect(indicator()!.style.right).toBe("0px");
    });

    it("follows a controlled value", async () => {
      stubTabLayout();
      const Controlled = () => {
        const [value, setValue] = React.useState("tab1");
        return (
          <>
            <button type="button" onClick={() => setValue("tab2")}>
              External
            </button>
            <Tabs value={value} onValueChange={setValue}>
              <TabsList>
                <TabsTrigger value="tab1">Tab 1</TabsTrigger>
                <TabsTrigger value="tab2">Tab 2</TabsTrigger>
              </TabsList>
            </Tabs>
          </>
        );
      };
      render(<Controlled />);
      expect(indicator()!.style.left).toBe("0px");
      await userEvent.click(screen.getByRole("button", { name: "External" }));
      await waitFor(() => expect(indicator()!.style.left).toBe("100px"));
    });

    it("keeps arrow-key navigation working", async () => {
      stubTabLayout();
      render(<TestTabs />);
      screen.getByRole("tab", { name: "Tab 1" }).focus();
      await userEvent.keyboard("{ArrowRight}");
      expect(screen.getByRole("tab", { name: "Tab 2" })).toHaveFocus();
      expect(screen.getByRole("tab", { name: "Tab 2" })).toHaveAttribute(
        "data-state",
        "active"
      );
      await waitFor(() => expect(indicator()!.style.left).toBe("100px"));
      expect(indicator()).toHaveAttribute("data-direction", "forward");
    });

    it("doesn't animate where it first appears", () => {
      stubTabLayout();
      render(<TestTabs />);
      expect(indicator()).not.toHaveAttribute("data-direction");
    });

    it("travels forward to a tab on the right and back to one on the left", async () => {
      stubTabLayout();
      render(<TestTabs />);
      await userEvent.click(screen.getByRole("tab", { name: "Tab 2" }));
      await waitFor(() =>
        expect(indicator()).toHaveAttribute("data-direction", "forward")
      );
      await userEvent.click(screen.getByRole("tab", { name: "Tab 1" }));
      await waitFor(() =>
        expect(indicator()).toHaveAttribute("data-direction", "back")
      );
      expect(indicator()!.style.left).toBe("0px");
      expect(indicator()!.style.right).toBe("100px");
    });

    it("jumps to a new size without animating when only sizes change", async () => {
      const resize = stubResizeObserver();
      stubTabLayout();
      render(<TestTabs />);
      await userEvent.click(screen.getByRole("tab", { name: "Tab 2" }));
      await waitFor(() =>
        expect(indicator()).toHaveAttribute("data-direction", "forward")
      );
      const animatedClass = indicator()!.className;

      tabWidth = 150;
      act(() => resize());
      await waitFor(() => expect(indicator()!.style.left).toBe("150px"));
      expect(indicator()).not.toHaveAttribute("data-direction");
      expect(indicator()!.className).not.toBe(animatedClass);
    });
  });

  describe("asChild", () => {
    afterEach(() => {
      vi.restoreAllMocks();
      vi.unstubAllGlobals();
    });

    const AsChildTabs = ({ listRef }: { listRef?: React.Ref<HTMLDivElement> }) => (
      <Tabs defaultValue="a">
        <TabsList asChild ref={listRef}>
          <nav data-testid="custom-list">
            <TabsTrigger value="a">A</TabsTrigger>
            <TabsTrigger value="b">B</TabsTrigger>
          </nav>
        </TabsList>
        <TabsContent value="a">A content</TabsContent>
        <TabsContent value="b">B content</TabsContent>
      </Tabs>
    );

    it("renders the consumer's element as the tablist without throwing", async () => {
      const listRef = React.createRef<HTMLDivElement>();
      render(<AsChildTabs listRef={listRef} />);
      const list = screen.getByRole("tablist");
      expect(list.tagName).toBe("NAV");
      expect(list).toBe(screen.getByTestId("custom-list"));
      expect(listRef.current).toBe(list);
      expect(screen.getAllByRole("tab")).toHaveLength(2);
      screen.getAllByRole("tab").forEach((tab) => expect(list).toContainElement(tab));

      await userEvent.click(screen.getByRole("tab", { name: "B" }));
      expect(screen.getByText("B content")).toBeVisible();
    });

    it("draws the indicator inside the consumer's element and moves it", async () => {
      stubTabLayout();
      render(<AsChildTabs />);
      const list = screen.getByRole("tablist");
      const indicator = list.querySelector<HTMLElement>(":scope > [data-tabs-indicator]");
      expect(indicator).not.toBeNull();
      expect(indicator!.style.left).toBe("0px");

      await userEvent.click(screen.getByRole("tab", { name: "B" }));
      await waitFor(() =>
        expect(
          list.querySelector<HTMLElement>("[data-tabs-indicator]")!.style.left
        ).toBe("100px")
      );
    });
  });
});
