import type { ComponentType } from "react";
import type { Route, SiteConfig } from "../../lib/site-config";
import type { PageContent } from "../../lib/content";

// The native authoring agent's route mount point — the one platform file that
// ships empty on purpose.
//
// PageRenderer (pinned platform code) statically imports this registry and,
// while rendering a primary-language route, looks up nativeRoutes by the
// route's engine-normalized path (trailing slash: "/", "/pricing/"). On a hit
// it renders the registered component as the whole page body inside the
// document shell (head metadata and SEO/schema). Everything visible and every
// script on the page (skip link, navigation, footer, sign-in, checkout,
// analytics, ads, the preview notice) is the registered component's own.
//
// Authoring contract:
// - Author route components as sibling files under components/native/ and
//   register them here; an unregistered component is dead code.
// - Read every word from the `content` prop (frozen copy) and style through
//   the design tokens; interactive tool surfaces must call the
//   capabilityRunners exported by ../../lib/capabilities and satisfy the
//   data-capability/data-operation attribute contract.
// - This module must always compile with `nativeRoutes` exported: the default
//   is an empty map, and an empty map renders the deterministic composition
//   for every route.

export type NativeRouteProps = {
  route: Route;
  content: PageContent;
  config: SiteConfig;
};

import Contact from './Contact';

function Policy({ content, config }: NativeRouteProps) {
  return <main className="container reading"><a href="/">{config.brandName}</a>
    <h1>{content.h1}</h1><p>{content.heroText}</p>
    {content.sections.map(section => <section id={section.id} key={section.id}>
      <h2>{section.title}</h2><p>{section.body}</p>
      {section.items?.map(item => <div key={item.title}><h3>{item.title}</h3><p>{item.body}</p></div>)}
      {section.table && <table><caption>{section.table.caption}</caption><thead><tr>{section.table.columns.map(col => <th key={col} scope="col">{col}</th>)}</tr></thead><tbody>{section.table.rows.map(row => <tr key={row.cells[0]}>{row.cells.map((cell,i) => <td key={i}>{cell}</td>)}</tr>)}</tbody></table>}
    </section>)}
    {content.faq?.map(f => <details key={f.question}><summary>{f.question}</summary><p>{f.answer}</p></details>)}
    {content.ctas.map(cta => <a key={cta.label} href={cta.href}>{cta.label}</a>)}
  </main>;
}

export const nativeRoutes: Record<string, ComponentType<NativeRouteProps>> = { '/contact/': Contact, '/privacy/': Policy, '/pricing/': Policy, '/terms/': Policy };
