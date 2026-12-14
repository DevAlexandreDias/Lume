export const salonPhone = "+55 83 99971-6829";
export type Service = {
  id: string;
  name: string;
  cat: number;
  price: number;
  min: number;
  desc: string;
  from: boolean;
  active: boolean;
  cover: string;
  cost: number;
};
export type Pro = {
  id: string;
  name: string;
  special: string;
  photo: string;
  skills: string[];
  start: number;
  end: number;
  pause: number;
  back: number;
  rate: number;
  active: boolean;
};
export type Client = {
  name: string;
  phone: string;
  email: string;
  hair: string;
  length: string;
  notes: string;
  ref: string;
  history: string;
  products: string;
  formula: string;
  likes: string;
};
export type Item = {
  sid: string;
  pid: string;
  name: string;
  min: number;
  price: number;
  cost: number;
};
export type Visit = {
  id: string;
  day: string;
  at: number;
  items: Item[];
  status: number;
  payment: string;
  client: Client;
  mine: boolean;
  block?: boolean;
};
export type Config = {
  name: string;
  theme: number;
  accent: string;
  font: string;
  logo: string;
  title: string;
  sub: string;
  copy: string;
  address: string;
  ig: string;
  phone: string;
  open: number;
  close: number;
  sat: number;
  hero: string;
  studio: string;
  goal: number;
  reward: string;
};
export type Data = {
  services: Service[];
  pros: Pro[];
  visits: Visit[];
  clients: Client[];
  cfg: Config;
  fav: string;
  stock: { name: string; n: number; min: number }[];
  moves: { day: string; name: string; n: number }[];
  ledger: { day: string; name: string; value: number; method: string }[];
};
export const cats = ["Cortes", "Coloração", "Tratamentos", "Finalização"];
export const status = [
  "Aguardando confirmação",
  "Confirmado",
  "Em atendimento",
  "Finalizado",
  "Cancelado",
  "Não compareceu",
];
export const methods = ["Pix", "Crédito", "Débito", "Dinheiro"];
export const blank: Client = {
  name: "",
  phone: "",
  email: "",
  hair: "",
  length: "",
  notes: "",
  ref: "",
  history: "",
  products: "",
  formula: "",
  likes: "",
};
export const demo = {
  ...blank,
  name: "Laura Santana",
  phone: "(83) 90000-0000",
  email: "laura@example.com",
  hair: "Ondulado",
  length: "Longo",
};
export const img = (s: string) => "./img/" + s + ".webp";
export const uid = () => crypto.randomUUID().slice(0, 8).toUpperCase();
export const pad = (n: number) => String(n).padStart(2, "0");
export const clock = (n: number) => pad(Math.floor(n / 60)) + ":" + pad(n % 60);
export const minutes = (s: string) =>
  Number(s.slice(0, 2)) * 60 + Number(s.slice(3, 5));
export const now = () =>
  new Date(
    new Date().toLocaleString("en-US", { timeZone: "America/Fortaleza" }),
  );
export const ymd = (d: Date) =>
  [d.getFullYear(), pad(d.getMonth() + 1), pad(d.getDate())].join("-");
export const today = () => ymd(now());
export const date = (day: string) => new Date(day + "T12:00:00");
export const add = (day: string, n: number) => {
  let d = date(day);
  d.setDate(d.getDate() + n);
  return ymd(d);
};
export const fmt = (day: string, long = false) =>
  date(day).toLocaleDateString(
    "pt-BR",
    long
      ? { weekday: "long", day: "numeric", month: "long", year: "numeric" }
      : { day: "2-digit", month: "short" },
  );
export const money = (n: number) =>
  n.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
    minimumFractionDigits: Number.isInteger(n) ? 0 : 2,
  });
export const dur = (n: number) =>
  n < 60 ? n + " min" : Math.floor(n / 60) + "h" + (n % 60 ? pad(n % 60) : "");
export const sum = (a: { price: number }[]) =>
  a.reduce((r, v) => r + v.price, 0);
export const duration = (a: { min: number }[]) =>
  a.reduce((r, v) => r + v.min, 0);
export const names = (v: Visit) => v.items.map((i) => i.name).join(" + ");
export const sortV = (a: Visit, b: Visit) =>
  a.day.localeCompare(b.day) || a.at - b.at;
export const future = (d: string, t: number) => {
  const n = now();
  return d > ymd(n) || (d === ymd(n) && t > n.getHours() * 60 + n.getMinutes());
};
export const opening = (cfg: Config, day: string) => {
  let w = date(day).getDay();
  return w < 2 ? 0 : w === 6 ? cfg.sat : cfg.close;
};
export const span = (v: Visit, i: number) =>
  v.at + duration(v.items.slice(0, i));
export const busy = (a: number, b: number, c: number, d: number) =>
  a < d && c < b;
