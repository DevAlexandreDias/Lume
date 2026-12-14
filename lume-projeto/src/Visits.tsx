import { useState, useMemo, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  CalendarPlus,
  Printer,
  Heart,
  UsersRound,
  Gift,
} from "lucide-react";
import {
  WhatsApp,
  book,
  download,
  Modal,
  Photo,
  save,
  Tabs,
  toast,
  ui,
  useApp,
  useData,
  type Start,
} from "./store";
import {
  add,
  type Visit,
  type Client,
  blank,
  demo,
  uid,
  clock,
  fmt,
  date,
  ymd,
  pad,
  money,
  duration,
  dur,
  sum,
  slots,
  next,
  valid,
  saveVisit,
  names,
  status,
  cats,
  today,
  sortV,
  future,
  span,
} from "./model";
import "./visits.css";
const labels = [
  "Serviços",
  "Profissional",
  "Data e horário",
  "Seus dados",
  "Revisão",
];
const close = () => ui({ book: undefined, account: false });
const mask = (s: string) =>
  s
    .replace(/\D/g, "")
    .replace(/^55(?=\d{10,11}$)/, "")
    .slice(0, 11)
    .replace(/^(\d{2})(\d)/, "($1) $2")
    .replace(/(\d{4,5})(\d{4})$/, "$1-$2");
