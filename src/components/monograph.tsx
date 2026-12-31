import type { ElementType, HTMLAttributes, ReactNode } from "react";
import { useId } from "react";

import { cn } from "../utils/cn.ts";
import { useI484T } from "./i18n.tsx";

import styles from "./monograph.module.css";

export interface ChapterOpenerProps extends Omit<HTMLAttributes<HTMLElement>, "title"> {
  /** Action slot rendered under the lead (buttons, links, metadata) */
  actions?: ReactNode;
  /** Chapter number rendered before the slash (e.g. "01") */
  chapter: string | number;
  /** Render as section (default), article, header or div */
  as?: "section" | "article" | "header" | "div";
  /** Heading level for the chapter title (default: 2) */
  headingLevel?: 1 | 2 | 3 | 4 | 5 | 6;
  /** Mono eyebrow label after the slash (default: "CHAPTER") */
  label?: string;
  /** 16px / 1.9 architectural lead copy constrained to 30em */
  lead?: ReactNode;
  /** Chapter title rendered in Source Han Heavy at --i484-display-xl */
  title: ReactNode;
  /** Right-hand 5-column visual / plate slot */
  visual?: ReactNode;
}

/**
 * Monograph 12-column 7:5 chapter opener:
 * mono eyebrow ("01 / CHAPTER") → display-xl Source Han Heavy title →
 * 16px / 1.9 lead (30em max) → optional actions | right visual plate.
 * Collapses cleanly to one column at <=900px.
 */
export function ChapterOpener({
  actions,
  as = "section",
  chapter,
  className,
  headingLevel = 2,
  id,
  label,
  lead,
  style,
  title,
  visual,
  ...props
}: ChapterOpenerProps) {
  const t = useI484T();
  const generatedId = useId();
  const headingLabel = label ?? t("monographChapter", "CHAPTER");
  const Component = as as ElementType;
  const Heading = `h${headingLevel}` as ElementType;
  const titleId = `${id ?? `i484-chapter-${generatedId.replace(/[^a-zA-Z0-9_-]/g, "")}`}-title`;
  const { "aria-labelledby": labelledByProp, ...rest } = props;
  const labelledBy = labelledByProp ?? titleId;

  return (
    <Component
      aria-labelledby={labelledBy}
      className={cn(styles.chapterOpener, className)}
      id={id}
      style={style}
      {...rest}
    >
      <div className={cn(styles.chapterGrid, !visual && styles.chapterGridSingle)}>
        <div className={styles.chapterCopy}>
          <p className={styles.chapterEyebrow}>{`${chapter} / ${headingLabel}`}</p>
          <Heading className={styles.chapterTitle} id={titleId}>
            {title}
          </Heading>
          {lead ? <div className={styles.chapterLead}>{lead}</div> : null}
          {actions ? <div className={styles.chapterActions}>{actions}</div> : null}
        </div>
        {visual ? (
          <div className={styles.chapterVisual} data-i484-surface="well">
            {visual}
          </div>
        ) : null}
      </div>
    </Component>
  );
}

export interface ColophonLabels {
  medium?: ReactNode;
  project?: ReactNode;
  role?: ReactNode;
  year?: ReactNode;
}

export interface ColophonProps extends Omit<HTMLAttributes<HTMLElement>, "role"> {
  as?: "section" | "footer" | "div";
  /** Optional edition Stamp slot shown at the top-right of the band */
  edition?: ReactNode;
  /** Override the default Project / Role / Year / Medium labels */
  labels?: ColophonLabels;
  medium?: ReactNode;
  project?: ReactNode;
  role?: ReactNode;
  year?: ReactNode;
}

/**
 * Monograph colophon band with a 1px strong hairline top divider,
 * four columns (Project / Role / Year / Medium; two columns on mobile),
 * 10px mono muted labels, crisp values and an optional edition Stamp slot.
 */
export function Colophon({
  as = "section",
  className,
  edition,
  labels,
  medium,
  project,
  role,
  style,
  year,
  ...props
}: ColophonProps) {
  const t = useI484T();
  const Component = as as ElementType;
  const { "aria-label": ariaLabel, ...rest } = props;
  const items = [
    {
      key: "project",
      label: labels?.project ?? t("monographColophonProject", "Project"),
      value: project,
    },
    { key: "role", label: labels?.role ?? t("monographColophonRole", "Role"), value: role },
    { key: "year", label: labels?.year ?? t("monographColophonYear", "Year"), value: year },
    {
      key: "medium",
      label: labels?.medium ?? t("monographColophonMedium", "Medium"),
      value: medium,
    },
  ];

  return (
    <Component
      aria-label={ariaLabel ?? t("monographColophonAria", "書誌情報")}
      className={cn(styles.colophon, className)}
      style={style}
      {...rest}
    >
      {edition ? <div className={styles.colophonEdition}>{edition}</div> : null}
      <dl className={styles.colophonGrid}>
        {items.map((item) => (
          <div className={styles.colophonItem} key={item.key}>
            <dt className={styles.colophonLabel}>{item.label}</dt>
            <dd className={styles.colophonValue}>{item.value ?? "—"}</dd>
          </div>
        ))}
      </dl>
    </Component>
  );
}