export function free(
  data: Data,
  p: Pro,
  day: string,
  at: number,
  len: number,
  skip = "",
) {
  const end = at + len;
  if (
    !p.active ||
    at < Math.max(data.cfg.open, p.start) ||
    end > Math.min(opening(data.cfg, day), p.end) ||
    len <= 0 ||
    (p.back > p.pause && busy(at, end, p.pause, p.back))
  )
    return false;
  return !data.visits.some(
    (v) =>
      v.day === day &&
      v.id !== skip &&
      v.status < 4 &&
      v.items.some(
        (item, i) =>
          item.pid === p.id && busy(at, end, span(v, i), span(v, i + 1)),
      ),
  );
}
export function assign(
  data: Data,
  services: Service[],
  pid: string,
  day: string,
  at: number,
  skip = "",
): Item[] | null {
  if (!services.length || services.some((s) => !s.active)) return null;
  let pool = data.pros.filter((p) => p.active && (!pid || pid === p.id));
  function run(single?: Pro) {
    let t = at,
      items: Item[] = [];
    for (let s of services) {
      const pro = (single ? [single] : pool).find(
        (p) => p.skills.includes(s.id) && free(data, p, day, t, s.min, skip),
      );
      if (!pro) return null;
      items.push({
        sid: s.id,
        pid: pro.id,
        name: s.name,
        min: s.min,
        price: s.price,
        cost: s.cost,
      });
      t += s.min;
    }
    return items;
  }
  for (const p of pool) {
    const match = run(p);
    if (match) return match;
  }
  return run();
}
export function slots(
  data: Data,
  services: Service[],
  pid: string,
  day: string,
  skip = "",
  first = false,
) {
  let list: { at: number; items: Item[] }[] = [];
  const n = now(),
    dateNow = ymd(n),
    cut = n.getHours() * 60 + n.getMinutes();
  if (day < dateNow) return list;
  for (
    let at = data.cfg.open;
    at + duration(services) <= opening(data.cfg, day);
    at += 15
  ) {
    if (day === dateNow && at <= cut) continue;
    const items = assign(data, services, pid, day, at, skip);
    if (items) {
      list.push({ at, items });
      if (first) break;
    }
  }
  return list;
}
export function next(
  data: Data,
  services: Service[],
  pid = "",
  skip = "",
  from = today(),
) {
  for (let i = 0; i < 60; i++) {
    let day = add(from, i),
      s = slots(data, services, pid, day, skip, true)[0];
    if (s) return { day, ...s };
  }
}
export function valid(data: Data, v: Visit) {
  return (
    future(v.day, v.at) &&
    v.items.length > 0 &&
    v.items.every((s, i) => {
      const p = data.pros.find((p) => p.id === s.pid);
      return (
        !!p &&
        (v.block || p.skills.includes(s.sid)) &&
        free(data, p, v.day, span(v, i), s.min, v.id)
      );
    })
  );
}
export function saveVisit(data: Data, v: Visit): Data {
  const id = v.client.phone,
    old = data.clients.find((c) => c.phone === id);
  const profile = old
    ? {
        ...old,
        name: v.client.name,
        email: v.client.email || old.email,
        hair: v.client.hair || old.hair,
        length: v.client.length || old.length,
        ref: v.client.ref || old.ref,
      }
    : v.client;
  return {
    ...data,
    clients: v.block
      ? data.clients
      : [profile, ...data.clients.filter((c) => c.phone !== id)],
    visits: [v, ...data.visits.filter((x) => x.id !== v.id)],
  };
}
export const themes = ["Luxury", "Soft Beauty", "Modern"],
  accents = ["#e7c59f", "#eeb7ae", "#f4f0e8"];
