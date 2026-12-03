/** Normaliza e-mail para lookup (lowercase, trim). */
export function normalizarEmailHubla(
  raw: string | null | undefined,
): string | null {
  if (!raw) return null;
  const email = raw.trim().toLowerCase();
  if (!email.includes("@")) return null;
  return email;
}

export function productIdDoEvento(event: {
  product?: { id?: string };
  products?: { id?: string }[];
}): string | null {
  const top = event.product?.id?.trim() || null;
  const nested = event.products?.[0]?.id?.trim() || null;
  // Black Infinita: product.id = offer slug; catalog fica em products[0].id.
  if (top && nested && top !== nested) return nested;
  return top || nested;
}

type OfertaHubla = { id?: string; isOrderBump?: boolean };
type ProdutoComOfertas = { offers?: OfertaHubla[] };

/**
 * IDs da oferta comprada (`products[].offers`), não o catálogo do produto.
 * Com order bump, fica a oferta principal (`isOrderBump !== true`).
 */
export function offerIdsDoEvento(event: {
  product?: ProdutoComOfertas;
  products?: ProdutoComOfertas[];
}): string[] {
  const ofertas: { id: string; isOrderBump: boolean }[] = [];
  const seen = new Set<string>();
  const add = (offer?: OfertaHubla) => {
    const id = offer?.id?.trim();
    if (!id || seen.has(id)) return;
    seen.add(id);
    ofertas.push({ id, isOrderBump: offer?.isOrderBump === true });
  };

  for (const product of event.products ?? []) {
    for (const offer of product.offers ?? []) add(offer);
  }
  if (ofertas.length === 0) {
    for (const offer of event.product?.offers ?? []) add(offer);
  }

  const principais = ofertas.filter((o) => !o.isOrderBump);
  const ids = (principais.length > 0 ? principais : ofertas).map((o) => o.id);

  // Se product.id ≠ products[0].id, o top costuma ser o offer comprado.
  const top = (event as { product?: { id?: string } }).product?.id?.trim();
  const nested = (event as { products?: { id?: string }[] }).products?.[0]?.id?.trim();
  if (top && nested && top !== nested && !ids.includes(top)) {
    ids.unshift(top);
  }
  return ids;
}

type HublaWebhookEventLike = {
  user?: { email?: string };
  subscription?: { payer?: { email?: string } };
  invoice?: { user?: { email?: string }; payer?: { email?: string } };
};

export function emailDoEvento(event: HublaWebhookEventLike): string | null {
  return emailsDoEvento(event)[0] ?? null;
}

/**
 * Todos os e-mails do payload, já normalizados e sem duplicata.
 * F137 — o e-mail digitado no checkout (pagador) vem primeiro: é o que a
 * pessoa usa para entrar no Club. `user.email` é a conta Hubla, que pode ser
 * outra quando a Hubla junta a compra numa conta antiga.
 */
export function emailsDoEvento(event: HublaWebhookEventLike): string[] {
  const candidatos = [
    event.subscription?.payer?.email,
    event.invoice?.payer?.email,
    event.user?.email,
    event.invoice?.user?.email,
  ];
  const vistos = new Set<string>();
  const emails: string[] = [];
  for (const raw of candidatos) {
    const email = normalizarEmailHubla(raw);
    if (!email || vistos.has(email)) continue;
    vistos.add(email);
    emails.push(email);
  }
  return emails;
}
