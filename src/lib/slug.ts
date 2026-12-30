export function slugify(text: string) {
  return text
    .toLowerCase()
    .replace(/https?:\/\/(www\.)?/, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

/** The site a query names, without www., or null when it isn't a bare website such as "notion.com". */
export function siteHost(text: string) {
  const value = text.trim();
  if (/\s/.test(value) || !value.includes(".")) return null;
  try {
    const url = new URL(/^https?:\/\//i.test(value) ? value : `https://${value}`);
    return url.pathname === "/" ? url.hostname.replace(/^www\./, "") : null;
  } catch {
    return null;
  }
}

/**
 * Finds the saved guide a query refers to. Only exact names and websites count: a guide for
 * "Google Drive" must not answer "Google", and a website shared by several apps is ambiguous.
 */
export function matchGuide<T extends { slug: string; app_name: string; website: string | null }>(
  query: string,
  guides: T[]
): T | null {
  const slug = slugify(query);
  const byName = guides.find((guide) => guide.slug === slug || slugify(guide.app_name) === slug);
  if (slug && byName) return byName;

  const host = siteHost(query);
  if (!host) return null;
  const byHost = guides.filter((guide) => guide.website && siteHost(guide.website) === host);
  return byHost.length === 1 ? byHost[0] : null;
}
