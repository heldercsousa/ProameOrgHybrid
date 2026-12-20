// Item card (ItemCard.razor), catalog pattern "item-card": edge-to-edge media, then a body whose
// title holds the card's one link; a stretched ::after makes the whole card the link target.

function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined) n.textContent = text;
  return n;
}

/**
 * `item` = { title, href, media: {src, alt} | null, chip: Element | null, meta: string[], extra: Node[] }.
 * `density` 'compact' (Home: media, title, one meta line) | 'detailed' (lists: chip and every line).
 * `lvl` = heading level of the title.
 */
export function itemCard({ title, href, media = null, chip = null, meta = [], extra = [] }, { density = 'detailed', lvl = 3 } = {}) {
  // <!-- MudCard Elevation=0: MudCardMedia + MudCardContent (MudChip, MudText Typo.h3 > MudLink, body) -->
  const art = el('article', density === 'compact' ? 'item-card item-card--compact' : 'item-card');
  if (media?.src) {
    const img = el('img', 'item-card-media');
    img.src = media.src;
    img.alt = media.alt ?? '';
    img.loading = 'lazy';
    art.append(img);
  }
  const body = el('div', 'item-card-b');
  if (chip && density !== 'compact') body.append(chip);
  const h = el(`h${lvl}`, 't-h3 item-card-t');
  const a = el('a', '', title);
  a.href = href;
  h.append(a);
  body.append(h);
  const lines = density === 'compact' ? meta.slice(0, 1) : meta;
  for (const m of lines) if (m) body.append(m instanceof Node ? m : el('span', 'item-card-meta', m));
  if (density !== 'compact') body.append(...extra);
  art.append(body);
  return art;
}
