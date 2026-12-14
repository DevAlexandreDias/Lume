import { test } from "node:test";
import assert from "node:assert/strict";
import { seed } from "../src/model.ts";
import { whatsappLink } from "../src/whatsapp.ts";
test("o link leva ao WhatsApp confirmado, inclusive depois de restaurar o salão", () => {
  const { cfg } = seed();
  for (const phone of [cfg.phone, "(83) 99971-6829", "5583999716829"]) {
    const url = new URL(whatsappLink(phone));
    assert.equal(url.origin + url.pathname, "https://wa.me/5583999716829");
    assert.match(url.searchParams.get("text")!, /horários disponíveis/);
  }
  assert.equal(whatsappLink("sem número"), "");
});
test("a consulta contém serviço e horário, sem dados pessoais da cliente", () => {
  const { cfg, visits } = seed();
  const v = visits[0];
  const url = new URL(whatsappLink(cfg.phone, v));
  const text = url.searchParams.get("text")!;
  assert(text.includes(v.items[0].name));
  assert(text.includes("disponibilidade"));
  assert(!text.includes(v.client.name));
  assert(!text.includes(v.client.phone));
  assert(!text.includes(v.id));
});
