import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion, type MotionStyle } from "framer-motion";

export function HeroVideo({
  src,
  poster,
  reduced,
  mediaStyle,
  subject = "device",
}: {
  src: string;
  poster: string;
  reduced: boolean;
  mediaStyle?: MotionStyle;
  subject?: string;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const [paused, setPaused] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const video = ref.current;
    if (!video || reduced || failed) return;
    video.muted = true;
    video.defaultMuted = true;
    let visible = true;
    const sync = () => {
      if (paused || !visible || document.hidden) {
        video.pause();
        setPlaying(false);
      } else
        void video
          .play()
          .then(() => setPlaying(!video.paused))
          .catch(() => setPlaying(false));
    };
    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry?.isIntersecting ?? false;
        sync();
      },
      { threshold: 0.05 },
    );
    observer.observe(video);
    document.addEventListener("visibilitychange", sync);
    video.addEventListener("canplay", sync);
    sync();
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
      video.removeEventListener("canplay", sync);
      video.pause();
    };
  }, [paused, reduced, failed]);

  return (
    <>
      <motion.div
        className={`hero-device-background${playing ? " is-playing" : ""}`}
        aria-hidden="true"
        style={mediaStyle ?? {}}
      >
        {reduced || failed ? (
          <img src={poster} alt="" width={1536} height={864} fetchPriority="high" />
        ) : (
          <video
            ref={ref}
            src={src}
            poster={poster}
            autoPlay={!paused}
            muted
            loop
            playsInline
            preload="auto"
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            onError={() => setFailed(true)}
          />
        )}
      </motion.div>
      {!reduced && !failed && (
        <Button
          className="hero-video-control"
          variant="outline"
          size="icon"
          aria-label={`${playing ? "Pause" : "Play"} ${subject} animation`}
          title={`${playing ? "Pause" : "Play"} ${subject} animation`}
          onClick={() => {
            setPaused(playing);
            if (!playing) void ref.current?.play().catch(() => setPlaying(false));
          }}
        >
          {playing ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
        </Button>
      )}
    </>
  );
}
