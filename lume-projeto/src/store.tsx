import { whatsappLink } from "./whatsapp";
import { create } from "zustand";
import { useRef, useEffect, type ReactNode } from "react";
import { X, ImagePlus, Check } from "lucide-react";
import { salonPhone, seed, type Data, type Visit } from "./model";
export type Start = {
  ids?: string[];
  pid?: string;
  notes?: string;
  visit?: Visit;
  repeat?: boolean;
  admin?: boolean;
  day?: string;
};
type State = { d: Data; book?: Start; account: boolean; msg: string };
const key = "kodex-lume-1";
function read() {
  try {
    return JSON.parse(localStorage.getItem(key) || "null") as Data | null;
  } catch {
    return null;
  }
}
const stored = read();
const start = stored || seed();
const migratePhone = start.cfg.phone === "(83) 90000-0000";
if (migratePhone) start.cfg.phone = salonPhone;
export const useApp = create<State>(() => ({
  d: start,
  account: false,
  msg: "",
}));
export const useData = () => useApp((x) => x.d);
export const ui = useApp.setState;
let timeout: number;
export function toast(msg: string) {
  ui({ msg });
  clearTimeout(timeout);
  timeout = window.setTimeout(() => ui({ msg: "" }), 3800);
}
export function save(patch: Partial<Data>, msg = "") {
  const d = { ...useApp.getState().d, ...patch };
  try {
    localStorage.setItem(key, JSON.stringify(d));
  } catch {
    toast("Armazenamento cheio ou indisponível. Remova fotos para salvar.");
    return false;
  }
  ui({ d });
  if (msg) toast(msg);
  return true;
}
if (!stored || migratePhone) save(start);
window.addEventListener("storage", (e) => {
  if (e.key === key && e.newValue) ui({ d: JSON.parse(e.newValue) });
});
export const book = (opt: Start = {}) => ui({ book: opt, account: false });
export function WhatsApp({
  visit,
  className,
  children,
}: {
  visit?: Visit;
  className?: string;
  children: ReactNode;
}) {
  const phone = useApp((state) => state.d.cfg.phone);
  const href = whatsappLink(phone, visit);
  if (!href) return null;
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
      title="Abrir conversa no WhatsApp"
      aria-label={
        className === "wa-float" ? "Falar com o salão no WhatsApp" : undefined
      }
    >
      <svg
        aria-hidden="true"
        width="21"
        height="21"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M3.6 17a9.8 9.8 0 1 1 3.6 3.5L2 22l1.6-5Z" />
        <path
          fill="currentColor"
          stroke="none"
          d="M7.7 6.8c-.5.4-1.1 1.4-1.1 2.4 0 1.8 1.8 4.3 3.7 5.9 1.9 1.5 4.3 2.6 5.8 2.1 1.3-.4 1.9-1.3 1.8-2.3 0-.3-.3-.4-.6-.6l-2.3-1.1c-.4-.2-.6-.1-.8.2l-1 1.1c-.2.2-.4.2-.8 0a9.2 9.2 0 0 1-3-2.9c-.2-.4 0-.5.1-.7l.8-1c.2-.3.1-.5 0-.8l-1-2.2c-.2-.5-1.2-.5-1.6-.1Z"
        />
      </svg>
      {children}
    </a>
  );
}
export function Logo() {
  const { cfg } = useData();
  return cfg.logo ? (
    <img src={cfg.logo} className="logoImg" alt={cfg.name} />
  ) : (
    <span
      className="logo"
      style={cfg.name.length > 7 ? { fontSize: 22 } : undefined}
    >
      {cfg.name}
      <small>HAIR STUDIO</small>
    </span>
  );
}
export function Modal({
  close,
  children,
  label,
  cls = "",
}: {
  close: () => void;
  children: ReactNode;
  label: string;
  cls?: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    let el = ref.current!;
    el.showModal();
    return () => el.close();
  }, []);
  const msg = useApp((x) => x.msg);
  return (
    <dialog
      className={"modal " + cls}
      ref={ref}
      aria-label={label}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div className="inside">
        <button
          type="button"
          className="cross icon"
          onClick={close}
          aria-label="Fechar"
        >
          <X />
        </button>
        {children}
        {msg && (
          <div role="status" className="toast">
            {msg}
          </div>
        )}
      </div>
    </dialog>
  );
}
export function Tabs({
  list,
  current,
  on,
}: {
  list: string[];
  current: number;
  on: (i: number) => void;
}) {
  return (
    <div className="tabs">
      {list.map((s, i) => (
        <button
          key={s}
          type="button"
          aria-pressed={current === i}
          onClick={() => on(i)}
        >
          {s}
        </button>
      ))}
    </div>
  );
}
export function Photo({
  value,
  on,
  label,
}: {
  value: string;
  on: (s: string) => void;
  label: string;
}) {
  return (
    <label className="photo">
      <input
        type="file"
        accept="image/jpeg,image/webp,image/png"
        className="sr-only"
        onChange={async (e) => {
          const f = e.target.files?.[0];
          if (!f) return;
          try {
            const pic = await createImageBitmap(f),
              c = document.createElement("canvas"),
              k = Math.min(1, 1350 / Math.max(pic.width, pic.height));
            c.width = pic.width * k;
            c.height = pic.height * k;
            c.getContext("2d")!.drawImage(pic, 0, 0, c.width, c.height);
            pic.close();
            on(c.toDataURL("image/webp", 0.78));
          } catch {
            toast("Escolha uma foto JPG, PNG ou WebP válida.");
          }
        }}
      />
      {value ? <img src={value} alt="" /> : <ImagePlus size={20} />} {label}
      {value && <Check size={16} />}
    </label>
  );
}
export function download(name: string, content: string, mime: string) {
  const link = document.createElement("a");
  link.download = name;
  link.href = URL.createObjectURL(new Blob([content], { type: mime }));
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 2000);
}
