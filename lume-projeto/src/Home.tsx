import {
  Component,
  type ReactNode,
  useEffect,
  useState,
  lazy,
  Suspense,
  useRef,
} from "react";
import { Link } from "react-router-dom";
import {
  CalendarDays,
  CalendarCheck2,
  Scissors,
  UserRound,
  Menu,
  X,
  ChevronLeft,
  ChevronRight,
  ChevronsLeftRight,
  Maximize2,
  Plus,
  Minus,
  Heart,
  MapPin,
  Clock3,
  Instagram,
  Send,
  Check,
  Sparkles,
} from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import {
  WhatsApp,
  Logo,
  Tabs,
  Modal,
  toast,
  useData,
  book,
  save,
  ui,
} from "./store";
import {
  img,
  cats,
  money,
  dur,
  pad,
  add,
  today,
  clock,
  date,
  slots,
  next,
  fmt,
} from "./model";
const Tools = lazy(() => import("./Tools"));
const nav = [
  "Início",
  "Serviços",
  "Resultados",
  "Profissionais",
  "O Studio",
  "Contato",
];
const go = (i: number) => document.getElementById("part" + i)?.scrollIntoView();
function Star() {
  return (
    <svg
      width="17"
      height="19"
      viewBox="0 0 18 22"
      fill="currentColor"
      aria-hidden
    >
      <path d="M9 0Q10 10 18 11Q10 12 9 22Q8 12 0 11Q8 10 9 0" />
    </svg>
  );
}
function Hero() {
  const { cfg } = useData(),
    [slide, setSlide] = useState(0),
    [menu, setMenu] = useState(false),
    [active, setActive] = useState(0),
    [stuck, setStuck] = useState(false);
  const reduced = useReducedMotion();
  const swiping = useRef<{ x: number; y: number } | null>(null);
  useEffect(() => {
    if (!menu) return;
    const close = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenu(false);
    };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [menu]);
  const slides = [
    [cfg.hero, "Hair design & beauty", cfg.title, cfg.sub, cfg.copy],
    [
      img("cat1"),
      "Coloração & mechas",
      "Luz e movimento,",
      "tom sobre tom.",
      "Do mel ao dourado, descubra as nuances que trazem luz para o seu cabelo.",
    ],
    [
      img("cat3"),
      "Penteados & eventos",
      "Seu dia,",
      "seu estilo.",
      "Dos primeiros detalhes ao último grampo, um penteado feito para celebrar com você.",
    ],
  ];
  const [pic, eyebrow, title, sub, copy] = slides[slide];
  useEffect(() => {
    const scroll = () => {
      setStuck(scrollY > 48);
      setActive(
        nav.reduce(
          (a, _, i) =>
            (document.getElementById("part" + i)?.getBoundingClientRect().top ??
              1000) <
            innerHeight * 0.42
              ? i
              : a,
          0,
        ),
      );
    };
    scroll();
    window.addEventListener("scroll", scroll);
    return () => window.removeEventListener("scroll", scroll);
  }, []);
  return (
    <>
      {menu && (
        <button
          aria-label="Fechar navegação"
          className="navshade"
          onClick={() => setMenu(false)}
        />
      )}
      <header className={stuck || menu ? "stuck" : ""}>
        <div className="wrap flex items-center justify-between">
          <button
            onClick={() => {
              setMenu(false);
              go(0);
            }}
            aria-label="Início do site"
          >
            <Logo />
          </button>
          <nav
            aria-label="Navegação do salão"
            id="salon-nav"
            className={menu ? "open" : ""}
          >
            {nav.map((n, i) => (
              <button
                key={n}
                className={active === i ? "current" : ""}
                onClick={() => {
                  go(i);
                  setMenu(false);
                }}
              >
                {n}
              </button>
            ))}
            <button
              className="mobile"
              onClick={() => {
                setMenu(false);
                ui({ account: true });
              }}
            >
              Meus horários
            </button>
            <Link className="mobile" to="/admin">
              Painel do salão
            </Link>
          </nav>
          <div className="navend">
            <button
              className="icon mine"
              aria-label="Meus horários"
              title="Meus horários"
              onClick={() => {
                setMenu(false);
                ui({ account: true });
              }}
            >
              <UserRound size={21} />
            </button>
            <button
              className="btn line"
              onClick={() => {
                setMenu(false);
                book();
              }}
            >
              Agendar horário
            </button>
            <button
              className="mobile icon"
              aria-label="Menu"
              aria-controls="salon-nav"
              aria-expanded={menu}
              onClick={() => setMenu(!menu)}
            >
              {menu ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </header>
      <section
        id="part0"
        aria-label="Destaques do salão"
        onTouchStart={(e) => {
          const t = e.touches[0];
          swiping.current =
            e.touches.length === 1 && !(e.target as Element).closest("button")
              ? { x: t.clientX, y: t.clientY }
              : null;
        }}
        onTouchCancel={() => {
          swiping.current = null;
        }}
        onTouchEnd={(e) => {
          const start = swiping.current;
          swiping.current = null;
          if (!start) return;
          const t = e.changedTouches[0],
            dx = t.clientX - start.x,
            dy = t.clientY - start.y;
          if (Math.abs(dx) > 52 && Math.abs(dx) > 1.6 * Math.abs(dy))
            setSlide((n) => (n + (dx < 0 ? 1 : 2)) % slides.length);
        }}
        className={"hero slide" + slide}
        onPointerMove={(e) => {
          if (!reduced && e.pointerType === "mouse") {
            e.currentTarget.style.setProperty(
              "--px",
              (e.clientX / innerWidth - 0.5) * -10 + "px",
            );
            e.currentTarget.style.setProperty(
              "--py",
              (e.clientY / innerHeight - 0.5) * -6 + "px",
            );
          }
        }}
      >
        <div className="scene">
          <img
            key={pic}
            src={pic}
            alt="Editorial de cabelos LUMÉ"
            fetchPriority="high"
          />
        </div>
        <div className="wrap herowrap">
          <div className="intro" key={slide}>
            <div className="kicker">
              <span />
              <Star />
              {eyebrow}
            </div>
            <h1>
              {title}
              <br />
              <em>{sub}</em>
            </h1>
            <p>{copy}</p>
            <div className="actions">
              <button
                className="btn gold"
                onClick={() => book({ ids: [[], ["6"], ["14"]][slide] })}
              >
                <CalendarDays size={19} />
                Agendar minha experiência
              </button>
              <button className="under" onClick={() => go(1)}>
                Explorar serviços
              </button>
            </div>
          </div>
          <div
            className="pageMarks"
            role="group"
            aria-label="Escolher destaque"
          >
            {slides.map((item, i) => (
              <button
                key={i}
                aria-label={item[1]}
                aria-pressed={i === slide}
                onClick={() => setSlide(i)}
              >
                <i />
              </button>
            ))}
          </div>
          <div className="pager">
            <button
              aria-label="Destaque anterior"
              onClick={() => setSlide((slide + 2) % 3)}
            >
              <ChevronLeft size={19} />
            </button>
            <button
              aria-label="Próximo destaque"
              onClick={() => setSlide((slide + 1) % 3)}
            >
              <ChevronRight size={19} />
            </button>
            <span>0{slide + 1}</span>
            <div>
              <i style={{ width: ((slide + 1) * 100) / 3 + "%" }} />
            </div>
            <span>03</span>
          </div>
        </div>
      </section>
    </>
  );
}
function Services() {
  const { services, pros } = useData(),
    [cat, setCat] = useState(0),
    [id, setId] = useState("0");
  const list = services.filter((s) => s.cat === cat && s.active),
    cur = list.find((s) => s.id === id) || list[0];
  return (
    <section id="part1" className="wrap section">
      <div className="kicker">
        <Star />
        Nossos serviços
      </div>
      <h2>
        Encontre o cuidado <em>ideal para você.</em>
      </h2>
      <div className="split catalog">
        <div className="photoBox">
          <img
            key={cur?.cover}
            loading="lazy"
            src={cur?.cover || img("cat" + cat)}
            alt={cur?.name || cats[cat]}
          />
        </div>
        <div>
          <Tabs
            list={cats}
            current={cat}
            on={(n) => {
              setCat(n);
              setId("");
            }}
          />
          {!list.length && <p>Sem serviços disponíveis nesta categoria.</p>}
          {list.map((s) => (
            <div key={s.id} className="rowService">
              <button aria-expanded={s === cur} onClick={() => setId(s.id)}>
                <span>{s.name}</span>
                <small>
                  {s.from ? "A partir de " : ""}
                  {money(s.price)}
                </small>
                {s === cur ? <Minus /> : <Plus />}
              </button>
              {s === cur && (
                <motion.div
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  <p>{s.desc}</p>
                  <p className="small">
                    {dur(s.min)} ·{" "}
                    {pros
                      .filter((p) => p.active && p.skills.includes(s.id))
                      .map((p) => p.name.split(" ")[0])
                      .join(", ")}
                  </p>
                  <button
                    className="btn dark"
                    onClick={() => book({ ids: [s.id] })}
                  >
                    Agendar serviço
                  </button>
                </motion.div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
const colors = [
    "Preto",
    "Castanho",
    "Chocolate",
    "Ruivo",
    "Loiro",
    "Morena iluminada",
    "Platinado",
  ],
  swatches = [
    "#221b19",
    "#543522",
    "#81462f",
    "#c35f2e",
    "#daa966",
    "#a57951",
    "#eee1c9",
  ];
const filters = [
  "saturate(.2) brightness(.32) contrast(1.13)",
  "saturate(.65) brightness(.51) contrast(1.12)",
  "saturate(.9) brightness(.64) hue-rotate(-10deg)",
  "hue-rotate(-18deg) saturate(1.5) brightness(.87)",
  "saturate(.76) brightness(1.14)",
  "saturate(.69) brightness(.82) contrast(1.45)",
  "saturate(.19) brightness(1.35)",
];
const styles = ["Liso", "Ondulado", "Cacheado", "Curto", "Longo"];
function Transform() {
  const [color, c] = useState(5),
    [style, s] = useState(1);
  return (
    <section className="contrast">
      <div className="wrap split section transformLook">
        <div>
          <div className="kicker">
            <Star />
            Simulador de visual
          </div>
          <h2>
            Descubra sua
            <br />
            <em>próxima versão.</em>
          </h2>
          <p>
            Cor · <b>{colors[color]}</b>
          </p>
          <div className="swatches">
            {colors.map((a, i) => (
              <button
                key={a}
                style={{ background: swatches[i] }}
                aria-label={a}
                title={a}
                aria-pressed={i === color}
                onClick={() => c(i)}
              />
            ))}
          </div>
          <Tabs current={style} list={styles} on={s} />
          <button
            className="btn gold"
            onClick={() =>
              book({
                ids: [
                  ["3", "3", "3", "3", "7", "5", "7"][color],
                  ...(style === 3 ? ["0"] : []),
                ],
                notes:
                  "Referência do simulador · " +
                  colors[color] +
                  " / " +
                  styles[style],
              })
            }
          >
            Quero esse visual
          </button>
          <small>
            Simulação ilustrativa. A cor final depende da base dos fios.
          </small>
        </div>
        <div className="lookImage">
          <img
            src={img("style" + style)}
            loading="lazy"
            key={style}
            style={{ filter: filters[color] }}
            alt={styles[style] + " · " + colors[color]}
          />
        </div>
      </div>
    </section>
  );
}
function Gallery() {
  const [i, set] = useState(0),
    [x, pos] = useState(44),
    [full, zoom] = useState(false);
  const labels = ["Morena iluminada", "Corte feminino", "Hidratação"];
  const comparison = (
    <div className="compare">
      <img loading="lazy" alt="Depois" src={img("gallery" + (i + 3))} />
      <img
        loading="lazy"
        className="before"
        style={{ clipPath: "inset(0 " + (100 - x) + "% 0 0)" }}
        alt="Antes"
        src={img("gallery" + i)}
      />
      <div style={{ left: x + "%" }}>
        <ChevronsLeftRight />
      </div>
      <input
        type="range"
        aria-label="Comparar antes e depois"
        min="0"
        max="100"
        value={x}
        onChange={(e) => pos(+e.target.value)}
      />
      <span>Antes</span>
      <span>Depois</span>
      {!full && (
        <button aria-label="Ampliar comparação" onClick={() => zoom(true)}>
          <Maximize2 size={20} />
        </button>
      )}
    </div>
  );
  return (
    <section id="part2" className="wrap section split gallery">
      {comparison}
      <div>
        <div className="kicker">
          <Star />
          Resultados
        </div>
        <h2>
          Transformações
          <br />
          <em>que inspiram.</em>
        </h2>
        <p>
          Arraste o divisor para comparar o antes e o depois de cada
          procedimento ilustrativo.
        </p>
        <div className="thumbs">
          {labels.map((l, j) => (
            <button
              key={l}
              aria-pressed={i === j}
              onClick={() => {
                set(j);
                pos(44);
              }}
            >
              <img alt="" loading="lazy" src={img("gallery" + (j + 3))} />
              {l}
            </button>
          ))}
        </div>
        <button
          className="btn dark"
          onClick={() => book({ ids: [["5", "0", "8"][i]] })}
        >
          Agendar {labels[i].toLowerCase()}
        </button>
      </div>
      {full && (
        <Modal label={labels[i]} close={() => zoom(false)} cls="lightbox">
          {comparison}
        </Modal>
      )}
    </section>
  );
}
function Team() {
  const { pros, fav } = useData();
  return (
    <section id="part3" className="team section">
      <div className="wrap">
        <div className="kicker">
          <Star />
          Profissionais
        </div>
        <h2>
          Conheça <em>nossa equipe.</em>
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
          {pros
            .filter((p) => p.active)
            .map((p) => (
              <article key={p.id}>
                <img src={p.photo} alt={p.name} loading="lazy" />
                <button
                  className="heart"
                  onClick={() =>
                    save(
                      { fav: fav === p.id ? "" : p.id },
                      fav === p.id ? "Favorita removida" : "Favorita salva",
                    )
                  }
                  aria-label={"Favoritar " + p.name}
                  aria-pressed={fav === p.id}
                >
                  <Heart
                    size={19}
                    fill={fav === p.id ? "currentColor" : "none"}
                  />
                </button>
                <h3>{p.name}</h3>
                <p>{p.special}</p>
                <button className="under" onClick={() => book({ pid: p.id })}>
                  Agendar horário
                </button>
              </article>
            ))}
        </div>
      </div>
    </section>
  );
}
const still = (
  <img
    className="objectStill"
    loading="lazy"
    src={img("tools")}
    alt="Tesoura, pente, secador e sérum capilar"
  />
);
class SceneGuard extends Component<
  { children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? still : this.props.children;
  }
}
function detectGraphics() {
  try {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
    const gl = document.createElement("canvas").getContext("webgl2");
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
    return !!gl;
  } catch {
    return false;
  }
}
let graphics: boolean | undefined;
function Studio() {
  const { cfg } = useData(),
    ref = useRef<HTMLDivElement>(null),
    [show, set] = useState(false);
  useEffect(() => {
    const watcher = new IntersectionObserver((a) => set(a[0].isIntersecting), {
      rootMargin: "200px",
    });
    watcher.observe(ref.current!);
    return () => watcher.disconnect();
  }, []);
  return (
    <>
      <section id="part4" className="wrap section split studio">
        <div>
          <div className="kicker">
            <Star />O Studio
          </div>
          <h2>
            Por dentro <em>do {cfg.name}.</em>
          </h2>
          <p>
            O atendimento começa com uma conversa sobre seu cabelo, sua rotina e
            o resultado que você imagina. A partir daí, escolhemos juntas o
            corte, a cor e a finalização.
          </p>
          <div className="objects" ref={ref}>
            {show && (graphics ??= detectGraphics()) ? (
              <SceneGuard>
                <Suspense fallback={still}>
                  <Tools />
                </Suspense>
              </SceneGuard>
            ) : (
              still
            )}
          </div>
          <button className="under" onClick={() => book()}>
            Reservar meu horário
          </button>
        </div>
        <div className="photoBox">
          <img loading="lazy" src={cfg.studio} alt="Interior do salão" />
        </div>
      </section>
      <footer id="part5" className="contrast">
        <div className="wrap">
          <div className="footgrid">
            <Logo />
            <div className="contact">
              <h3>Contato</h3>
              <p>
                <MapPin />
                {cfg.address}
              </p>
              <p>
                <Instagram />
                {cfg.ig}
              </p>
              <WhatsApp>WhatsApp · {cfg.phone}</WhatsApp>
            </div>
            <div className="hours">
              <h3>Atendimento</h3>
              <p>
                <Clock3 />
                Terça a sexta · {clock(cfg.open)} – {clock(cfg.close)}
              </p>
              <p>
                <Clock3 />
                Sábado · {clock(cfg.open)} – {clock(cfg.sat)}
              </p>
              <p>
                <Clock3 />
                Domingo e segunda · Fechado
              </p>
            </div>
            <div className="footlinks">
              <button onClick={() => ui({ account: true })}>
                Meus horários
              </button>
              <Link to="/admin">Painel do salão</Link>
            </div>
          </div>
          <div className="flex flex-wrap justify-between gap-3">
            <small>Demonstração · Dados e imagens fictícios</small>
            <small>
              Design e tecnologia por <b>KODEX.</b>
            </small>
          </div>
        </div>
      </footer>
    </>
  );
}
function Luna() {
  const data = useData(),
    [open, toggle] = useState(false),
    [q, setQ] = useState(""),
    [history, set] = useState<
      {
        user: string;
        text: string;
        sid?: string;
        day?: string;
        account?: boolean;
      }[]
    >([]);
  const chat = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (e: KeyboardEvent) => {
      if (e.key === "Escape") toggle(false);
    };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [open]);
  useEffect(() => {
    if (chat.current) chat.current.scrollTop = chat.current.scrollHeight;
  }, [history, open]);
  function ask(user: string) {
    if (!user.trim()) return;
    const norm = (v: string) =>
      v
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase();
    const a = norm(user),
      services = data.services.filter((s) => s.active);
    const match =
      services.find((s) => a.includes(norm(s.name))) ||
      services.find((s) => a.includes(norm(s.name).split(" ")[0]));
    const service = match || services.find((s) => s.id === "0") || services[0];
    if (!service) return toast("Não há serviços ativos.");
    const team = data.pros.filter(
      (p) => p.active && p.skills.includes(service.id),
    );
    const account = /remarc|reagend|cancel|meus horarios/.test(a);
    const day = a.includes("amanha")
      ? add(today(), 1)
      : a.includes("sabad")
        ? add(today(), (6 - date(today()).getDay() + 7) % 7)
        : a.includes("hoje")
          ? today()
          : "";
    const n = next(data, [service], "", "", day || today());
    let text =
      service.name +
      " · " +
      (service.from ? "a partir de " : "") +
      money(service.price) +
      " · " +
      dur(service.min) +
      ". " +
      service.desc;
    if (account)
      text =
        "Em Meus horários, abra a reserva desejada e escolha Reagendar ou Cancelar.";
    else if (day && /profission|quem|equipe/.test(a) && !match) {
      const available = data.pros.filter(
        (p) =>
          p.active &&
          services.some(
            (s) =>
              p.skills.includes(s.id) &&
              slots(data, [s], p.id, day, "", true).length,
          ),
      );
      text = available.length
        ? "Em " +
          fmt(day) +
          ", temos horários com " +
          available.map((p) => p.name).join(", ") +
          ". A disponibilidade depende do serviço."
        : "Não há horários livres em " + fmt(day) + ".";
    } else if (day || /horario|vaga|dispon|agend|marcar/.test(a)) {
      const available = day
        ? team.filter((p) => slots(data, [service], p.id, day, "", true).length)
        : [];
      text =
        (day
          ? available.length
            ? "Em " +
              fmt(day) +
              ", temos " +
              service.name.toLowerCase() +
              " com " +
              available.map((p) => p.name).join(", ") +
              ". "
            : "Sem vagas em " +
              fmt(day) +
              " para " +
              service.name.toLowerCase() +
              ". "
          : "") +
        (n
          ? "Próximo horário para " +
            service.name.toLowerCase() +
            ": " +
            fmt(n.day) +
            " às " +
            clock(n.at) +
            "."
          : "Sem vagas nos próximos 60 dias.");
    } else if (/quem|profission|especialista/.test(a))
      text =
        service.name +
        " com " +
        (team.map((p) => p.name).join(" e ") || "equipe indisponível") +
        ".";
    else if (!match)
      text =
        "Posso consultar preços, duração e horários. Tente “Quanto custa uma escova?” ou “Tem corte amanhã?”";
    set([...history, { user, text, sid: service.id, account, day: n?.day }]);
    setQ("");
  }
  return open ? (
    <>
      <button
        aria-label="Fechar assistente"
        className="chatshade"
        onClick={() => toggle(false)}
      />
      <aside className="chat" aria-label="Luna">
        <div className="chathead">
          <img src={img("team5")} alt="" />
          <div>
            <b>Luna</b>
            <small>Assistente virtual · Demonstração</small>
          </div>
          <button
            className="icon"
            aria-label="Fechar conversa"
            onClick={() => toggle(false)}
          >
            <X />
          </button>
        </div>
        <div className="chatlog" ref={chat} aria-live="polite">
          <p>
            Oi! Sou a Luna. Posso ajudar você a escolher um serviço ou encontrar
            um horário.
          </p>
          {!history.length &&
            [
              "Quanto custa uma escova?",
              "Tem horário amanhã?",
              "Quem trabalha com loiros?",
              "Como remarcar?",
            ].map((s) => (
              <button className="chip" key={s} onClick={() => ask(s)}>
                {s}
              </button>
            ))}
          {history.map((h, i) => (
            <div key={i}>
              <p className="user">{h.user}</p>
              <p>{h.text}</p>
              <button
                className="under"
                onClick={() => {
                  toggle(false);
                  h.account
                    ? ui({ account: true })
                    : book({ ids: [h.sid!], day: h.day });
                }}
              >
                {h.account ? "Meus horários" : "Agendar agora"}
              </button>
            </div>
          ))}
        </div>
        <WhatsApp className="wa-chat">Falar com o salão no WhatsApp</WhatsApp>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            ask(q);
          }}
        >
          <input
            value={q}
            placeholder="Escreva sua pergunta"
            aria-label="Pergunta para Luna"
            onChange={(e) => setQ(e.target.value)}
          />
          <button aria-label="Enviar">
            <Send size={20} />
          </button>
        </form>
      </aside>
    </>
  ) : (
    <>
      <div
        className="phoneDock"
        role="navigation"
        aria-label="Atalhos do salão"
      >
        <button onClick={() => go(1)}>
          <Scissors />
          Serviços
        </button>
        <button onClick={() => ui({ account: true })}>
          <CalendarCheck2 />
          Meus horários
        </button>
        <WhatsApp className="phoneContact">WhatsApp</WhatsApp>
        <button onClick={() => toggle(true)} aria-label="Conversar com a Luna">
          <img src={img("team5")} alt="" />
          Luna
        </button>
      </div>
      <WhatsApp className="wa-float">{null}</WhatsApp>
      <button
        className="luna"
        title="Conversar com a Luna"
        aria-label="Conversar com a Luna"
        onClick={() => toggle(true)}
      >
        <img src={img("team5")} alt="" />
        <i>
          <Sparkles size={13} />
        </i>
      </button>
    </>
  );
}
export default function Home() {
  return (
    <main className="salon">
      <Hero />
      <Services />
      <Transform />
      <Gallery />
      <Team />
      <Studio />
      <Luna />
    </main>
  );
}
