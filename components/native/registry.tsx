import type { ComponentType } from "react";
import type { Route, SiteConfig } from "../../lib/site-config";
import type { PageContent } from "../../lib/content";

export type NativeRouteProps = {
  route: Route;
  content: PageContent;
  config: SiteConfig;
};

import Contact from './Contact';
import Maker from './Maker';
import Analytics from './Analytics';
import site from '../../lib/site-config.json';
import AnalyticsChoice from './AnalyticsChoice';

function SiteTopBar({ config, currentPath }: { config: SiteConfig; currentPath: string }) {
  const navLinks = (config.nav ?? []).filter((item) => item.href !== '/');
  return (
    <header className="rc-topbar">
      <a className="rc-brand" href="/">{config.brandName}</a>
      <nav className="rc-nav" aria-label="Primary">
        {navLinks.map((item) => (
          <a
            key={item.href}
            href={item.href}
            aria-current={currentPath === item.href ? "page" : undefined}
          >
            {item.label}
          </a>
        ))}
      </nav>
    </header>
  );
}

function SiteFooter({ config }: { config: SiteConfig }) {
  const groups = (config.footerGroups ?? []).filter((g) => g.links?.length);
  if (!groups.length && !config.footerNote) return null;
  return (
    <footer className="rc-footer">
      {groups.length > 0 && (
        <div className="rc-footer-grid">
          {groups.map((group) => (
            <div key={group.title} className="rc-footer-col">
              <p className="rc-footer-heading">{group.title}</p>
              <ul>
                {group.links.map((link) => (
                  <li key={link.href}>
                    <a href={link.href}>{link.label}</a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
      {config.footerNote && <p className="rc-footer-note">{config.footerNote}</p>}
    </footer>
  );
}

function Breadcrumbs({ route, content }: { route: Route; content: PageContent }) {
  if (route.path === '/') return null;
  const isChildGuide = route.path.startsWith('/guides/') && route.path !== '/guides/';
  return (
    <nav className="rc-breadcrumbs" aria-label="Breadcrumb">
      <a href="/">Home</a>
      <span aria-hidden="true">/</span>
      {isChildGuide && (
        <>
          <a href="/guides/">Guides</a>
          <span aria-hidden="true">/</span>
        </>
      )}
      <span aria-current="page">{route.navLabel || content.h1}</span>
    </nav>
  );
}

function Policy({ content, config, route }: NativeRouteProps) {
  return (
    <main className="container reading">
      <SiteTopBar config={config} currentPath={route.path} />
      <Analytics />
      <h1>{content.h1}</h1>
      <p>{renderCopy(content.heroText)}</p>
      {route.path === '/' && <Maker />}
      {content.sections.map((section) => (
        <section id={section.id} key={section.id}>
          <h2>{section.title}</h2>
          <p>{renderCopy(section.body)}</p>
          {route.path === '/privacy/' && section.id === 'cookies' && (
            <AnalyticsChoice measurementId={site.analyticsTags.ga4} />
          )}
          {section.items?.map((item) => (
            <div key={item.title}>
              <h3>{item.title}</h3>
              <p>{renderCopy(item.body)}</p>
            </div>
          ))}
          {section.steps && (
            <ol className="rc-steps">
              {section.steps.map((step) => (
                <li key={step.title}>
                  <strong>{step.title}</strong>
                  <p>{renderCopy(step.body)}</p>
                </li>
              ))}
            </ol>
          )}
          {section.table && (
            <div className="rc-table-wrap">
              <table>
                {section.table.caption && <caption>{section.table.caption}</caption>}
                <thead>
                  <tr>
                    {section.table.columns.map((col) => (
                      <th key={col} scope="col">{col}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {section.table.rows.map((row) => (
                    <tr key={row.cells[0]}>
                      {row.cells.map((cell, i) => (
                        <td key={i}>{renderCopy(cell)}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      ))}
      {content.faq?.map((f) => (
        <details key={f.question} className="rc-faq">
          <summary>{f.question}</summary>
          <p>{renderCopy(f.answer)}</p>
        </details>
      ))}
      {content.ctas.length > 0 && (
        <div className="rc-cta-row">
          {content.ctas.map((cta) => (
            <a
              key={cta.label}
              href={cta.href}
              className={cta.primary ? "button primary" : "button secondary"}
            >
              {cta.label}
            </a>
          ))}
        </div>
      )}
      <SiteFooter config={config} />
    </main>
  );
}

function GeoGuidePage({ content, config, route }: NativeRouteProps) {
  return (
    <main className="container rc-guide">
      <SiteTopBar config={config} currentPath={route.path} />
      <Analytics />
      <Breadcrumbs route={route} content={content} />
      <header className="rc-hero">
        {content.eyebrow && <p className="rc-eyebrow">{content.eyebrow}</p>}
        <h1>{content.h1}</h1>
        <div className="rc-callout">
          <p>{renderCopy(content.heroText)}</p>
        </div>
        {content.ctas.length > 0 && (
          <div className="rc-cta-row">
            {content.ctas.map((cta) => (
              <a
                key={cta.label}
                href={cta.href}
                className={cta.primary ? "button primary" : "button secondary"}
              >
                {cta.label}
              </a>
            ))}
          </div>
        )}
      </header>
      {content.sections.map((section) => (
        <section id={section.id} key={section.id} className="rc-section">
          <h2>{section.title}</h2>
          {section.body && <p>{renderCopy(section.body)}</p>}
          {section.items && (
            <div className="rc-grid">
              {section.items.map((item) => (
                <article key={item.title} className="rc-card">
                  <h3>{item.title}</h3>
                  <p>{renderCopy(item.body)}</p>
                </article>
              ))}
            </div>
          )}
          {section.steps && (
            <ol className="rc-steps">
              {section.steps.map((step) => (
                <li key={step.title}>
                  <strong>{step.title}</strong>
                  <p>{renderCopy(step.body)}</p>
                </li>
              ))}
            </ol>
          )}
          {section.table && (
            <div className="rc-table-wrap">
              <table>
                {section.table.caption && <caption>{section.table.caption}</caption>}
                <thead>
                  <tr>
                    {section.table.columns.map((col) => (
                      <th key={col} scope="col">{col}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {section.table.rows.map((row) => (
                    <tr key={row.cells[0]}>
                      {row.cells.map((cell, i) => (
                        <td key={i}>{renderCopy(cell)}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      ))}
      {content.faq && content.faq.length > 0 && (
        <section id="faq" className="rc-section">
          <h2>Frequently Asked Questions</h2>
          <div className="rc-faq-list">
            {content.faq.map((f) => (
              <details key={f.question} className="rc-faq">
                <summary>{f.question}</summary>
                <p>{renderCopy(f.answer)}</p>
              </details>
            ))}
          </div>
        </section>
      )}
      <section className="rc-closing">
        <h2>Ready to make your clip?</h2>
        <p>
          Open the free on-device video maker at <a href="/">remotioncreator.com</a> to turn any JPEG, PNG, or WebP and title into a local 720×1280 MP4 or WebM clip in seconds.
        </p>
        <div className="rc-cta-row">
          <a href="/" className="button primary">Open Free Browser Video Maker</a>
          <a href={route.path === '/compare/' ? '/guides/' : '/compare/'} className="button secondary">
            {route.path === '/compare/' ? 'Browse Practical Guides' : 'Compare Video Tools'}
          </a>
        </div>
      </section>
      <SiteFooter config={config} />
    </main>
  );
}

export const nativeRoutes: Record<string, ComponentType<NativeRouteProps>> = {
  "/": Policy,
  "/contact/": Contact,
  "/privacy/": Policy,
  "/pricing/": Policy,
  "/terms/": Policy,
  "/compare/": GeoGuidePage,
  "/guides/": GeoGuidePage,
  "/guides/browser-remotion-mp4-no-install/": GeoGuidePage,
  "/guides/saas-app-promo-code-video-templates/": GeoGuidePage,
  "/guides/remotion-code-video-vs-ai-video/": GeoGuidePage,
};

function renderCopy(value: string) {
  const text = String(value ?? "");
  const chunks = text.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)\s]+\))/g);
  return chunks.map((chunk, index) => {
    const bold = /^\*\*([^*]+)\*\*$/.exec(chunk);
    if (bold) return <strong key={index}>{bold[1]}</strong>;
    const link = /^\[([^\]]+)\]\(([^)\s]+)\)$/.exec(chunk);
    if (!link) return chunk;
    const label = link[1];
    const href = link[2];
    if (href.startsWith("https://")) {
      return <a key={index} href={href} data-prose-link="" rel="nofollow noopener" target="_blank">{label}</a>;
    }
    return <a key={index} href={href} data-prose-link="">{label}</a>;
  });
}
