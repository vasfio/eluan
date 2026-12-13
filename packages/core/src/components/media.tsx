import * as React from "react"
import * as stylex from "@stylexjs/stylex"
import { Loader2, Maximize, Pause, Play, Volume2, VolumeX } from "lucide-react"

import { motion } from "./motion-shared"

export type MediaRatio = "auto" | "square" | "video" | "portrait" | "wide"
export type MediaRounded = "none" | "sm" | "md" | "lg" | "xl" | "full"

type MediaVariantOptions = {
  ratio?: MediaRatio | null
  rounded?: MediaRounded | null
}

const mediaVariants = (_options?: MediaVariantOptions) => ""

export interface ImageProps
  extends Omit<React.ImgHTMLAttributes<HTMLImageElement>, "className" | "style">,
    MediaVariantOptions {
  fallback?: React.ReactNode
}

const Image = React.forwardRef<HTMLImageElement, ImageProps>(
  (
    {
      ratio = "auto",
      rounded = "md",
      fallback,
      alt,
      onError,
      onLoad,
      ...props
    },
    ref
  ) => {
    const [error, setError] = React.useState(false)
    const [loading, setLoading] = React.useState(true)
    const mediaRatio = ratio ?? "auto"
    const mediaRounded = rounded ?? "md"

    if (error && fallback) {
      return (
        <div
          {...stylex.props(
            styles.frame,
            ratioStyles[mediaRatio],
            roundedStyles[mediaRounded],
            styles.fallbackFrame
          )}
        >
          {fallback}
        </div>
      )
    }

    return (
      <div {...stylex.props(styles.frame, ratioStyles[mediaRatio], roundedStyles[mediaRounded])}>
        {loading && (
          <div {...stylex.props(styles.loadingOverlay)} role="status" aria-label="Loading image">
            <Loader2 aria-hidden="true" {...stylex.props(styles.spinner, motion.spin)} />
          </div>
        )}
        <img
          ref={ref}
          alt={alt}
          onError={(event) => {
            setError(true)
            onError?.(event)
          }}
          onLoad={(event) => {
            setLoading(false)
            onLoad?.(event)
          }}
          {...props}
          {...stylex.props(styles.media, roundedStyles[mediaRounded])}
        />
      </div>
    )
  }
)
Image.displayName = "Image"

export interface VideoProps
  extends Omit<React.VideoHTMLAttributes<HTMLVideoElement>, "className" | "style">,
    MediaVariantOptions {
  showControls?: boolean
}

const Video = React.forwardRef<HTMLVideoElement, VideoProps>(
  (
    {
      ratio = "video",
      rounded = "md",
      showControls = true,
      onTimeUpdate,
      onPlay,
      onPause,
      ...props
    },
    ref
  ) => {
    const videoRef = React.useRef<HTMLVideoElement>(null)
    const [isPlaying, setIsPlaying] = React.useState(false)
    const [isMuted, setIsMuted] = React.useState(false)
    const [progress, setProgress] = React.useState(0)
    const [controlsVisible, setControlsVisible] = React.useState(false)
    const mediaRatio = ratio ?? "video"
    const mediaRounded = rounded ?? "md"

    React.useImperativeHandle(ref, () => videoRef.current!)

    const togglePlay = () => {
      if (!videoRef.current) return

      if (isPlaying) {
        videoRef.current.pause()
      } else {
        videoRef.current.play()
      }
    }

    const toggleMute = () => {
      if (!videoRef.current) return

      videoRef.current.muted = !isMuted
      setIsMuted(!isMuted)
    }

    const handleTimeUpdate = (event: React.SyntheticEvent<HTMLVideoElement>) => {
      if (videoRef.current) {
        const duration = videoRef.current.duration
        setProgress(duration ? (videoRef.current.currentTime / duration) * 100 : 0)
      }

      onTimeUpdate?.(event)
    }

    const handleFullscreen = () => {
      if (!videoRef.current) return

      if (document.fullscreenElement) {
        document.exitFullscreen()
      } else {
        videoRef.current.requestFullscreen()
      }
    }

    return (
      <div
        onFocusCapture={() => setControlsVisible(true)}
        onBlurCapture={() => setControlsVisible(false)}
        onMouseEnter={() => setControlsVisible(true)}
        onMouseLeave={() => setControlsVisible(false)}
        {...stylex.props(styles.frame, ratioStyles[mediaRatio], roundedStyles[mediaRounded])}
      >
        <video
          ref={videoRef}
          onTimeUpdate={handleTimeUpdate}
          onPlay={(event) => {
            setIsPlaying(true)
            onPlay?.(event)
          }}
          onPause={(event) => {
            setIsPlaying(false)
            onPause?.(event)
          }}
          {...props}
          {...stylex.props(styles.media)}
        />
        {showControls && (
          <div {...stylex.props(styles.controls, motion.state, controlsVisible && styles.controlsVisible)}>
            <div {...stylex.props(styles.progressTrack)}>
              <div
                data-media-progress=""
                {...stylex.props(styles.progressFill, motion.slide)}
                style={{ transform: `translateX(-${100 - progress}%)` }}
              />
            </div>
            <div {...stylex.props(styles.controlRow)}>
              <button
                type="button"
                onClick={togglePlay}
                aria-label={isPlaying ? "Pause" : "Play"}
                {...stylex.props(styles.controlButton, motion.press)}
              >
                {isPlaying ? (
                  <Pause aria-hidden="true" {...stylex.props(styles.controlIcon)} />
                ) : (
                  <Play aria-hidden="true" {...stylex.props(styles.controlIcon)} />
                )}
              </button>
              <button
                type="button"
                onClick={toggleMute}
                aria-label={isMuted ? "Unmute" : "Mute"}
                {...stylex.props(styles.controlButton, motion.press)}
              >
                {isMuted ? (
                  <VolumeX aria-hidden="true" {...stylex.props(styles.controlIcon)} />
                ) : (
                  <Volume2 aria-hidden="true" {...stylex.props(styles.controlIcon)} />
                )}
              </button>
              <div {...stylex.props(styles.spacer)} />
              <button
                type="button"
                onClick={handleFullscreen}
                aria-label="Toggle fullscreen"
                {...stylex.props(styles.controlButton, motion.press)}
              >
                <Maximize aria-hidden="true" {...stylex.props(styles.controlIcon)} />
              </button>
            </div>
          </div>
        )}
      </div>
    )
  }
)
Video.displayName = "Video"

