import { test } from "node:test";
import assert from "node:assert/strict";
import {
  seed,
  add,
  today,
  slots,
  assign,
  duration,
  date,
  free,
  saveVisit,
  valid,
  next,
  blank,
} from "../src/model.ts";
const d = seed(),
  [p, q] = d.pros;
let day = add(today(), 16);
while (date(day).getDay() !== 2) day = add(day, 1);
const cuts = [d.services[0]];
test("respeita domingo, segunda, pausa e fechamento de sábado", () => {
  for (const n of [-2, -1])
    assert.equal(slots(d, cuts, "", add(day, n)).length, 0);
  assert(!free(d, p, day, 705, 45));
  assert(free(d, q, day, 705, 45));
  assert(!free(d, p, add(day, 4), 1050, 45));
  assert(free(d, p, add(day, 4), 1035, 45));
  assert(!slots(d, cuts, "", add(today(), -1)).length);
});
test("distribui serviços em sequência e impede dupla reserva", () => {
  const duo = [d.services[1], d.services[5]];
  const items = assign(d, duo, "", day, 480)!;
  assert.equal(duration(items), 240);
  assert.notEqual(items[0].pid, items[1].pid);
  const v = {
    items,
    client: blank,
    status: 1,
    id: "teste",
    day,
    at: 480,
    mine: true,
    payment: "Pix",
  };
  const updated = saveVisit(d, v);
  assert(valid(d, v));
  assert(!valid(updated, { ...v, id: "outra" }));
  assert(!assign(updated, duo, "", day, 480));
  assert(assign(updated, duo, "", day, 480, v.id));
  const again = saveVisit(updated, { ...v, status: 4 });
  assert(assign(again, duo, "", day, 480));
});
test("reagendamento libera a vaga anterior e bloqueia a nova", () => {
  const slot = next(d, cuts, q.id, "", day)!;
  let v = {
    ...slot,
    client: blank,
    status: 1,
    id: "reserva",
    mine: true,
    payment: "Pix",
  };
  let copy = saveVisit(d, v);
  assert.equal(next(copy, cuts, q.id, "", day)?.at, slot.at + 45);
  copy = saveVisit(copy, { ...v, at: slot.at + 45 });
  assert.equal(next(copy, cuts, q.id, "", day)?.at, slot.at);
  assert(!free(copy, q, day, slot.at + 45, 45));
});
