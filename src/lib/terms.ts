// Inline key terms in scene text: `[visible words](term:<TermId>)`.
// No runtime imports, so lesson tests can load it with plain Node.

export type Segment = { text: string; term?: string };

const markup = () => /\[([^\]]+)\]\(term:([a-z0-9-]+)\)/g;

/** Split text into plain runs and term runs. */
export function parseTerms(text: string): Segment[] {
  const out: Segment[] = [];
  let last = 0;
  for (const m of text.matchAll(markup())) {
    if (m.index > last) out.push({ text: text.slice(last, m.index) });
    out.push({ text: m[1], term: m[2] });
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push({ text: text.slice(last) });
  return out;
}

/** Every term id named by markup in `text`. */
export const termIdsIn = (text: string) => [...text.matchAll(markup())].map((m) => m[2]);

/** The text with markup removed, as a reader sees it. */
export const plainText = (text: string) => text.replace(markup(), "$1");

/**
 * For scenes without markup: underline the first case-insensitive match of each wanted term's name.
 * Terms already marked up count as shown. Returns the new segments and the ids that weren't found.
 */
export function underlineTerms(
  segments: Segment[],
  wanted: readonly string[],
  nameOf: (id: string) => string,
): { segments: Segment[]; missing: string[] } {
  let segs = segments;
  const missing: string[] = [];
  for (const id of wanted) {
    if (segs.some((s) => s.term === id)) continue;
    const name = nameOf(id).toLowerCase();
    const at = segs.findIndex((s) => !s.term && s.text.toLowerCase().includes(name));
    if (at < 0) {
      missing.push(id);
      continue;
    }
    const s = segs[at].text;
    const i = s.toLowerCase().indexOf(name);
    const parts: Segment[] = [
      { text: s.slice(0, i) },
      { text: s.slice(i, i + name.length), term: id },
      { text: s.slice(i + name.length) },
    ].filter((p) => p.text);
    segs = [...segs.slice(0, at), ...parts, ...segs.slice(at + 1)];
  }
  return { segments: segs, missing };
}
