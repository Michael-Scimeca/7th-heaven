"use client";

import { useCallback, useRef, useState } from "react";
import { ALBUMS } from "@/lib/albums";

const formatTime = (seconds: number) => {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
};

export default function CassetteDeck() {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [albumIdx, setAlbumIdx] = useState(0);
  const [trackIdx, setTrackIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);

  const album = ALBUMS[albumIdx];
  const track = album.tracks[trackIdx] || album.tracks[0];

  // First half of the album is side A, second half is side B.
  const sideSplit = Math.ceil(album.tracks.length / 2);
  const side = trackIdx < sideSplit ? "A" : "B";
  const sideNumber = trackIdx < sideSplit ? trackIdx + 1 : trackIdx - sideSplit + 1;

  const progress = duration > 0 ? Math.min(1, time / duration) : 0;

  const load = useCallback((nextAlbum: number, nextTrack: number, autoplay: boolean) => {
    const audio = audioRef.current;
    const url = ALBUMS[nextAlbum]?.tracks[nextTrack]?.audioUrl;
    setAlbumIdx(nextAlbum);
    setTrackIdx(nextTrack);
    setTime(0);
    setDuration(0);
    if (!audio || !url) return;
    audio.src = url;
    audio.load();
    if (autoplay) {
      audio.play().catch(() => setIsPlaying(false));
    }
  }, []);

  const togglePlay = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (!audio.getAttribute("src")) {
      load(albumIdx, trackIdx, true);
      return;
    }
    if (audio.paused) {
      audio.play().catch(() => setIsPlaying(false));
    } else {
      audio.pause();
    }
  };

  const step = (direction: 1 | -1, autoplay: boolean) => {
    const count = album.tracks.length;
    load(albumIdx, (trackIdx + direction + count) % count, autoplay);
  };

  const flipTape = () => {
    load((albumIdx + 1) % ALBUMS.length, 0, isPlaying);
  };

  const seek = (value: number) => {
    const audio = audioRef.current;
    if (!audio || !duration) return;
    audio.currentTime = (value / 1000) * duration;
    setTime(audio.currentTime);
  };

  return (
    <div
      className="cas-deck"
      data-playing={isPlaying}
      role="group"
      aria-label="7th Heaven cassette player"
    >
      <audio
        ref={audioRef}
        preload="none"
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
        onEnded={() => step(1, true)}
      />

      {/* Cassette photo: dark backing, then the cassette, then the spinning reels */}
      <div className="cas-photo" aria-hidden="true">
        <div className="cas-photo__window" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="cas-photo__base" src="/images/cassette/cassette-base.webp" alt="" width={962} height={636} />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          className="cas-photo__reel cas-reel"
          src="/images/cassette/reel-left.webp"
          alt=""
          style={{ left: "23.909%", top: "35.377%", width: "11.642%" }}
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          className="cas-photo__reel cas-reel"
          src="/images/cassette/reel-right.webp"
          alt=""
          style={{ left: "64.553%", top: "37.107%", width: "12.266%" }}
        />
      </div>

      {/* Now playing readout */}
      <div className="cas-deck__readout">
        <span className="cas-deck__side" aria-hidden="true">{`${side}${sideNumber}`}</span>
        <span className="cas-deck__title">{track.title}</span>
        <span className="cas-deck__time">
          {formatTime(time)} / {duration ? formatTime(duration) : track.duration}
        </span>
      </div>

      <input
        type="range"
        className="cas-seek"
        min={0}
        max={1000}
        step={1}
        value={Math.round(progress * 1000)}
        onChange={(e) => seek(Number(e.target.value))}
        aria-label="Seek"
        aria-valuetext={`${formatTime(time)} of ${duration ? formatTime(duration) : track.duration}`}
        style={{ "--cas-pct": `${progress * 100}%` } as React.CSSProperties}
      />

      {/* Deck keys */}
      <div className="cas-keys">
        <button type="button" className="cas-key" onClick={() => step(-1, isPlaying)} aria-label="Previous track">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M11 5v14L2 12zM22 5v14l-9-7z" />
          </svg>
          <span>Rew</span>
        </button>
        <button
          type="button"
          className="cas-key cas-key--play"
          onClick={togglePlay}
          aria-pressed={isPlaying}
          aria-label={isPlaying ? `Pause ${track.title}` : `Play ${track.title}`}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            {isPlaying ? <path d="M6 5h4v14H6zM14 5h4v14h-4z" /> : <path d="M7 4v16l13-8z" />}
          </svg>
          <span>{isPlaying ? "Pause" : "Play"}</span>
        </button>
        <button type="button" className="cas-key" onClick={() => step(1, isPlaying)} aria-label="Next track">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M13 5v14l9-7zM2 5v14l9-7z" />
          </svg>
          <span>FF</span>
        </button>
        <button
          type="button"
          className="cas-key"
          onClick={flipTape}
          aria-label={`Change tape. Now playing ${album.title}, tape ${albumIdx + 1} of ${ALBUMS.length}`}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M3 6h18v12H3zM5 8v8h14V8zM8 10.5a1.5 1.5 0 100 3 1.5 1.5 0 000-3zM16 10.5a1.5 1.5 0 100 3 1.5 1.5 0 000-3z" fillRule="evenodd" />
          </svg>
          <span>{`Tape ${albumIdx + 1}/${ALBUMS.length}`}</span>
        </button>
      </div>
    </div>
  );
}
