// Presente de Natal — pop-up do Papai Noel do Trap (temporário, tirar
// quando o Natal passar, junto com a neve e o gorro do leão).
//
// Abre uma única vez por sessão, no clique em TODAS as prévias distintas
// da grade (ver Index.tsx: conta cliques em URLs distintas e abre na
// última). O texto diz que ele OUVIU todas as prévias AQUI NO SITE — não
// no anúncio
// (ordem do Cleber 20:50). A figurinha é grande de propósito (h-52).
//
// Checkout real da promoção: link enviado pelo Cleber em 2026-12-10
// 20:44 — checkout original 10258 com preço personalizado de R$ 29,90
// (?price=a5fa7c54-d05f-4401-af5c-541fb1f8069f), conferido no Chrome:
// cobra R$ 29,90, Pix e cartão, e mantém o bump de stems de R$ 14,90
// como opcional. O produto aparece com o nome original
// ("120 Beats de Trap"), não "Presente de Natal - Pack 120".
// (Existe também o checkout separado 10760 / KS10745 criado pelo Chrome
// às 20:39; não usado — o link do Cleber é o oficial do presente.)
// Preço do presente confirmado pelo Cleber em 2026-12-10 20:34: R$ 29,90.
import { useEffect } from "react";
import papaiNoelDoTrap from "@/assets/papai-noel-do-trap.jpg";

// Checkout da promoção de Natal de R$ 29,90 (link do Cleber).
const CHECKOUT_URL_NATAL =
  "https://app.kawaipay.com/checkout/10258?price=a5fa7c54-d05f-4401-af5c-541fb1f8069f";

// Preço confirmado pelo Cleber em 2026-12-10 20:34.
const PRECO_PRESENTE_NATAL = "R$ 29,90";

export function ChristmasGiftPopup({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  // Fecha com Esc.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Você ganhou um presente de Natal"
      onClick={onClose}
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 animate-in fade-in duration-200"
      style={{ background: "rgba(0,0,0,0.88)" }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-[420px] max-h-[92vh] overflow-y-auto rounded-2xl p-6 pt-5 text-center"
        style={{
          background: "#111111",
          border: "1px solid #FFC400",
          boxShadow: "0 0 0 1px rgba(255,196,0,0.35), 0 0 60px rgba(255,196,0,0.25), 0 8px 40px rgba(0,0,0,0.6)",
        }}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar"
          className="absolute top-3 right-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 transition"
        >
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg>
        </button>

        <img
          src={papaiNoelDoTrap}
          alt="Papai Noel do Trap"
          width="554"
          height="554"
          className="mx-auto h-52 w-52 rounded-full object-cover"
          style={{ border: "3px solid #FFC400" }}
        />

        <h2
          className="mt-4 text-2xl font-black uppercase tracking-tight text-white"
          style={{ lineHeight: 1.2 }}
        >
          Você ganhou um <span style={{ color: "#FFC400" }}>presente!</span>
        </h2>

        <p className="mt-3 text-sm leading-relaxed" style={{ color: "#D4D4D4" }}>
          O Papai Noel do Trap passou por aqui: você ouviu todas as
          prévias aqui no site e ganhou um presente de Natal — o Pack 120
          Beats de Trap com um preço especial, só pra quem chegou até aqui.
        </p>

        <p className="mt-4">
          <span
            className="text-base"
            style={{ color: "#A3A3A3", textDecoration: "line-through" }}
          >
            R$ 47,90
          </span>{" "}
          <span className="ml-2 text-3xl font-black" style={{ color: "#FFC400" }}>
            {PRECO_PRESENTE_NATAL}
          </span>
        </p>

        <a
          href={CHECKOUT_URL_NATAL}
          className="mt-5 inline-flex w-full items-center justify-center rounded-lg px-6 py-3.5 text-base font-black uppercase tracking-wide text-black no-underline transition hover:brightness-110"
          style={{ background: "#FFC400", boxShadow: "0 0 24px rgba(255,196,0,0.35)" }}
        >
          Resgatar meu presente
        </a>

        <button
          type="button"
          onClick={onClose}
          className="mt-3 bg-transparent border-0 text-sm text-white/60 hover:text-white transition cursor-pointer"
        >
          Agora não, obrigado
        </button>
      </div>
    </div>
  );
}
