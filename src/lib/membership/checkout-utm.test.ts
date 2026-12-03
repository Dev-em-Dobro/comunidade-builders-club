import { test } from "node:test";
import assert from "node:assert/strict";
import {
  comUtmCheckout,
  utmCampaignDoMotivo,
} from "./checkout-utm";

function params(url: string) {
  return Object.fromEntries(new URL(url).searchParams);
}

test("F141: checkout do /planos leva as UTMs do Club", () => {
  const url = comUtmCheckout("https://pay.hub.la/XaY8QNfZlOO1XBgjzMfY", {
    pagina: "planos",
    plano: "pro_anual",
  });
  assert.deepEqual(params(url), {
    utm_source: "builders-club",
    utm_medium: "planos",
    utm_campaign: "direto",
    utm_content: "pro_anual",
  });
  assert.ok(url.startsWith("https://pay.hub.la/XaY8QNfZlOO1XBgjzMfY?"));
});

test("F141: motivo conhecido vira utm_campaign", () => {
  const url = comUtmCheckout("https://pay.hub.la/KzZcctWwE1XeNKfb2rWe", {
    pagina: "planos",
    plano: "elite",
    motivo: "upgrade-elite-menu",
  });
  assert.equal(params(url).utm_campaign, "upgrade-elite-menu");
  assert.equal(params(url).utm_content, "elite");
});

test("F141: motivo desconhecido, vazio ou 'geral' vira 'direto'", () => {
  assert.equal(utmCampaignDoMotivo("<script>"), "direto");
  assert.equal(utmCampaignDoMotivo(""), "direto");
  assert.equal(utmCampaignDoMotivo(null), "direto");
  assert.equal(utmCampaignDoMotivo("geral"), "direto");
  assert.equal(utmCampaignDoMotivo("orion"), "orion");
});

test("F141: mantém outros parâmetros e sobrescreve UTMs antigas", () => {
  const url = comUtmCheckout(
    "https://pay.hub.la/abc?coupon=X&utm_source=instagram",
    { pagina: "planos-v2", plano: "pro_mensal" },
  );
  const p = params(url);
  assert.equal(p.coupon, "X");
  assert.equal(p.utm_source, "builders-club");
  assert.equal(p.utm_medium, "planos-v2");
});

test("F141: URL inválida volta intacta", () => {
  assert.equal(
    comUtmCheckout("nao-e-url", { pagina: "planos", plano: "elite" }),
    "nao-e-url",
  );
});
