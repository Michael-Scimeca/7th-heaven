import React from "react";

export type FooterColumn = { title: string; links: Array<{ label: string; href: string }> };

type Props = {
  columns: FooterColumn[];
  /** Left side of the bottom bar, e.g. a copyright line. */
  note?: React.ReactNode;
  social?: Array<{ label: string; href: string }>;
  className?: string;
};

export function Footer({ columns, note, social, className }: Props) {
  return (
    <footer className={`shu-footer${className ? ` ${className}` : ""}`}>
      <div className="shu-footer__grid">
        {columns.map((col) => (
          <div key={col.title} className="shu-footer__col">
            <span className="shu-footer__title">{col.title}</span>
            {col.links.map((l) => (
              <a key={`${l.label}-${l.href}`} className="shu-footer__link" href={l.href}>
                {l.label}
              </a>
            ))}
          </div>
        ))}
      </div>
      <div className="shu-footer__bottom">
        <span>{note}</span>
        {social?.length ? (
          <span className="flex flex-wrap gap-4">
            {social.map((s) => (
              <a key={`${s.label}-${s.href}`} className="shu-footer__link" href={s.href}>
                {s.label}
              </a>
            ))}
          </span>
        ) : null}
      </div>
    </footer>
  );
}
