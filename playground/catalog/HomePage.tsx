import { I484_PALETTE } from "../../src/tokens/palette.ts";
import { CATALOG_GROUPS, GROUP_MAP } from "./groups.ts";
import { ALL_PAGES, PAGES_BY_GROUP, pagePath } from "./registry.ts";
import { CodeBlock } from "./ui.tsx";

const INSTALL_COMMAND = `pnpm add @i484patch/i484-ui \\
  @base-ui/react @phosphor-icons/react \\
  motion react react-dom`;

const COMPONENT_GROUPS = CATALOG_GROUPS.filter((group) => group.section === "components");
const UTILITY_GROUPS = CATALOG_GROUPS.filter((group) => group.section !== "components");
const ACCENT_COUNT = I484_PALETTE.length + 1;
const MOTION_COUNT = 6;

export function HomePage() {
  const totalComponents = ALL_PAGES.filter(
    (page) => GROUP_MAP.get(page.group)?.section === "components",
  ).length;
  const totalPages = ALL_PAGES.length;
  const signatureCount = ALL_PAGES.filter((page) => page.signature === true).length;
  const colophonReadout = `${totalPages} pages · ${signatureCount} signatures · ${ACCENT_COUNT} accents · ${MOTION_COUNT} motions`;

  return (
    <div className="docs-home">
      <header className="docs-homeHero">
        <div className="docs-homeMasthead">
          <div className="docs-homeMastheadMain">
            <p className="docs-pageEyebrow">i484-ui / catalog</p>
            <h1 className="docs-homeTitle" id="home-title" tabIndex={-1}>
              コンポーネント
            </h1>
            <p className="docs-homeLead">
              触って、雰囲気と操作感を確かめる。コンポーネント {totalComponents} ページ。
            </p>
            <div className="docs-homeActions">
              {UTILITY_GROUPS.map((group) =>
                (PAGES_BY_GROUP.get(group.id) ?? []).map((page) => (
                  <a className="docs-homeUtilityLink" href={pagePath(page)} key={page.slug}>
                    {page.title}
                  </a>
                )),
              )}
            </div>
            <div className="docs-homeInstall">
              <CodeBlock code={INSTALL_COMMAND} compact filename="terminal" />
            </div>
          </div>
          <aside aria-label="カタログの統計" className="docs-homeColophonPanel">
            <p className="docs-homeColophon">{colophonReadout}</p>
          </aside>
        </div>
      </header>

      <div className="docs-homeIndex">
        {COMPONENT_GROUPS.map((group) => {
          const pages = PAGES_BY_GROUP.get(group.id) ?? [];
          if (pages.length === 0) {
            return null;
          }
          const headingId = `home-group-${group.id}`;
          return (
            <section aria-labelledby={headingId} className="docs-homeGroup" key={group.id}>
              <h2 className="docs-homeGroupTitle" id={headingId}>
                {group.label}
                <span aria-hidden="true" className="docs-homeGroupCount">
                  {pages.length}
                </span>
              </h2>
              <ul className="docs-homeList">
                {pages.map((page) => (
                  <li key={page.slug}>
                    <a className="docs-homeLink" href={pagePath(page)}>
                      {page.title}
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </div>
  );
}
