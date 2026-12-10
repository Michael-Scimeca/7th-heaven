"use client";

import React from "react";

type Props = {
  children: React.ReactNode;
  /** A video or image URL to show through the letters. */
  src: string;
  type?: "video" | "image";
  poster?: string;
  /** Background the knockout is punched out of. */
  background?: string;
  height?: number | string;
  fontSize?: string;
  className?: string;
};

/**
 * Big type with video or an image showing through the letters.
 * Uses background-clip for images, and a blend-mode knockout for video.
 *   <KnockoutText src="/video/live.mp4">Tonight</KnockoutText>
 */
export function KnockoutText({
  children,
  src,
  type = "video",
  poster,
  background,
  height = 320,
  fontSize = "clamp(3rem, 12vw, 9rem)",
  className,
}: Props) {
  if (type === "image") {
    return (
      <span
        className={`sh-knockout${className ? ` ${className}` : ""}`}
        style={{ backgroundImage: `url(${src})`, fontSize }}
      >
        {children}
      </span>
    );
  }

  return (
    <span
      className={`sh-knockout-wrap${className ? ` ${className}` : ""}`}
      style={{ height: typeof height === "number" ? `${height}px` : height, width: "100%" }}
    >
      <video
        className="sh-knockout-wrap__media"
        src={src}
        poster={poster}
        autoPlay
        muted
        loop
        playsInline
      />
      <span
        className="sh-knockout-wrap__mask"
        style={
          {
            fontSize,
            ...(background ? { "--sh-knockout-bg": background } : {}),
          } as React.CSSProperties
        }
      >
        {children}
      </span>
    </span>
  );
}
