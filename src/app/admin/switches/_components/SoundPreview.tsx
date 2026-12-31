// 사운드 미리듣기 (재생 버튼 + 시간 + 진행 막대)
"use client";

import { useRef, useState } from "react";

// mui
import { styled } from "@mui/material/styles";
import PauseRoundedIcon from "@mui/icons-material/PauseRounded";
import PlayArrowRoundedIcon from "@mui/icons-material/PlayArrowRounded";

// 1.4초 → "0:01"
const formatTime = (seconds: number) => {
  const total = Number.isFinite(seconds) ? Math.floor(seconds) : 0;

  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
};

export default function SoundPreview({ src, label }: { src: string; label: string }) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  const handleToggle = () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (audio.paused) {
      // 재생할 수 없는 파일이면 멈춘 상태 그대로 둠
      audio.play().catch(() => setIsPlaying(false));
    } else {
      audio.pause();
    }
  };

  return (
    <Player>
      <PlayButton type="button" aria-label={`${label} ${isPlaying ? "일시정지" : "미리듣기"}`} onClick={handleToggle}>
        {isPlaying ? <PauseRoundedIcon /> : <PlayArrowRoundedIcon />}
      </PlayButton>

      <Time>
        {formatTime(currentTime)} / {formatTime(duration)}
      </Time>

      <Track aria-hidden="true">
        <Progress style={{ width: duration > 0 ? `${(currentTime / duration) * 100}%` : 0 }} />
      </Track>

      <audio
        ref={audioRef}
        src={src}
        preload="metadata"
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
        onDurationChange={(e) => setDuration(e.currentTarget.duration)}
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onEnded={() => {
          setIsPlaying(false);
          setCurrentTime(0);
        }}
      />
    </Player>
  );
}

const Player = styled("div")(({ theme }) => ({
  width: "100%",
  maxWidth: "260px",
  height: "44px",
  padding: "0 14px 0 4px",
  borderRadius: "22px",
  display: "flex",
  alignItems: "center",
  gap: "10px",
  color: theme.palette.text.secondary,
  backgroundColor: theme.palette.secondary.main,
  fontSize: "14px",
}));

const PlayButton = styled("button")(({ theme }) => ({
  flexShrink: 0,
  width: "36px",
  height: "36px",
  padding: 0,
  border: 0,
  borderRadius: "50%",
  display: "grid",
  placeItems: "center",
  color: theme.palette.common.white,
  backgroundColor: theme.palette.primary.main,
  cursor: "pointer",
  transition: "background-color .2s ease",

  "&:hover": { backgroundColor: theme.palette.primary.dark },

  "& svg": { fontSize: "20px" },
}));

// 숫자 폭을 고정해 재생 중에 막대가 흔들리지 않게 함
const Time = styled("span")({
  flexShrink: 0,
  fontVariantNumeric: "tabular-nums",
});

const Track = styled("span")(({ theme }) => ({
  flex: 1,
  height: "4px",
  borderRadius: "2px",
  overflow: "hidden",
  backgroundColor: theme.palette.grey[300],
}));

const Progress = styled("span")(({ theme }) => ({
  display: "block",
  height: "100%",
  backgroundColor: theme.palette.primary.main,
}));
