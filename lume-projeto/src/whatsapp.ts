import { clock, fmt, names, type Visit } from "./model.ts";

export function whatsappLink(phone: string, visit?: Visit) {
  const digits = phone.replace(/\D/g, "");
  const target = digits.length <= 11 ? "55" + digits : digits;
  if (!/^55[1-9]\d\d{8,9}$/.test(target)) return "";
  // A demo slot only indicates a preference. The salon confirms availability.
  const message = visit
    ? `Olá! Vi a demonstração do salão e gostaria de saber se há disponibilidade para ${names(visit)} em ${fmt(visit.day, true)} às ${clock(visit.at)}.`
    : "Olá! Vi o site do salão e gostaria de saber mais sobre os serviços e horários disponíveis.";
  return "https://wa.me/" + target + "?text=" + encodeURIComponent(message);
}
