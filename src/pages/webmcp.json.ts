import type { APIRoute } from 'astro';
import { LOCALES } from '@/i18n';
import { localizePath } from '@/i18n';
import { getProjects } from '@/lib/projects';
import { practices } from '@/data/skills';
import { tech, techName } from '@/data/tech';
import { RELEASE } from '@/data/blueprint';
import { BLUEPRINT_REPO } from '@/data/open-source';
import { accessOf, capabilities } from '@/lib/capabilities';
import mirror from '../../scripts/blueprint-mirror.json';

// The public data behind the site's WebMCP tools (src/scripts/webmcp.ts),
// built once with the site. It holds only what the pages already show: case
// study summaries, the skills list on /cv, the capability catalogue and the
// public blueprint mirror.
// Nothing private or per-visitor is ever added here.

const docs = import.meta.glob<string>('../../blueprint/**/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
});

const plain = (md: string) =>
  md
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[`*_>#|]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

/** One entry per "## " section of each blueprint document. */
function docSections() {
  return Object.entries(docs).flatMap(([file, text]) => {
    const path = file.replace(/^.*?\/blueprint\//, '');
    const url = `${BLUEPRINT_REPO}/blob/${mirror.commit}/${path}`;
    const title = /^# (.+)$/m.exec(text)?.[1]?.trim() ?? path;
    return (
      text
        .split(/^## /m)
        .map((part, i) => {
          const heading = i === 0 ? title : (part.split('\n', 1)[0] ?? '').trim();
          const body = i === 0 ? part.replace(/^# .+$/m, '') : part.slice(heading.length);
          return { path, section: heading, url, text: plain(body) };
        })
        // scripts/audit-dist.mjs rejects env-file names in served files; those few
        // sections stay reachable through the linked source.
        .filter((d) => !/(?<![\w$])\.env(\.|\b)/.test(d.text))
    );
  });
}

export const GET: APIRoute = async ({ site }) => {
  const origin = site?.origin ?? '';
  const projects = Object.fromEntries(
    await Promise.all(
      LOCALES.map(async (locale) => [
        locale,
        (await getProjects(locale)).map(({ id, data }) => ({
          slug: id,
          name: data.name,
          kicker: data.kicker,
          summary: data.summary,
          status: data.status,
          years: data.years,
          layers: data.layerNames,
          stack: data.stack,
          role: data.role,
          highlights: data.highlights,
          url: origin + localizePath(`/work/${id}`, locale),
        })),
      ]),
    ),
  );
  const skills = Object.fromEntries(
    LOCALES.map((locale) => [
      locale,
      [
        ...practices.map((p) => ({
          kind: 'practice',
          id: p.id,
          name: p.name[locale],
          status: p.status,
          evidence: p.evidence[locale],
          projects: p.projects ?? [],
        })),
        // Technologies as the home page and CV list them; 'planned' is not a skill yet.
        ...tech
          .filter((t) => t.level !== 'planned')
          .map((t) => ({
            kind: 'technology',
            id: t.id,
            name: techName(t, locale),
            level: t.level,
            category: t.category,
            projects: t.proof,
          })),
      ],
    ]),
  );
  const catalogue = Object.fromEntries(
    LOCALES.map((locale) => [
      locale,
      capabilities.map((c) => ({
        ...c,
        summary: c.summary[locale],
        limits: c.limits[locale],
        availability: accessOf(c),
        page: `${origin}${localizePath('/open-source/capabilities', locale)}#${c.id}`,
      })),
    ]),
  );
  const body = {
    blueprintCommit: mirror.commit,
    blueprint: { repo: BLUEPRINT_REPO, commit: mirror.commit, release: RELEASE.tag },
    projects,
    skills,
    capabilities: catalogue,
    docs: docSections(),
  };
  return new Response(JSON.stringify(body), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
};