export function seed(): Data {
  const cfg: Config = {
    name: "LUMÉ",
    theme: 0,
    accent: accents[0],
    font: "Cormorant Garamond",
    logo: "",
    title: "Sua beleza,",
    sub: "em cada detalhe.",
    copy: "Um espaço dedicado ao cuidado, à transformação e à expressão da sua personalidade.",
    address: "Av. das Camélias, 128 · João Pessoa, PB",
    ig: "@lume.exemplo",
    phone: salonPhone,
    open: 480,
    close: 1140,
    sat: 1080,
    hero: img("hero"),
    studio: img("team4"),
    goal: 5,
    reward: "Uma hidratação de cortesia",
  };
  const rows: [string, number, number, string, boolean?][] = [
    [
      "Corte feminino",
      80,
      45,
      "Um corte desenhado para o seu rosto, a textura dos fios e a sua rotina.",
    ],
    [
      "Corte com escova",
      120,
      60,
      "Forma, movimento e uma escova modelada para destacar o novo corte.",
    ],
    [
      "Corte de pontas",
      50,
      30,
      "Renovação das pontas com cuidado para preservar o comprimento.",
    ],
    [
      "Coloração completa",
      180,
      120,
      "Cor da raiz às pontas com escolha personalizada do tom.",
    ],
    [
      "Retoque de raiz",
      100,
      90,
      "Uniformização da cor nas raízes, respeitando o tom do comprimento.",
    ],
    [
      "Morena iluminada",
      350,
      180,
      "Reflexos em tons de mel e caramelo para iluminar a base castanha.",
      true,
    ],
    [
      "Mechas",
      400,
      240,
      "Pontos de luz distribuídos de acordo com o movimento dos fios.",
      true,
    ],
    [
      "Loiro global",
      550,
      300,
      "Clareamento completo e tonalização personalizada após avaliação.",
      true,
    ],
    [
      "Hidratação",
      80,
      45,
      "Um banho de hidratação para devolver toque macio e brilho aos fios.",
    ],
    [
      "Nutrição",
      100,
      60,
      "Reposição de óleos para dar maleabilidade e controlar o frizz.",
    ],
    [
      "Reconstrução",
      130,
      60,
      "Cuidado intensivo para fios fragilizados por processos químicos.",
    ],
    [
      "Cronograma capilar",
      280,
      60,
      "Pacote de 3 sessões de 1h. Reserve a primeira agora e combine as demais no salão.",
    ],
    [
      "Escova",
      60,
      45,
      "Acabamento polido ou com movimento, de acordo com sua preferência.",
    ],
    ["Babyliss", 80, 60, "Ondas suaves ou marcadas, com textura e movimento."],
    [
      "Penteado para eventos",
      150,
      90,
      "Coques, tranças e semipresos desenhados para a ocasião.",
    ],
    [
      "Penteado de noiva",
      350,
      120,
      "Um penteado exclusivo, pensado para harmonizar com o vestido e os acessórios.",
      true,
    ],
  ];
  const services = rows.map(([name, price, min, desc, from], i) => {
    const cat = i < 3 ? 0 : i < 8 ? 1 : i < 12 ? 2 : 3;
    return {
      id: String(i),
      name,
      price,
      min,
      desc,
      from: !!from,
      cat,
      active: true,
      cost: Math.round(price * (cat === 1 ? 0.32 : 0.15)),
      cover: img(
        [
          "cat0",
          "gallery4",
          "cat0",
          "cat1",
          "style0",
          "gallery3",
          "cat1",
          "style4",
          "cat2",
          "gallery5",
          "cat2",
          "style2",
          "style0",
          "style1",
          "cat3",
          "cat3",
        ][i],
      ),
    };
  });
  const pros: Pro[] = [
    "Mariana Costa",
    "Ana Beatriz",
    "Camila Rodrigues",
    "Isabela Martins",
  ].map((name, i) => ({
    id: String(i),
    name,
    special: [
      "Loiros e mechas",
      "Cortes e finalizações",
      "Tratamentos capilares",
      "Coloração e penteados",
    ][i],
    photo: img("team" + i),
    skills: [
      [3, 4, 5, 6, 7, 8, 12],
      [0, 1, 2, 12, 13, 14, 15],
      [0, 2, 8, 9, 10, 11, 12],
      [3, 4, 5, 8, 12, 13, 14, 15],
    ][i].map(String),
    start: 480,
    end: 1140,
    pause: i % 2 ? 780 : 720,
    back: i % 2 ? 840 : 780,
    rate: 35,
    active: true,
  }));
  const clients = [
    demo,
    ...[
      "Luiza Brito",
      "Sofia Paz",
      "Amanda Lima",
      "Carla Melo",
      "Lara Rocha",
      "Rita Lins",
      "Bianca Luz",
      "Júlia Souza",
      "Bruna Reis",
      "Débora Campos",
      "Maria Dias",
      "Lorena Alves",
    ].map((name, i) => ({
      ...blank,
      name,
      phone: "(83) 90000-00" + pad(i + 1),
      hair: ["Ondulado", "Liso", "Cacheado"][i % 3],
    })),
  ];
  const data: Data = {
    cfg,
    services,
    pros,
    clients,
    fav: "",
    visits: [],
    stock: [
      "Shampoo suave",
      "Condicionador",
      "Máscara de nutrição",
      "Coloração 7.0",
      "Spray finalizador",
    ].map((name, i) => ({ name, n: [12, 8, 4, 2, 9][i], min: 3 })),
    moves: [],
    ledger: [{ day: today(), name: "Materiais", value: -85, method: "Pix" }],
  };
  for (let i = -28; i <= 9; i++) {
    const day = add(today(), i);
    for (let j = 0; j < 5; j++) {
      const p = pros[(j + i + 28) % 4],
        s = services[+p.skills[(i + 28 + j) % p.skills.length]],
        at = [480, 570, 675, 840, 960][j];
      let items = assign(data, [s], p.id, day, at);
      if (!items) continue;
      const mine = i < 0 && j === 0 && i % 5 === 0;
      data.visits.push({
        id: uid(),
        day,
        at,
        items,
        status: future(day, at) ? (j === 4 ? 0 : 1) : 3,
        client: clients[mine ? 0 : 1 + ((j * 3 + i + 28) % 12)],
        payment: methods[j % 4],
        mine,
      });
    }
  }
  return data;
}