// Motion: the image loading indicator is a spinner (motion.spin). The video
// controls fade in and out with motion.state; their buttons press
// (motion.press) and their hover is gated to fine pointers. The progress fill
// is placed by a translate, as Progress's is, and glides between
// `timeupdate`s with motion.slide (--motion-slide-duration, --ease-in-out;
// instant under reduced motion) instead of stepping.
const styles = stylex.create({
  frame: {
    overflow: "hidden",
    position: "relative",
  },
  ratioAuto: {
    aspectRatio: "auto",
  },
  ratioSquare: {
    aspectRatio: "1 / 1",
  },
  ratioVideo: {
    aspectRatio: "16 / 9",
  },
  ratioPortrait: {
    aspectRatio: "3 / 4",
  },
  ratioWide: {
    aspectRatio: "21 / 9",
  },
  roundedNone: {
    borderRadius: 0,
  },
  roundedSm: {
    borderRadius: "var(--curves-sm)",
  },
  roundedMd: {
    borderRadius: "var(--curves-md)",
  },
  roundedLg: {
    borderRadius: "var(--curves-lg)",
  },
  roundedXl: {
    borderRadius: "var(--curves-xl)",
  },
  roundedFull: {
    borderRadius: "var(--radius-radius-full)",
  },
  fallbackFrame: {
    alignItems: "center",
    backgroundColor: "var(--container-bg-alt)",
    display: "flex",
    justifyContent: "center",
  },
  loadingOverlay: {
    alignItems: "center",
    backgroundColor: "var(--container-bg-alt)",
    bottom: 0,
    display: "flex",
    justifyContent: "center",
    left: 0,
    position: "absolute",
    right: 0,
    top: 0,
  },
  spinner: {
    color: "var(--container-fg-alt)",
    height: "var(--size-sm)",
    width: "var(--size-sm)",
  },
  media: {
    height: "100%",
    objectFit: "cover",
    width: "100%",
  },
  controls: {
    backgroundImage: "linear-gradient(to top, rgb(0 0 0 / 0.6), transparent)",
    bottom: 0,
    left: 0,
    opacity: 0,
    padding: "var(--spacing-md)",
    position: "absolute",
    right: 0,
  },
  controlsVisible: {
    opacity: 1,
  },
  progressTrack: {
    backgroundColor: "rgb(255 255 255 / 0.3)",
    borderRadius: "var(--radius-radius-full)",
    height: "var(--spacing-xs)",
    marginBottom: "var(--spacing-sm)",
    overflow: "hidden",
    width: "100%",
  },
  progressFill: {
    backgroundColor: "var(--container-fg-inverse)",
    height: "100%",
    width: "100%",
  },
  controlRow: {
    alignItems: "center",
    display: "flex",
    gap: "var(--spacing-sm)",
  },
  // The focus ring is an outline, not a box-shadow, so it stays instant under
  // motion.press (which fades box-shadow with the other state properties).
  controlButton: {
    backgroundColor: {
      default: "transparent",
      ":hover": {
        default: null,
        "@media (hover: hover) and (pointer: fine)": "rgb(255 255 255 / 0.2)",
      },
    },
    borderWidth: 0,
    borderRadius: "var(--radius-radius-full)",
    color: "var(--container-fg-inverse)",
    cursor: "pointer",
    padding: "var(--spacing-xxs)",
    ":focus": {
      outlineStyle: "none",
    },
    ":focus-visible": {
      outlineColor: "var(--container-fg-inverse)",
      outlineOffset: 0,
      outlineStyle: "solid",
      outlineWidth: 1,
    },
  },
  controlIcon: {
    height: "var(--size-xs)",
    width: "var(--size-xs)",
  },
  spacer: {
    flex: 1,
  },
})

const ratioStyles = {
  auto: styles.ratioAuto,
  square: styles.ratioSquare,
  video: styles.ratioVideo,
  portrait: styles.ratioPortrait,
  wide: styles.ratioWide,
} satisfies Record<MediaRatio, stylex.StyleXStyles>

const roundedStyles = {
  none: styles.roundedNone,
  sm: styles.roundedSm,
  md: styles.roundedMd,
  lg: styles.roundedLg,
  xl: styles.roundedXl,
  full: styles.roundedFull,
} satisfies Record<MediaRounded, stylex.StyleXStyles>

export { Image, Video, mediaVariants }