function FieldError({ text }: { text?: string }) {
  return text ? (
    <span className="fieldError" role="alert">
      {text}
    </span>
  ) : null;
}
const schema = z.object({
  name: z
    .string()
    .trim()
    .regex(/^\S+\s+\S+/, "Informe nome e sobrenome."),
  phone: z
    .string()
    .regex(/^\(\d{2}\) \d{4,5}-\d{4}$/, "Informe o número com DDD."),
  email: z.union([z.literal(""), z.email("Confira o e-mail.")]),
  length: z.string(),
  hair: z.string(),
  notes: z.string(),
});
function Details({
  client,
  set,
  done,
  admin,
}: {
  client: Client;
  set: (c: Client) => void;
  done: (c: Client) => void;
  admin?: boolean;
}) {
  const {
    register,
    reset,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(schema), defaultValues: client });
  const { clients } = useData();
  function fill(c: Client) {
    reset(c);
    set(c);
  }
  return (
    <form
      id="details"
      noValidate
      onChange={(e) => {
        const fields = new FormData(e.currentTarget);
        const changed = Object.fromEntries(
          ["name", "phone", "email", "length", "hair", "notes"].map((k) => [
            k,
            String(fields.get(k) ?? ""),
          ]),
        );
        const target = e.target;
        if (target.name in changed) set({ ...client, ...changed });
      }}
      className="fields"
      onSubmit={handleSubmit((v) => done({ ...client, ...v }))}
    >
      <div className="wide">
        <button
          className="under"
          type="button"
          onClick={() =>
            fill({ ...demo, notes: client.notes, ref: client.ref })
          }
        >
          Preencher dados fictícios
        </button>
      </div>
      {admin && (
        <label className="wide">
          Cliente cadastrada
          <select
            defaultValue=""
            onChange={(e) => fill(clients[+e.target.value] || blank)}
          >
            <option disabled value="">
              Selecionar cliente
            </option>
            {clients.map((c, i) => (
              <option key={i} value={i}>
                {c.name} · {c.phone}
              </option>
            ))}
          </select>
        </label>
      )}
      <label className="wide">
        Nome completo *
        <input
          autoComplete="off"
          aria-invalid={!!errors.name}
          {...register("name")}
        />
        <FieldError text={errors.name?.message} />
      </label>
      <label>
        WhatsApp *
        <input
          placeholder="(83) 90000-0000"
          inputMode="tel"
          aria-invalid={!!errors.phone}
          {...register("phone", {
            setValueAs: mask,
            onChange: (e) => {
              e.target.value = mask(e.target.value);
            },
          })}
        />
        <FieldError text={errors.phone?.message} />
      </label>
      <label>
        E-mail opcional
        <input
          type="email"
          inputMode="email"
          autoCapitalize="none"
          aria-invalid={!!errors.email}
          {...register("email")}
        />
        <FieldError text={errors.email?.message} />
      </label>
      <label>
        Comprimento
        <select {...register("length")}>
          <option value="">Selecionar</option>
          {["Curto", "Médio", "Longo", "Extra longo"].map((o) => (
            <option key={o}>{o}</option>
          ))}
        </select>
      </label>
      <label>
        Tipo de cabelo
        <select {...register("hair")}>
          <option value="">Selecionar</option>
          {["Liso", "Ondulado", "Cacheado", "Crespo"].map((o) => (
            <option key={o}>{o}</option>
          ))}
        </select>
      </label>
      <label className="wide">
        Observações
        <textarea {...register("notes")} />
      </label>
      <Photo
        value={client.ref}
        on={(ref) => set({ ...client, ref })}
        label="Foto de referência"
      />
      {client.ref && (
        <button type="button" onClick={() => set({ ...client, ref: "" })}>
          Remover foto
        </button>
      )}
    </form>
  );
}
function Receipt({ v, edit }: { v: Visit; edit?: (i: number) => void }) {
  const { pros, cfg } = useData();
  return (
    <div className="receipt">
      <div>
        <b>
          {cfg.name} · {fmt(v.day, true)}
        </b>
        <p>
          {clock(v.at)} – {clock(v.at + duration(v.items))} ·{" "}
          {dur(duration(v.items))}
        </p>
        {edit && <button onClick={() => edit(2)}>Editar horário</button>}
      </div>
      {v.items.map((s, i) => (
        <div key={i}>
          <b>{s.name}</b>
          <span>{money(s.price)}</span>
          <p>
            {clock(span(v, i))} · {pros.find((p) => p.id === s.pid)?.name}
          </p>
          {edit && i === 0 && (
            <button onClick={() => edit(1)}>Editar profissional</button>
          )}
        </div>
      ))}
      <div>
        <b>{v.client.name}</b>
        <p>
          {v.client.phone} {v.client.email}
        </p>
        <p>
          {[v.client.hair, v.client.length, v.client.notes]
            .filter(Boolean)
            .join(" · ")}
        </p>
        {v.client.ref && <img src={v.client.ref} alt="Referência" />}
        {edit && <button onClick={() => edit(3)}>Editar dados</button>}
      </div>
      <div>
        <strong>Total estimado</strong>
        <strong>{money(sum(v.items))}</strong>
        {edit && <button onClick={() => edit(0)}>Editar serviços</button>}
      </div>
      {!edit && (
        <small>
          Reserva demonstrativa · {v.id} · {status[v.status]}
        </small>
      )}
    </div>
  );
}
function calendar(v: Visit) {
  const time = (n: number) =>
    new Date(v.day + "T" + clock(n) + ":00-03:00")
      .toISOString()
      .replace(/[-:]|\.000/g, "");
  download(
    "reserva-" + v.id + ".ics",
    [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//KODEX//Studio//PT",
      "BEGIN:VEVENT",
      "UID:" + v.id + "@lume.demo",
      "DTSTAMP:" + new Date().toISOString().replace(/[-:]|\.000/g, ""),
      "DTSTART:" + time(v.at),
      "DTEND:" + time(v.at + duration(v.items)),
      "SUMMARY:Simulação - " + names(v).replace(/[\r\n,;]/g, " "),
      "END:VEVENT",
      "END:VCALENDAR",
      "",
    ].join("\r\n"),
    "text/calendar",
  );
}
function VisitActions({ v, admin = false }: { v: Visit; admin?: boolean }) {
  const d = useData();
  return (
    <>
      <div className="aux">
        {v.status < 2 && future(v.day, v.at) ? (
          <>
            <button onClick={() => calendar(v)}>
              <CalendarPlus />
              Calendário
            </button>
            <button onClick={() => book({ visit: v, admin })}>Reagendar</button>
            <button
              onClick={() => {
                if (confirm("Cancelar esta reserva e liberar o horário?")) {
                  save(saveVisit(d, { ...v, status: 4 }), "Reserva cancelada");
                }
              }}
            >
              Cancelar
            </button>
            <WhatsApp className="wa-reserva" visit={v}>
              Consultar horário pelo WhatsApp
            </WhatsApp>
          </>
        ) : (
          <button onClick={() => book({ visit: v, repeat: true, admin })}>
            Repetir serviços
          </button>
        )}
        <button onClick={() => window.print()}>
          <Printer />
          Comprovante
        </button>
      </div>
      {v.status < 2 && future(v.day, v.at) && (
        <p className="small">
          Esta reserva é uma simulação. Para agendar de verdade, confirme a
          disponibilidade com o salão.
        </p>
      )}
    </>
  );
}
function Account() {
  const { visits, cfg, fav, pros } = useData(),
    [tab, set] = useState(0),
    [id, select] = useState("");
  const all = visits.filter((v) => v.mine).sort(sortV),
    up = (v: Visit) => v.status < 3 && future(v.day, v.at + duration(v.items));
  const list = tab ? all.filter((v) => !up(v)).reverse() : all.filter(up),
    count = all.filter((v) => v.status === 3).length;
  return (
    <Modal label="Meus horários" close={close}>
      <div className="pad">
        <small>Conta demonstrativa · Neste navegador</small>
        <h3>Meus horários</h3>
        <div className="loyal">
          <Gift /> {count} de {cfg.goal} visitas ·{" "}
          {count >= cfg.goal ? "Benefício disponível! " : ""}
          {cfg.reward}
        </div>
        {fav && (
          <p className="loyal">
            <Heart /> Favorita · {pros.find((p) => p.id === fav)?.name}
          </p>
        )}
        <Tabs list={["Próximos", "Histórico"]} current={tab} on={set} />
        {!list.length && <p className="my-6">Nenhum horário por aqui.</p>}
        {list.map((v) => (
          <div key={v.id} className={id === v.id ? "visit expanded" : "visit"}>
            <button onClick={() => select(id === v.id ? "" : v.id)}>
              <div>
                <b>{names(v)}</b>
                <p>
                  {fmt(v.day)} · {clock(v.at)} · {money(sum(v.items))}
                </p>
              </div>
              <small>{status[v.status]}</small>
            </button>
            {id === v.id && (
              <>
                <Receipt v={v} />
                <VisitActions v={v} />
              </>
            )}
          </div>
        ))}
        <button className="btn dark mt-5" onClick={() => book()}>
          Novo agendamento
        </button>
      </div>
    </Modal>
  );
}
function Booking({ start }: { start: Start }) {
  const d = useData(),
    { services, pros } = d,
    { visit: v, admin, repeat } = start;
  const old = repeat ? undefined : v;
  const initial = start.ids || v?.items.map((i) => i.sid) || [];
  const [ids, choose] = useState(
      initial.filter((i) => services.some((s) => s.id === i && s.active)),
    ),
    [pid, pro] = useState(
      start.pid ||
        (v && v.items.every((s) => s.pid === v.items[0].pid)
          ? v.items[0].pid
          : ""),
    ),
    [step, jump] = useState(old ? 2 : 0),
    [cat, c] = useState(services.find((s) => s.id === initial[0])?.cat || 0);
  const [client, set] = useState(
      v?.client || { ...blank, notes: start.notes || "" },
    ),
    [at, time] = useState(-1),
    [code, finish] = useState("");
  const selected = useMemo(
    () => ids.map((i) => services.find((s) => s.id === i)!).filter(Boolean),
    [ids, services],
  );
  const nearest = useMemo(
    () => next(d, selected, pid, old?.id),
    [d, selected, pid],
  );
  const [expanded, expand] = useState(false);
  const [day, change] = useState(start.day || nearest?.day || today()),
    [month, show] = useState(day.slice(0, 7));
  const first = date(month + "-01"),
    shift = (n: number) =>
      ymd(new Date(first.getFullYear(), first.getMonth() + n, 1)).slice(0, 7);
  const days = useMemo(
    () =>
      Array.from(
        {
          length: new Date(
            first.getFullYear(),
            first.getMonth() + 1,
            0,
          ).getDate(),
        },
        (_, i) => month + "-" + pad(i + 1),
      ),
    [month],
  );
  const weekStart = add(day, -date(day).getDay());
  function moveWeek(by: number) {
    const start = add(weekStart, by * 7);
    const firstOpen = Array.from({ length: 7 }, (_, i) => add(start, i)).find(
      (s) => slots(d, selected, pid, s, old?.id, true).length,
    );
    pickDay(firstOpen || start);
  }
  const list = slots(d, selected, pid, day, old?.id),
    slot = list.find((s) => s.at === at);
  const group = pros.filter(
    (p) => p.active && selected.every((s) => p.skills.includes(s.id)),
  );
  const draft: Visit = {
    id: old?.id || "",
    day,
    at,
    items: slot?.items || [],
    client,
    status: 1,
    payment: old?.payment || "Pix",
    mine: old?.mine ?? !admin,
  };
  const done = d.visits.find((a) => a.id === code);
  function pickDay(s: string) {
    change(s);
    show(s.slice(0, 7));
    time(-1);
  }
  function confirmBooking() {
    if (old && !d.visits.some((x) => x.id === old.id && x.status < 3)) {
      toast("A reserva mudou. Abra a agenda novamente.");
      return;
    }
    if (!slot || !valid(d, draft)) {
      toast("Horário indisponível. Escolha outro.");
      jump(2);
      return;
    }
    draft.id = draft.id || uid();
    if (save(saveVisit(d, draft))) finish(draft.id);
  }
  useEffect(() => {
    const el = document.querySelector(".stepbody");
    if (el) el.scrollTop = 0;
  }, [step, code]);
  if (done)
    return (
      <Modal label="Comprovante" close={close}>
        <div className="pad success">
          <div className="seal">
            <Check />
          </div>
          <h3>
            {done.status === 4
              ? "Reserva cancelada"
              : old
                ? "Horário atualizado!"
                : "Simulação concluída!"}
          </h3>
          <Receipt v={done} />
          <VisitActions v={done} admin={admin} />
          <button
            className="btn dark mt-5"
            onClick={
              admin ? close : () => ui({ book: undefined, account: true })
            }
          >
            {admin ? "Voltar ao painel" : "Meus horários"}
          </button>
        </div>
      </Modal>
    );
  return (
    <Modal close={close} label="Agendamento" cls="booking">
      <div className="stephead">
        <small>
          {old ? "Reagendamento" : "Agendamento"} · {step + 1} de 5
        </small>
        <h3>{labels[step]}</h3>
        <div className="progress">
          <i style={{ width: 20 * (step + 1) + "%" }} />
        </div>
      </div>
      <div className="stepbody">
        <div className={"fade stage" + step} key={step}>
          {step === 0 && (
            <>
              <p>Escolha um ou mais serviços.</p>
              <Tabs list={cats} current={cat} on={c} />
              {services
                .filter((s) => s.cat === cat && s.active)
                .map((s) => (
                  <button
                    key={s.id}
                    className="option"
                    aria-pressed={ids.includes(s.id)}
                    onClick={() => {
                      choose(
                        ids.includes(s.id)
                          ? ids.filter((i) => i !== s.id)
                          : [...ids, s.id],
                      );
                      time(-1);
                    }}
                  >
                    <img src={s.cover} alt="" />
                    <div>
                      <b>{s.name}</b>
                      <small>
                        {dur(s.min)}
                        {s.id === "11" ? " · 1ª de 3 sessões" : ""} ·{" "}
                        {s.from ? "A partir de " : ""}
                        {money(s.price)}
                      </small>
                    </div>
                    <i>
                      <Check size={15} />
                    </i>
                  </button>
                ))}
              {selected.length > 0 && (
                <p className="small mt-3">
                  {selected.map((s) => s.name).join(" + ")}
                </p>
              )}
            </>
          )}
          {step === 1 && (
            <>
              <button
                className="option"
                aria-pressed={!pid}
                onClick={() => {
                  pro("");
                  time(-1);
                }}
              >
                <UsersRound />
                <div>
                  <b>Primeira profissional disponível</b>
                  <small>
                    {group.length
                      ? "Considerar toda a equipe compatível"
                      : "Profissionais diferentes em horários consecutivos"}
                  </small>
                </div>
                <i>
                  <Check size={15} />
                </i>
              </button>
              {group.map((p) => (
                <button
                  key={p.id}
                  className="option"
                  aria-pressed={pid === p.id}
                  onClick={() => {
                    pro(p.id);
                    time(-1);
                  }}
                >
                  <img src={p.photo} alt="" />
                  <div>
                    <b>
                      {p.name} {p.id === d.fav ? "♡" : ""}
                    </b>
                    <small>{p.special}</small>
                  </div>
                  <i>
                    <Check size={15} />
                  </i>
                </button>
              ))}
            </>
          )}
          {step === 2 && (
            <>
              <div className="phoneWeek">
                <div className="weekHeading">
                  <button
                    aria-label="Semana anterior"
                    disabled={weekStart <= today()}
                    onClick={() => moveWeek(-1)}
                  >
                    <ChevronLeft size={20} />
                  </button>
                  <button
                    aria-expanded={expanded}
                    onClick={() => {
                      show(day.slice(0, 7));
                      expand(!expanded);
                    }}
                  >
                    <CalendarPlus size={18} />
                    {expanded ? "Ver semana" : "Ver mês"}
                  </button>
                  <button
                    aria-label="Próxima semana"
                    onClick={() => moveWeek(1)}
                  >
                    <ChevronRight size={20} />
                  </button>
                </div>
                {!expanded && (
                  <div className="dateRail">
                    {["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"].map(
                      (w, i) => {
                        const x = add(weekStart, i);
                        return (
                          <button
                            key={x}
                            disabled={
                              !slots(d, selected, pid, x, old?.id, true).length
                            }
                            aria-pressed={day === x}
                            aria-label={fmt(x, true)}
                            onClick={() => pickDay(x)}
                          >
                            <small>{w}</small>
                            <b>{pad(date(x).getDate())}</b>
                          </button>
                        );
                      },
                    )}
                  </div>
                )}
              </div>
              <div
                className={expanded ? "monthView expandedMonth" : "monthView"}
              >
                <div className="month">
                  <button
                    aria-label="Mês anterior"
                    disabled={month <= today().slice(0, 7)}
                    onClick={() => {
                      show(shift(-1));
                      time(-1);
                    }}
                  >
                    <ChevronLeft />
                  </button>
                  {first.toLocaleDateString("pt-BR", {
                    month: "long",
                    year: "numeric",
                  })}
                  <button
                    aria-label="Próximo mês"
                    onClick={() => {
                      show(shift(1));
                      time(-1);
                    }}
                  >
                    <ChevronRight />
                  </button>
                </div>
                <div className="days">
                  {["D", "S", "T", "Q", "Q", "S", "S"].map((l, i) => (
                    <small key={i}>{l}</small>
                  ))}
                  {days.map((s, i) => (
                    <button
                      key={s}
                      className={s === today() ? "today" : ""}
                      style={
                        !i ? { gridColumnStart: first.getDay() + 1 } : undefined
                      }
                      aria-pressed={s === day}
                      aria-label={fmt(s, true)}
                      disabled={
                        !slots(d, selected, pid, s, old?.id, true).length
                      }
                      onClick={() => {
                        pickDay(s);
                        expand(false);
                      }}
                    >
                      {i + 1}
                    </button>
                  ))}
                </div>
              </div>
              {nearest && (
                <button
                  className="next"
                  onClick={() => {
                    expand(false);
                    pickDay(nearest.day);
                    time(nearest.at);
                  }}
                >
                  Próxima vaga · {fmt(nearest.day)} às {clock(nearest.at)}
                </button>
              )}
              {month !== day.slice(0, 7) ? (
                <p>Selecione um dia disponível no calendário.</p>
              ) : !list.length ? (
                <p>
                  Sem horários para essa combinação. Tente outra data,
                  profissional ou divida os serviços.
                </p>
              ) : (
                <>
                  <p>{fmt(day, true)} · Horário de Fortaleza</p>
                  {["Manhã", "Tarde"].map((l, i) => {
                    const ss = list.filter((s) => +(s.at >= 720) === i);
                    return ss.length ? (
                      <div key={i} className="times">
                        <small>{l}</small>
                        {ss.map((s) => (
                          <button
                            key={s.at}
                            onClick={() => time(s.at)}
                            aria-pressed={at === s.at}
                          >
                            {clock(s.at)}
                          </button>
                        ))}
                      </div>
                    ) : null;
                  })}
                </>
              )}
            </>
          )}
          {step === 3 && (
            <Details
              client={client}
              set={set}
              admin={admin}
              done={(data) => {
                set(data);
                jump(4);
              }}
            />
          )}
          {step === 4 &&
            (slot ? (
              <Receipt v={draft} edit={jump} />
            ) : (
              <button className="under" onClick={() => jump(2)}>
                Escolher outro horário
              </button>
            ))}
        </div>
      </div>
      <div className="stepfoot" data-step={step}>
        <small>
          {step === 3 ? "Use dados fictícios. " : ""}Demonstração local · Sem
          cobrança
        </small>
        <div className="flex items-center justify-between gap-2">
          {step > 0 && (
            <button className="under" onClick={() => jump(step - 1)}>
              Voltar
            </button>
          )}
          <div className="total" aria-live="polite">
            {money(sum(selected))} · {dur(duration(selected))}
            {step === 2 && slot && (
              <small>
                {fmt(day)} · {clock(at)}
              </small>
            )}
          </div>
          {step === 3 ? (
            <button
              key="submit"
              type="submit"
              form="details"
              className="btn dark"
            >
              Revisar
            </button>
          ) : (
            <button
              key="forward"
              className="btn dark"
              disabled={
                (!ids.length && step === 0) ||
                (step >= 2 && (!slot || month !== day.slice(0, 7)))
              }
              onClick={() => {
                if (step === 4) return confirmBooking();
                if (step === 0 && !group.some((p) => p.id === pid)) pro("");
                if (step === 1 && at < 0)
                  pickDay(
                    start.day &&
                      slots(d, selected, pid, start.day, old?.id).length
                      ? start.day
                      : nearest?.day || today(),
                  );
                jump(step + 1);
              }}
            >
              {step === 4 ? "Confirmar reserva" : "Continuar"}
            </button>
          )}
        </div>
      </div>
    </Modal>
  );
}
export default function Visits() {
  const start = useApp((s) => s.book);
  return start ? (
    <Booking
      key={
        (start.visit?.id || "") +
        (start.repeat ? "repeat" : start.visit ? "edit" : "new")
      }
      start={start}
    />
  ) : (
    <Account />
  );
}
