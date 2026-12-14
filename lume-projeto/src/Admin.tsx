import { whatsappLink } from "./whatsapp";
import { useState, useEffect, type ReactNode } from "react";
import { Link } from "react-router-dom";
import {
  LayoutDashboard,
  CalendarDays,
  CalendarCheck2,
  Users,
  Scissors,
  Contact,
  Wallet,
  Boxes,
  Gift,
  Settings,
  Menu,
  X,
  Store,
  Plus,
  ChevronLeft,
  ChevronRight,
  Download,
  Clock3,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import {
  add,
  blank,
  cats,
  clock,
  date,
  dur,
  duration,
  fmt,
  future,
  img,
  methods,
  minutes,
  money,
  names,
  opening,
  pad,
  saveVisit,
  seed,
  sortV,
  span,
  status,
  sum,
  today,
  uid,
  valid,
  ymd,
  themes,
  accents,
  type Visit,
  type Data,
  type Pro,
  type Client,
  type Service,
} from "./model";
import {
  book,
  download,
  Logo,
  Modal,
  Photo,
  save,
  Tabs,
  toast,
  useData,
} from "./store";
import "./admin.css";
const menu = [
  "Visão geral",
  "Agenda",
  "Agendamentos",
  "Clientes",
  "Profissionais",
  "Serviços",
  "Financeiro",
  "Estoque",
  "Fidelidade",
  "Configurações",
];
const icons = [
  LayoutDashboard,
  CalendarDays,
  CalendarCheck2,
  Users,
  Contact,
  Scissors,
  Wallet,
  Boxes,
  Gift,
  Settings,
];
const plus = (a: Visit[]) => a.reduce((n, v) => n + sum(v.items), 0);
const staff = (d: Data, v: Visit) =>
  [
    ...new Set(v.items.map((x) => d.pros.find((p) => p.id === x.pid)?.name)),
  ].join(", ");
function Panel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="panel">
      <h2>{title}</h2>
      {children}
    </section>
  );
}
function Metrics({ list }: { list: [string, string | number][] }) {
  return (
    <div className="metrics">
      {list.map(([l, n]) => (
        <div key={l}>
          <small>{l}</small>
          <b>{n}</b>
        </div>
      ))}
    </div>
  );
}
type Open = { open: (v: Visit) => void };
function Rows({ visits, open }: { visits: Visit[] } & Open) {
  const d = useData();
  return (
    <div>
      {!visits.length && <p className="py-6">Nenhum horário neste período.</p>}
      {visits.map((v) => (
        <button key={v.id} className="vrow" onClick={() => open(v)}>
          <div>
            <b>{clock(v.at)}</b>
            <small>{fmt(v.day)}</small>
          </div>
          <div>
            <b>{v.client.name}</b>
            <small>{names(v)}</small>
          </div>
          <span>{staff(d, v)}</span>
          <span className={"badge b" + v.status}>
            {v.block ? "Bloqueado" : status[v.status]}
          </span>
          <b>{money(sum(v.items))}</b>
        </button>
      ))}
    </div>
  );
}
function Overview({ open }: Open) {
  const d = useData(),
    day = today(),
    all = d.visits.filter((v) => !v.block && v.status < 4),
    real = all.filter((v) => v.status === 3),
    current = all.filter((v) => v.day === day),
    month = all.filter((v) => v.day.startsWith(day.slice(0, 7))),
    up = all.filter((v) => v.status < 3 && future(v.day, v.at)).sort(sortV);
  const series = Array.from({ length: 7 }, (_, i) => {
    const x = add(day, i - 6);
    return {
      day: date(x).toLocaleDateString("pt-BR", {
        day: "numeric",
        month: "numeric",
      }),
      total: plus(real.filter((v) => v.day === x)),
    };
  });
  const capacity = d.pros
    .filter((p) => p.active)
    .reduce((acc, p) => {
      const lo = Math.max(d.cfg.open, p.start),
        hi = Math.min(opening(d.cfg, day), p.end);
      return (
        acc +
        Math.max(
          0,
          hi - lo - Math.max(0, Math.min(hi, p.back) - Math.max(lo, p.pause)),
        )
      );
    }, 0);
  const popular = d.services
    .map((s) => ({
      s,
      n: real.flatMap((v) => v.items).filter((i) => i.sid === s.id).length,
    }))
    .sort((a, b) => b.n - a.n)
    .slice(0, 5);
  return (
    <>
      <p className="mb-5">{fmt(day, true)}</p>
      <Metrics
        list={[
          ["Agendamentos hoje", current.length],
          [
            "Faturamento hoje",
            money(plus(current.filter((v) => v.status === 3))),
          ],
          [
            "Faturamento no mês",
            money(plus(month.filter((v) => v.status === 3))),
          ],
          ["A receber no mês", money(plus(month.filter((v) => v.status < 3)))],
          [
            "Ocupação hoje",
            capacity
              ? Math.round(
                  (current.reduce((n, v) => n + duration(v.items), 0) * 100) /
                    capacity,
                ) + "%"
              : "Fechado",
          ],
          [
            "Clientes recorrentes",
            d.clients.filter(
              (c) => real.filter((v) => v.client.phone === c.phone).length > 1,
            ).length,
          ],
        ]}
      />
      <div className="dual">
        <Panel title="Faturamento nos últimos 7 dias">
          <div style={{ height: 248 }}>
            <ResponsiveContainer>
              <BarChart data={series}>
                <CartesianGrid vertical={false} stroke="#ece7e2" />
                <XAxis
                  dataKey="day"
                  tickLine={false}
                  axisLine={false}
                  interval={0}
                  fontSize={11}
                />
                <YAxis
                  width={43}
                  tickLine={false}
                  axisLine={false}
                  fontSize={12}
                />
                <Tooltip
                  formatter={(n) => money(Number(n))}
                  cursor={{ fill: "#f4efeb" }}
                />
                <Bar
                  name="Serviços"
                  dataKey="total"
                  fill="#aa7956"
                  radius={[5, 5, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>
        <Panel title="Serviços mais realizados">
          {popular.map(({ s, n }) => (
            <div className="stat" key={s.id}>
              {s.name}
              <b>{n}</b>
            </div>
          ))}
        </Panel>
      </div>
      <Panel title="Próximas clientes">
        <Rows visits={up.slice(0, 5)} open={open} />
      </Panel>
    </>
  );
}
function EditVisit({ v, close }: { v: Visit; close: () => void }) {
  const d = useData(),
    [s, set] = useState(v.status),
    [pay, method] = useState(v.payment);
  function commit(st: number) {
    const updated = { ...v, status: st, payment: pay };
    if (v.status >= 4 && st < 4 && !valid(d, updated))
      return toast(
        "Não foi possível restaurar. Verifique o horário e a disponibilidade.",
      );
    if (save(saveVisit(d, updated), "Agenda atualizada")) close();
  }
  return (
    <Modal label="Gerenciar horário" cls="adminModal" close={close}>
      <div className="pad">
        <small>
          {v.id} · {fmt(v.day, true)}
        </small>
        <h3>{v.client.name}</h3>
        {v.items.map((i, j) => (
          <div className="stat" key={j}>
            <div>
              <b>{i.name}</b>
              <p>
                {clock(span(v, j))} – {clock(span(v, j + 1))} ·{" "}
                {d.pros.find((p) => p.id === i.pid)?.name}
              </p>
            </div>
            {!v.block && money(i.price)}
          </div>
        ))}
        <p className="my-4">
          {v.client.phone} {v.client.notes}
        </p>
        {v.client.ref && (
          <img className="w-32 mb-4" src={v.client.ref} alt="Referência" />
        )}
        {v.block ? (
          <button
            className="btn dark"
            onClick={() => {
              save(
                { visits: d.visits.filter((x) => x.id !== v.id) },
                "Horário liberado",
              );
              close();
            }}
          >
            Liberar horário
          </button>
        ) : (
          <>
            <div className="fields">
              <label>
                Status
                <select value={s} onChange={(e) => set(+e.target.value)}>
                  {status.map((t, i) => (
                    <option value={i} key={i}>
                      {t}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Pagamento simulado
                <select value={pay} onChange={(e) => method(e.target.value)}>
                  {methods.map((m) => (
                    <option key={m}>{m}</option>
                  ))}
                </select>
              </label>
            </div>
            <div className="toolbar">
              <button className="btn dark" onClick={() => commit(s)}>
                Salvar
              </button>
              {v.status < 3 && (
                <>
                  <button
                    className="under"
                    onClick={() => {
                      close();
                      book({ visit: v, admin: true });
                    }}
                  >
                    Reagendar
                  </button>
                  <button
                    className="under"
                    onClick={() => {
                      if (confirm("Cancelar o atendimento?")) commit(4);
                    }}
                  >
                    Cancelar
                  </button>
                </>
              )}
            </div>
          </>
        )}
      </div>
    </Modal>
  );
}
function Agenda({ open }: Open) {
  const d = useData(),
    [day, pick] = useState(() =>
      add(today(), Math.max(0, 2 - date(today()).getDay())),
    ),
    [pid, pro] = useState(""),
    [mode, view] = useState(0),
    [blocking, block] = useState(false);
  let team = d.pros.filter((p) => !pid || p.id === pid);
  const list = d.visits
    .filter((v) => v.status < 4 && v.items.some((i) => !pid || i.pid === pid))
    .sort(sortV);
  const dayVisits = list.filter((v) => v.day === day);
  const from =
    mode === 1 ? add(day, -date(day).getDay()) : day.slice(0, 7) + "-01";
  const days = Array.from(
    {
      length:
        mode === 1
          ? 7
          : new Date(
              date(from).getFullYear(),
              date(from).getMonth() + 1,
              0,
            ).getDate(),
    },
    (_, n) => add(from, n),
  );
  function move(n: number) {
    pick(
      mode < 2
        ? add(day, mode === 0 ? n : 7 * n)
        : ymd(new Date(date(from).getFullYear(), date(from).getMonth() + n, 1)),
    );
  }
  function drop(id: string, at: number, pid: string) {
    const v = list.find((v) => v.id === id);
    if (!v || v.status >= 2) return;
    const split = new Set(v.items.map((x) => x.pid)).size > 1;
    const u = {
      ...v,
      at,
      items: v.items.map((i) => ({ ...i, pid: split ? i.pid : pid })),
    };
    if (split && v.items[0].pid !== pid)
      return toast("Use Reagendar para trocar a equipe.");
    if (!valid(d, u))
      return toast(
        "Horário ocupado, fora do expediente ou serviço incompatível.",
      );
    save(saveVisit(d, u), "Horário alterado");
  }
  function interval() {
    return Array.from(
      {
        length: Math.ceil((Math.max(d.cfg.sat, d.cfg.close) - d.cfg.open) / 60),
      },
      (_, i) => d.cfg.open + i * 60,
    );
  }
  return (
    <>
      <div className="toolbar agendaFilters">
        <Tabs list={["Dia", "Semana", "Mês"]} current={mode} on={view} />
        <select
          aria-label="Profissional"
          value={pid}
          onChange={(e) => pro(e.target.value)}
        >
          <option value="">Toda a equipe</option>
          {d.pros.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
        <button className="chip" onClick={() => block(true)}>
          Bloquear horário
        </button>
        <button
          className="chip"
          onClick={() => book({ admin: true, day, pid })}
        >
          Encaixe
        </button>
      </div>
      <div className="toolbar agendaDay">
        <button aria-label="Anterior" onClick={() => move(-1)}>
          <ChevronLeft />
        </button>
        <input
          aria-label="Data da agenda"
          type="date"
          value={day}
          onChange={(e) => e.target.value && pick(e.target.value)}
        />
        <button aria-label="Seguinte" onClick={() => move(1)}>
          <ChevronRight />
        </button>
        <button onClick={() => pick(today())}>Hoje</button>
        <p>{fmt(day, true)}</p>
      </div>
      <div className="pocketAgenda">
        {mode !== 0 && (
          <div className="monthGrid">
            {["D", "S", "T", "Q", "Q", "S", "S"].map((weekday, i) => (
              <small key={i}>{weekday}</small>
            ))}
            {days.map((x, i) => {
              const count = list.filter((v) => v.day === x).length;
              return (
                <button
                  key={x}
                  aria-label={fmt(x, true) + " · " + count + " horários"}
                  aria-pressed={x === day}
                  onClick={() => pick(x)}
                  style={
                    i === 0
                      ? { gridColumnStart: date(x).getDay() + 1 }
                      : undefined
                  }
                >
                  {date(x).getDate()}
                  {!!count && <i />}
                </button>
              );
            })}
          </div>
        )}
        <div className="pocketList">
          <p>
            {fmt(day, true)} · {dayVisits.length}{" "}
            {dayVisits.length === 1 ? "horário" : "horários"}
          </p>
          {dayVisits.length === 0 && (
            <p>
              {opening(d.cfg, day)
                ? "Ainda não há reservas."
                : "Salão fechado nesta data."}
            </p>
          )}
          {dayVisits.map((v) => (
            <button key={v.id} onClick={() => open(v)}>
              <div>
                <b>{clock(v.at)}</b>
                <small>{clock(v.at + duration(v.items))}</small>
              </div>
              <div>
                <b>{v.client.name}</b>
                <small>{names(v)}</small>
                <small>{staff(d, v)}</small>
                <span className={"badge b" + (v.block ? 4 : v.status)}>
                  {v.block ? "Bloqueado" : status[v.status]}
                </span>
              </div>
              <ChevronRight size={17} />
            </button>
          ))}
        </div>
      </div>
      {mode === 0 ? (
        <div className="gridscroll">
          <div
            className="schedule"
            style={{
              gridTemplateColumns:
                "63px repeat(" + team.length + ",minmax(160px,1fr))",
            }}
          >
            <div>
              <b>
                <Clock3 size={16} />
              </b>
              {interval().map((at) => (
                <div className="hour" key={at}>
                  {clock(at)}
                </div>
              ))}
            </div>
            {team.map((p) => (
              <div key={p.id}>
                <b>
                  <img src={p.photo} alt="" />
                  {p.name}
                </b>
                <div
                  className="track"
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    drop(
                      e.dataTransfer.getData("text/plain"),
                      Math.floor(
                        (e.clientY -
                          e.currentTarget.getBoundingClientRect().top) /
                          22.5,
                      ) *
                        15 +
                        d.cfg.open,
                      p.id,
                    );
                  }}
                >
                  {interval().map((at) => (
                    <div key={at} className="hour">
                      {[0, 15, 30, 45].map((m) => (
                        <i
                          key={m}
                          className={
                            !p.active ||
                            at + m >= Math.min(p.end, opening(d.cfg, day)) ||
                            at + m < p.start ||
                            (at + m >= p.pause && at + m < p.back)
                              ? "closed"
                              : ""
                          }
                        />
                      ))}
                    </div>
                  ))}
                  {list
                    .filter((v) => v.day === day)
                    .flatMap((v) =>
                      v.items.map(
                        (s, i) =>
                          p.id === s.pid && (
                            <button
                              key={v.id + i}
                              draggable={v.status < 2}
                              onDragStart={(e) =>
                                e.dataTransfer.setData("text/plain", v.id)
                              }
                              title={v.client.name + " · " + s.name}
                              className={"event b" + (v.block ? 4 : v.status)}
                              style={{
                                top: (span(v, i) - d.cfg.open) * 1.5,
                                height: s.min * 1.5 - 2,
                              }}
                              onClick={() => open(v)}
                            >
                              {clock(span(v, i))} · {v.client.name}
                              <small>{s.name}</small>
                            </button>
                          ),
                      ),
                    )}
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="gridscroll">
          <div className="week">
            {["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"].map((x) => (
              <b key={x}>{x}</b>
            ))}
            {days.map((a, i) => (
              <div
                key={a}
                style={
                  i === 0
                    ? { gridColumnStart: date(a).getDay() + 1 }
                    : undefined
                }
              >
                <button
                  className="under"
                  onClick={() => {
                    pick(a);
                    view(0);
                  }}
                >
                  {fmt(a)}
                </button>
                {list
                  .filter((v) => v.day === a)
                  .map((v) => (
                    <button
                      key={v.id}
                      className={"badge b" + v.status}
                      onClick={() => open(v)}
                    >
                      {clock(v.at)} {v.client.name}
                    </button>
                  ))}
              </div>
            ))}
          </div>
        </div>
      )}
      {opening(d.cfg, day) === 0 && mode === 0 && (
        <p className="desktopClosed">Salão fechado nesta data.</p>
      )}
      {blocking && (
        <Modal label="Bloqueio" close={() => block(false)}>
          <div className="pad">
            <h3>Bloquear horário</h3>
            <form
              className="fields"
              onSubmit={(e) => {
                e.preventDefault();
                const f = new FormData(e.currentTarget),
                  at = minutes(String(f.get("at"))),
                  v: Visit = {
                    id: uid(),
                    at,
                    day: String(f.get("day")),
                    block: true,
                    status: 1,
                    payment: "",
                    client: { ...blank, name: "Bloqueado" },
                    mine: false,
                    items: [
                      {
                        pid: String(f.get("p")),
                        price: 0,
                        min: minutes(String(f.get("end"))) - at,
                        sid: "",
                        name: "Indisponível",
                        cost: 0,
                      },
                    ],
                  };
                if (!valid(d, v))
                  return toast(
                    "Confira horário, expediente e reservas existentes.",
                  );
                save(saveVisit(d, v), "Bloqueio adicionado");
                pick(v.day);
                block(false);
              }}
            >
              <label>
                Profissional
                <select name="p">
                  {team.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Data
                <input
                  name="day"
                  type="date"
                  required
                  min={today()}
                  defaultValue={day}
                />
              </label>
              <label>
                Início
                <input name="at" type="time" required defaultValue="10:00" />
              </label>
              <label>
                Fim
                <input name="end" type="time" required defaultValue="11:00" />
              </label>
              <button className="btn dark wide">Bloquear</button>
            </form>
          </div>
        </Modal>
      )}
    </>
  );
}
function Reservations({ open }: Open) {
  const d = useData(),
    [q, set] = useState(""),
    [filter, choose] = useState(-1),
    [day, pick] = useState("");
  const list = d.visits
    .filter(
      (v) =>
        !v.block &&
        (filter < 0 || filter === v.status) &&
        (!day || v.day === day) &&
        [v.client.name, v.id, staff(d, v), names(v)]
          .join(" ")
          .toLowerCase()
          .includes(q.toLowerCase()),
    )
    .sort(sortV);
  return (
    <>
      <div className="toolbar">
        <input
          placeholder="Cliente, reserva ou serviço"
          value={q}
          onChange={(e) => set(e.target.value)}
        />
        <input
          aria-label="Filtrar por data"
          type="date"
          value={day}
          onChange={(e) => pick(e.target.value)}
        />
        <select
          aria-label="Status"
          value={filter}
          onChange={(e) => choose(+e.target.value)}
        >
          <option value={-1}>Todos os status</option>
          {status.map((s, i) => (
            <option key={i} value={i}>
              {s}
            </option>
          ))}
        </select>
      </div>
      <Panel title={list.length + " reservas"}>
        <Rows
          visits={[
            ...list.filter((v) => future(v.day, v.at)),
            ...list.filter((v) => !future(v.day, v.at)).reverse(),
          ]}
          open={open}
        />
      </Panel>
    </>
  );
}
function Records({ page }: { page: number }) {
  const d = useData(),
    [q, set] = useState(""),
    [index, edit] = useState(-1),
    key = page === 3 ? "clients" : page === 4 ? "pros" : "services",
    list = d[key];
  const item = (i: number) => {
    const a = list[i];
    if ("phone" in a) {
      const past = d.visits
        .filter((v) => v.client.phone === a.phone && v.status === 3)
        .sort(sortV);
      return [
        a.phone,
        past.length + " visitas · " + money(plus(past)),
        past.length ? "Última em " + fmt(past.at(-1)!.day) : "Nova cliente",
      ];
    }
    return [
      "skills" in a ? a.special : cats[a.cat],
      "skills" in a
        ? a.rate + "% de comissão"
        : money(a.price) + " · " + dur(a.min),
      a.active ? "Ativo" : "Inativo",
    ];
  };
  return (
    <>
      <div className="toolbar">
        <input
          placeholder="Buscar por nome"
          value={q}
          onChange={(e) => set(e.target.value)}
        />
        <button className="chip" onClick={() => edit(list.length)}>
          Adicionar cadastro
        </button>
      </div>
      <Panel title={menu[page]}>
        {list.map(
          (a, i) =>
            a.name.toLowerCase().includes(q.toLowerCase()) && (
              <button className="record" key={i} onClick={() => edit(i)}>
                <b>{a.name}</b>
                {item(i).map((x) => (
                  <span key={x}>{x}</span>
                ))}
                <span className="under">Editar</span>
              </button>
            ),
        )}
      </Panel>
      {index >= 0 && (
        <RecordEditor which={key} i={index} close={() => edit(-1)} />
      )}
    </>
  );
}
function RecordEditor({
  which,
  i,
  close,
}: {
  which: "clients" | "pros" | "services";
  i: number;
  close: () => void;
}) {
  const d = useData(),
    existing = d[which][i],
    isClient = which === "clients",
    isPro = which === "pros";
  const [a, set] = useState<Client & Service & Pro>(() => ({
    ...blank,
    id: uid(),
    skills: [],
    price: 0,
    cat: 0,
    desc: "",
    cost: 0,
    cover: img("cat0"),
    from: false,
    active: true,
    min: 45,
    start: 480,
    end: 1140,
    pause: 720,
    back: 780,
    rate: 35,
    photo: img("team0"),
    special: "",
    ...existing,
  }));
  function field(
    k: keyof typeof a,
    l: string,
    t = "text",
    required = false,
    max?: number,
  ) {
    return (
      <label key={k}>
        {l}
        <input
          required={required || t !== "text"}
          type={t}
          min={k === "min" ? 15 : 0}
          max={max}
          step={t === "number" ? "any" : undefined}
          value={t === "time" ? clock(+a[k]) : String(a[k])}
          onChange={(e) =>
            set({
              ...a,
              [k]:
                t === "number"
                  ? +e.target.value
                  : t === "time"
                    ? minutes(e.target.value)
                    : e.target.value,
            })
          }
        />
      </label>
    );
  }
  function commit() {
    if (!a.name.trim()) return toast("Informe o nome.");
    if (isClient) {
      const phone = maskPhone(a.phone);
      if (
        phone.length < 14 ||
        d.clients.some((c, j) => j !== i && c.phone === phone)
      )
        return toast("Confira o número com DDD. Ele deve ser único.");
      const {
        name,
        email,
        notes,
        hair,
        length,
        likes,
        products,
        formula,
        history,
        ref,
      } = a;
      const clients = [...d.clients];
      clients[i] = {
        name,
        email,
        notes,
        hair,
        length,
        likes,
        products,
        formula,
        history,
        ref,
        phone,
      };
      if (
        save(
          {
            clients,
            visits: d.visits.map((v) =>
              v.client.phone === d.clients[i]?.phone
                ? { ...v, client: { ...v.client, name, phone, email } }
                : v,
            ),
          },
          "Cliente salva",
        )
      )
        close();
    } else if (isPro) {
      if (a.start >= a.end || a.back < a.pause || !a.skills.length)
        return toast("Revise horários e selecione ao menos um serviço.");
      const {
        id,
        name,
        special,
        skills,
        active,
        photo,
        start,
        end,
        pause,
        back,
        rate,
      } = a;
      const pros = [...d.pros];
      pros[i] = {
        id,
        name,
        special,
        skills,
        active,
        photo,
        start,
        end,
        pause,
        back,
        rate,
      };
      if (save({ pros }, "Profissional salva")) close();
    } else {
      if (!Number.isInteger(a.min)) return toast("Use minutos inteiros.");
      const { name, id, cat, cost, cover, price, min, from, active, desc } = a;
      const services = [...d.services];
      services[i] = {
        name,
        id,
        cat,
        cost,
        cover,
        price,
        min,
        from,
        active,
        desc,
      };
      if (
        save(
          { services },
          existing
            ? "Serviço salvo"
            : "Serviço salvo. Vincule às profissionais.",
        )
      )
        close();
    }
  }
  const past = d.visits
    .filter((v) => v.client.phone === d.clients[i]?.phone)
    .sort(sortV)
    .reverse();
  return (
    <Modal label="Cadastro" close={close} cls="adminModal">
      <div className="pad">
        <h3>
          {existing ? "Editar" : "Adicionar"}{" "}
          {isClient ? "cliente" : isPro ? "profissional" : "serviço"}
        </h3>
        <form
          className="fields"
          onSubmit={(e) => {
            e.preventDefault();
            commit();
          }}
        >
          {field("name", "Nome", "text", true)}
          {isClient ? (
            <>
              {field("phone", "WhatsApp", "text", true)}
              {field("email", "E-mail")}
              {field("hair", "Tipo de cabelo")}
              {field("length", "Comprimento")}
              {field("likes", "Preferências")}
              {field("products", "Produtos usados")}
              {field("formula", "Fórmula da coloração")}
              {field("history", "Histórico capilar")}
              {field("notes", "Observações")}
              <Photo
                label="Referência"
                value={a.ref}
                on={(ref) => set({ ...a, ref })}
              />
            </>
          ) : (
            <>
              <label>
                Situação
                <select
                  value={+a.active}
                  onChange={(e) => set({ ...a, active: !!+e.target.value })}
                >
                  <option value={1}>Ativo</option>
                  <option value={0}>Inativo</option>
                </select>
              </label>
              {isPro ? (
                <>
                  {field("special", "Especialidade")}
                  {field("rate", "Comissão (%)", "number", true, 100)}
                  {field("start", "Entrada", "time")}
                  {field("end", "Saída", "time")}
                  {field("pause", "Pausa", "time")}
                  {field("back", "Retorno", "time")}
                  <Photo
                    value={a.photo}
                    label="Retrato"
                    on={(photo) => set({ ...a, photo })}
                  />
                  <div className="wide">Serviços atendidos</div>
                  {d.services.map((s) => (
                    <label key={s.id} className="skill">
                      <input
                        type="checkbox"
                        checked={a.skills.includes(s.id)}
                        onChange={(e) =>
                          set({
                            ...a,
                            skills: e.target.checked
                              ? [...a.skills, s.id]
                              : a.skills.filter((x) => x !== s.id),
                          })
                        }
                      />
                      {s.name}
                    </label>
                  ))}
                </>
              ) : (
                <>
                  <label>
                    Categoria
                    <select
                      value={a.cat}
                      onChange={(e) => set({ ...a, cat: +e.target.value })}
                    >
                      {cats.map((l, n) => (
                        <option key={l} value={n}>
                          {l}
                        </option>
                      ))}
                    </select>
                  </label>
                  {field("price", "Preço (R$)", "number")}
                  {field("min", "Duração (min)", "number")}
                  {field("cost", "Custo direto (R$)", "number")}
                  {field("desc", "Descrição")}
                  <label className="skill">
                    <input
                      type="checkbox"
                      checked={a.from}
                      onChange={(e) => set({ ...a, from: e.target.checked })}
                    />
                    Preço a partir de
                  </label>
                  <Photo
                    label="Imagem"
                    value={a.cover}
                    on={(cover) => set({ ...a, cover })}
                  />
                </>
              )}
            </>
          )}
          <button className="btn dark wide">Salvar cadastro</button>
        </form>
        {isClient &&
          past.map((v) => (
            <div key={v.id} className="stat">
              <div>
                <b>
                  {fmt(v.day)} · {names(v)}
                </b>
                <p>
                  {status[v.status]} · {v.client.notes}
                </p>
                {v.client.ref && (
                  <img src={v.client.ref} className="w-20" alt="Referência" />
                )}
              </div>
              {money(sum(v.items))}
            </div>
          ))}
      </div>
    </Modal>
  );
}
function maskPhone(v: string) {
  return v
    .replace(/\D/g, "")
    .slice(0, 11)
    .replace(/^(\d{2})(\d)/, "($1) $2")
    .replace(/(\d{4,5})(\d{4})$/, "$1-$2");
}
function Finance() {
  const d = useData(),
    [period, set] = useState(2),
    [day, pick] = useState(today());
  const from =
      period === 0
        ? day
        : period === 1
          ? add(day, -date(day).getDay())
          : day.slice(0, 7) + "-01",
    to =
      period === 0
        ? day
        : period === 1
          ? add(from, 6)
          : ymd(new Date(date(day).getFullYear(), date(day).getMonth() + 1, 0));
  const within = (x: { day: string }) => x.day >= from && x.day <= to;
  const visits = d.visits.filter(
      (v) => !v.block && v.status === 3 && within(v),
    ),
    items = visits.flatMap((v) => v.items),
    logs = d.ledger.filter(within);
  const calc = (inc: boolean) =>
    logs.filter((l) => l.value > 0 === inc).reduce((n, l) => n + l.value, 0);
  const total = plus(visits) + calc(true);
  function csv() {
    const rows = [
      ["Data", "Descrição", "Forma de pagamento", "Valor"],
      ...visits.map((v) => [v.day, names(v), v.payment, sum(v.items)]),
      ...logs.map((l) => [l.day, l.name, l.method, l.value]),
    ];
    download(
      "financeiro-" + from + ".csv",
      "\ufeff" +
        rows
          .map((r) =>
            r
              .map(
                (x) =>
                  '"' +
                  (typeof x === "string"
                    ? x.replace(/^[=+@-]/, "'$&").replaceAll('"', '""')
                    : x.toFixed(2).replace(".", ",")) +
                  '"',
              )
              .join(";"),
          )
          .join("\r\n"),
      "text/csv",
    );
  }
  return (
    <>
      <div className="toolbar">
        <Tabs list={["Dia", "Semana", "Mês"]} current={period} on={set} />
        <input
          type="date"
          aria-label="Período"
          value={day}
          onChange={(e) => e.target.value && pick(e.target.value)}
        />
        <button className="chip" onClick={csv}>
          <Download size={16} />
          Exportar CSV
        </button>
      </div>
      <Metrics
        list={[
          ["Entradas", money(total)],
          ["Despesas lançadas", money(-calc(false))],
          ["Saldo de caixa", money(total + calc(false))],
          [
            "Ticket médio",
            money(visits.length ? plus(visits) / visits.length : 0),
          ],
        ]}
      />
      <div className="dual">
        <Panel title="Receita e comissão">
          {d.pros.map((p) => {
            const n = sum(items.filter((i) => i.pid === p.id));
            return (
              <div key={p.id} className="stat">
                <b>{p.name}</b>
                <div>
                  {money(n)}
                  <p>Comissão · {money((n * p.rate) / 100)}</p>
                </div>
              </div>
            );
          })}
        </Panel>
        <Panel title="Margem após custos diretos">
          {d.services
            .map((s) => ({
              name: s.name,
              x: items
                .filter((i) => i.sid === s.id)
                .reduce((n, i) => n + i.price - i.cost, 0),
            }))
            .sort((a, b) => b.x - a.x)
            .slice(0, 5)
            .map((s, i) => (
              <div className="stat" key={i}>
                {s.name}
                <b>{money(s.x)}</b>
              </div>
            ))}
        </Panel>
      </div>
      <Panel title="Nova movimentação">
        <form
          className="toolbar"
          onSubmit={(e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            save(
              {
                ledger: [
                  {
                    day,
                    name: String(f.get("name")),
                    value: Number(f.get("sign")) * Number(f.get("value")),
                    method: String(f.get("method")),
                  },
                  ...d.ledger,
                ],
              },
              "Movimentação registrada",
            );
            e.currentTarget.reset();
          }}
        >
          <input name="name" placeholder="Descrição" required />
          <select name="sign" aria-label="Tipo">
            <option value={-1}>Despesa</option>
            <option value={1}>Entrada</option>
          </select>
          <input
            name="value"
            type="number"
            min=".01"
            step=".01"
            required
            placeholder="R$"
          />
          <select name="method" aria-label="Pagamento">
            {methods.map((m) => (
              <option key={m}>{m}</option>
            ))}
          </select>
          <button className="btn dark">Registrar em {fmt(day)}</button>
        </form>
        {logs.map((l, i) => (
          <div key={i} className="stat">
            {fmt(l.day)} · {l.name} · {l.method}
            <b>{money(l.value)}</b>
          </div>
        ))}
      </Panel>
    </>
  );
}
function Stock() {
  const d = useData();
  function update(i: number, n: number) {
    const stock = d.stock.map((s, j) => (i === j ? { ...s, n: s.n + n } : s));
    if (stock[i].n < 0) return toast("Quantidade insuficiente");
    save(
      { stock, moves: [{ name: stock[i].name, n, day: today() }, ...d.moves] },
      "Estoque atualizado",
    );
  }
  return (
    <>
      <Panel title="Produtos">
        <form
          className="toolbar"
          onSubmit={(e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            save(
              {
                stock: [
                  ...d.stock,
                  {
                    name: String(f.get("name")),
                    n: +String(f.get("n")),
                    min: +String(f.get("min")),
                  },
                ],
              },
              "Produto adicionado",
            );
            e.currentTarget.reset();
          }}
        >
          <input name="name" required placeholder="Produto" />
          <input
            type="number"
            placeholder="Quantidade"
            name="n"
            required
            min={0}
          />
          <input
            type="number"
            name="min"
            min={0}
            placeholder="Mínimo"
            required
          />
          <button className="btn dark">Adicionar</button>
        </form>
        {d.stock.map((s, i) => (
          <div key={i} className="stat">
            <div>
              <b>{s.name}</b>
              <p>
                Mínimo · {s.min}{" "}
                {s.n <= s.min && (
                  <span className="badge b4">Repor estoque</span>
                )}
              </p>
            </div>
            <div className="flex gap-3 items-center">
              <button
                className="chip"
                aria-label={"Retirar " + s.name}
                disabled={!s.n}
                onClick={() => update(i, -1)}
              >
                −
              </button>
              {s.n}
              <button
                className="chip"
                aria-label={"Entrada " + s.name}
                onClick={() => update(i, 1)}
              >
                +
              </button>
            </div>
          </div>
        ))}
      </Panel>
      <Panel title="Entradas e saídas">
        {!d.moves.length && <p>Sem movimentações.</p>}
        {d.moves.map((l, i) => (
          <div className="stat" key={i}>
            {fmt(l.day)} · {l.name}
            <b>
              {l.n > 0 ? "+" : ""}
              {l.n}
            </b>
          </div>
        ))}
      </Panel>
    </>
  );
}
function SettingsView({ loyal = false }: { loyal?: boolean }) {
  const d = useData(),
    [a, set] = useState(d.cfg);
  function f(k: keyof typeof a, l: string, t = "text") {
    return (
      <label>
        {l}
        <input
          type={t}
          required
          min={t === "number" ? 1 : undefined}
          value={t === "time" ? clock(+a[k]) : a[k]}
          onChange={(e) =>
            set({
              ...a,
              [k]:
                t === "time"
                  ? minutes(e.target.value)
                  : t === "number"
                    ? +e.target.value
                    : e.target.value,
            })
          }
        />
      </label>
    );
  }
  return (
    <>
      <Panel
        title={loyal ? "Programa de fidelidade" : "Personalizar demonstração"}
      >
        <form
          className="fields"
          onSubmit={(e) => {
            e.preventDefault();
            if (a.open >= Math.min(a.close, a.sat))
              return toast("Confira o horário de fechamento.");
            if (!whatsappLink(a.phone))
              return toast("Confira o WhatsApp com DDD.");
            save({ cfg: a }, "Configuração salva");
          }}
        >
          {loyal ? (
            <>
              {f("goal", "Visitas necessárias", "number")}
              {f("reward", "Recompensa")}
            </>
          ) : (
            <>
              <div className="wide">
                <Tabs
                  list={themes}
                  current={a.theme}
                  on={(theme) => {
                    const cfg = {
                      ...a,
                      theme,
                      accent: accents[theme],
                      font:
                        theme === 2 ? "Manrope Variable" : "Cormorant Garamond",
                    };
                    set(cfg);
                    save(
                      {
                        cfg: {
                          ...d.cfg,
                          theme,
                          accent: cfg.accent,
                          font: cfg.font,
                        },
                      },
                      "Tema aplicado",
                    );
                  }}
                />
              </div>
              {f("name", "Nome do salão")}
              {f("accent", "Cor de destaque", "color")}
              <label>
                Tipografia
                <select
                  value={a.font}
                  onChange={(e) => set({ ...a, font: e.target.value })}
                >
                  {["Cormorant Garamond", "Georgia", "Manrope Variable"].map(
                    (l) => (
                      <option key={l}>{l}</option>
                    ),
                  )}
                </select>
              </label>
              {f("address", "Endereço")}
              {f("ig", "Instagram")}
              {f("phone", "WhatsApp")}
              {f("title", "Título")}
              {f("sub", "Destaque")}
              {f("copy", "Apresentação")}
              {f("open", "Abertura", "time")}
              {f("close", "Fechamento · ter a sex", "time")}
              {f("sat", "Fechamento · sábado", "time")}
              <Photo
                value={a.logo}
                label="Logotipo"
                on={(logo) => set({ ...a, logo })}
              />
              <Photo
                value={a.hero}
                label="Capa"
                on={(hero) => set({ ...a, hero })}
              />
              <Photo
                value={a.studio}
                label="Foto do studio"
                on={(studio) => set({ ...a, studio })}
              />
            </>
          )}
          <div className="wide toolbar">
            <button className="btn dark">Salvar alterações</button>
            {!loyal && (
              <button
                className="under"
                type="button"
                onClick={() => {
                  if (
                    confirm(
                      "Restaurar todos os dados iniciais? As alterações e reservas deste navegador serão apagadas.",
                    )
                  ) {
                    const reset = seed();
                    save(reset, "Demonstração restaurada");
                    set(reset.cfg);
                  }
                }}
              >
                Restaurar demonstração
              </button>
            )}
          </div>
        </form>
      </Panel>
      {loyal && (
        <Panel title="Visitas concluídas">
          {d.clients.map((c) => {
            const n = d.visits.filter(
              (v) => v.status === 3 && v.client.phone === c.phone,
            ).length;
            return (
              <div className="stat" key={c.phone}>
                {c.name}
                <b>
                  {n} / {d.cfg.goal}{" "}
                  {n >= d.cfg.goal ? "· Benefício disponível" : ""}
                </b>
              </div>
            );
          })}
        </Panel>
      )}
    </>
  );
}
export default function Admin() {
  const [page, p] = useState(0),
    [sidebar, show] = useState(false),
    [visit, open] = useState<Visit>();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [page]);
  return (
    <div className={"admin " + (sidebar ? "sideOpen" : "")}>
      {sidebar && (
        <button
          className="adminshade"
          aria-label="Fechar menu"
          onClick={() => show(false)}
        />
      )}
      <aside>
        <Link to="/">
          <Logo />
        </Link>
        {menu.map((l, i) => {
          const Icon = icons[i];
          return (
            <button
              key={l}
              className={i === page ? "on" : ""}
              onClick={() => {
                p(i);
                show(false);
              }}
            >
              <Icon size={19} />
              {l}
            </button>
          );
        })}
        <Link to="/">
          <Store size={18} />
          Ver site do salão
        </Link>
      </aside>
      <main>
        <div className="adminhead">
          <button
            aria-label="Menu do painel"
            aria-expanded={sidebar}
            onClick={() => show(!sidebar)}
          >
            {sidebar ? <X /> : <Menu />}
          </button>
          <div>
            <small>GESTÃO · DEMONSTRAÇÃO LOCAL</small>
            <h1>{menu[page]}</h1>
          </div>
          <button
            className="btn dark"
            aria-label="Novo horário"
            onClick={() => {
              show(false);
              book({ admin: true });
            }}
          >
            <Plus size={18} />
            <span>Novo horário</span>
          </button>
        </div>
        <div className="fade" key={page}>
          {page === 0 ? (
            <Overview open={open} />
          ) : page === 1 ? (
            <Agenda open={open} />
          ) : page === 2 ? (
            <Reservations open={open} />
          ) : page <= 5 ? (
            <Records page={page} />
          ) : page === 6 ? (
            <Finance />
          ) : page === 7 ? (
            <Stock />
          ) : (
            <SettingsView loyal={page === 8} />
          )}
        </div>
      </main>
      {visit && <EditVisit v={visit} close={() => open(undefined)} />}
    </div>
  );
}
