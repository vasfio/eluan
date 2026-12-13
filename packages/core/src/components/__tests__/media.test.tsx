import { fireEvent, render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import { Image, Video } from "../media";

describe("Image", () => {
  it("renders an image", () => {
    render(<Image src="photo.jpg" alt="A photo" />);
    expect(screen.getByRole("img", { name: "A photo" })).toBeInTheDocument();
  });

  it("has correct src", () => {
    render(<Image src="photo.jpg" alt="Photo" />);
    expect(screen.getByRole("img")).toHaveAttribute("src", "photo.jpg");
  });

  it("does not forward className overrides", () => {
    const { container } = render(
      <Image {...({ className: "custom-img" } as never)} src="x.jpg" alt="x" />
    );
    expect(container.querySelector(".custom-img")).toBeNull();
  });
});

describe("Video", () => {
  it("places the progress fill by a translate, so it can glide between updates", () => {
    const { container } = render(<Video src="clip.mp4" />);
    const video = container.querySelector("video")!;
    const fill = container.querySelector<HTMLElement>("[data-media-progress]")!;
    expect(fill.style.transform).toBe("translateX(-100%)");
    expect(fill.style.width).toBe("");

    Object.defineProperty(video, "duration", { configurable: true, value: 200 });
    Object.defineProperty(video, "currentTime", { configurable: true, value: 50 });
    fireEvent.timeUpdate(video);
    expect(fill.style.transform).toBe("translateX(-75%)");
  });
});
