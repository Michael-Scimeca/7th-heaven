import React from "react";
import { Tag } from "./Tag";

type Props = {
  title: React.ReactNode;
  href?: string;
  image?: string;
  imageAlt?: string;
  meta?: React.ReactNode;
  text?: React.ReactNode;
  tags?: string[];
  footer?: React.ReactNode;
  className?: string;
};

/** Content card — show, release, article. Media goes grayscale until hover. */
export function Card({ title, href, image, imageAlt = "", meta, text, tags, footer, className }: Props) {
  const Title = href ? "a" : "div";
  return (
    <article className={`shu-card${className ? ` ${className}` : ""}`}>
      {image ? (
        <span className="shu-card__media">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={image} alt={imageAlt} />
        </span>
      ) : null}
      <div className="shu-card__body">
        {meta ? <span className="shu-card__meta">{meta}</span> : null}
        <Title
          {...(href ? { href } : {})}
          className="shu-h shu-h--4"
          style={href ? { textDecoration: "none", color: "inherit" } : undefined}
        >
          {title}
        </Title>
        {text ? <p className="shu-card__text">{text}</p> : null}
        {tags?.length ? (
          <div className="shu-card__tags">
            {tags.map((t) => (
              <Tag key={t} tone="outline">
                {t}
              </Tag>
            ))}
          </div>
        ) : null}
        {footer}
      </div>
    </article>
  );
}
