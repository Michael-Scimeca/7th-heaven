import React from "react";

type Level = 1 | 2 | 3 | 4 | 5 | 6;

type Props = {
  level?: Level;
  children: React.ReactNode;
  /** Visual size, if it should differ from the semantic level. */
  size?: Level;
  eyebrow?: React.ReactNode;
  variant?: "solid" | "outline" | "mixed";
  className?: string;
  id?: string;
};

/**
 * The site headline. Semantics and size are separate, so a visually small
 * heading can still be an h2 where the document needs one.
 *
 *   <Heading level={2} eyebrow="Tour" size={1}>Live this summer</Heading>
 *
 * `variant="mixed"` alternates weight, size and colour word by word — pass a
 * plain string and it splits on spaces for you.
 */
export function Heading({
  level = 2,
  children,
  size,
  eyebrow,
  variant = "solid",
  className,
  id,
}: Props) {
  const Tag = `h${level}` as "h1" | "h2" | "h3" | "h4" | "h5" | "h6";
  const cls = [
    "shu-h",
    `shu-h--${size ?? level}`,
    variant === "outline" ? "shu-h--outline" : "",
    variant === "mixed" ? "shu-h--mixed" : "",
    className ?? "",
  ]
    .filter(Boolean)
    .join(" ");

  const body =
    variant === "mixed" && typeof children === "string"
      ? children.split(/\s+/).map((w, i) => <span key={`${w}-${i}`}>{w}</span>)
      : children;

  return (
    <>
      {eyebrow ? <span className="shu-eyebrow">{eyebrow}</span> : null}
      <Tag id={id} className={cls}>
        {body}
      </Tag>
    </>
  );
}

/** Accent span for picking out words inside a heading. */
export function Accent({ children, tone = "gold" }: { children: React.ReactNode; tone?: "gold" | "violet" }) {
  return <span className={tone === "gold" ? "shu-h__accent" : "shu-h__violet"}>{children}</span>;
}

/** Hand-script accent line. */
export function Script({ children, className }: { children: React.ReactNode; className?: string }) {
  return <span className={`shu-script${className ? ` ${className}` : ""}`}>{children}</span>;
}

/** Oversized wordmark that sits behind a section. */
export function BackdropWord({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <span aria-hidden="true" className={`shu-backdrop${className ? ` ${className}` : ""}`}>
      {children}
    </span>
  );
}
