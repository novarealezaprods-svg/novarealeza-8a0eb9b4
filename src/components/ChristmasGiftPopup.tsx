// Popup de promoção (temporário): mesma mecânica do presente de Natal,
// pele refeita premium em 26/12/2026 a pedido do Cleber. Título é a
// frase dele: "Esse preço só hoje e agora!" — urgência é hoje, não
// "até a virada", e sem "Virada de Ano" em lugar nenhum.
//
// Abre uma única vez por sessão, no clique da 3ª prévia distinta da
// grade (ver Index.tsx; teste do Cleber em 26/12/2026, antes era em
// todas as 6). O texto diz que ele OUVIU as prévias AQUI NO SITE.
//
// Box gloriosa: halo dourado de palco ATRÁS, mas o miolo fica preto
// opaco (gradiente preto sobre o halo, atrás da box) e a arte vai com
// grayscale + contraste — o asset tem transparência frágil e o glow não
// pode vazar pra dentro deixando os rostos sépia. Arte original intacta.
//
// Checkout real da promoção: link enviado pelo Cleber em 2026-12-10
// 20:44 — checkout original 10258 com preço personalizado de R$ 29,90
// (?price=a5fa7c54-d05f-4401-af5c-541fb1f8069f), conferido no Chrome:
// cobra R$ 29,90, Pix e cartão, e mantém o bump de stems de R$ 14,90
// como opcional. Preço confirmado pelo Cleber em 2026-12-10 20:34.
import { useEffect } from "react";

// Checkout da promoção de R$ 29,90 (link do Cleber, o mesmo do Natal).
const CHECKOUT_URL_NATAL =
  "https://app.kawaipay.com/checkout/10258?price=a5fa7c54-d05f-4401-af5c-541fb1f8069f";

// Preço confirmado pelo Cleber em 2026-12-10 20:34.
const PRECO_PRESENTE_NATAL = "R$ 29,90";

// Dourado metálico do título e do preço (texto com gradiente).
const OURO_TEXTO: React.CSSProperties = {
  backgroundImage:
    "linear-gradient(180deg, #FFE98A 0%, #FFC400 52%, #E89B00 100%)",
  WebkitBackgroundClip: "text",
  backgroundClip: "text",
  color: "transparent",
};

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
      aria-label="Promoção: Pack 120 por R$ 29,90, esse preço só hoje e agora"
      onClick={onClose}
      className="fixed inset-0 z-[100] flex items-center justify-center p-3 animate-in fade-in duration-200"
      style={{
        background:
          "radial-gradient(ellipse 90% 70% at 50% 42%, rgba(60,44,0,0.55) 0%, rgba(0,0,0,0.92) 68%)",
        backdropFilter: "blur(3px)",
        WebkitBackdropFilter: "blur(3px)",
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-[400px] max-h-[94dvh] overflow-y-auto rounded-[22px] px-6 pb-6 pt-6 text-center"
        style={{
          background:
            "radial-gradient(ellipse 120% 55% at 50% -8%, rgba(255,196,0,0.14) 0%, rgba(255,196,0,0) 55%), linear-gradient(180deg, #171410 0%, #0D0C0A 58%, #090909 100%)",
          border: "1px solid rgba(255,196,0,0.65)",
          boxShadow:
            "inset 0 1px 0 rgba(255,233,138,0.35), inset 0 0 0 1px rgba(255,255,255,0.03), 0 0 0 1px rgba(255,196,0,0.12), 0 0 70px rgba(255,196,0,0.22), 0 24px 60px rgba(0,0,0,0.75)",
        }}
      >
        {/* Fio de luz dourado no topo do cartão. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-10 top-0 h-px"
          style={{
            background:
              "linear-gradient(90deg, transparent, rgba(255,217,77,0.9), transparent)",
          }}
        />

        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar"
          className="absolute top-3 right-3 z-10 flex h-8 w-8 items-center justify-center rounded-full text-white/80 transition hover:text-white"
          style={{
            background: "rgba(0,0,0,0.45)",
            border: "1px solid rgba(255,196,0,0.35)",
          }}
        >
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg>
        </button>

        {/* Eyebrow fino com filetes, assinatura da casa. */}
        <div className="flex items-center justify-center gap-3">
          <span
            aria-hidden="true"
            className="h-px w-8"
            style={{
              background:
                "linear-gradient(90deg, transparent, rgba(255,196,0,0.7))",
            }}
          />
          <span
            className="text-[10px] font-black uppercase"
            style={{ letterSpacing: "0.32em", color: "rgba(255,217,77,0.85)" }}
          >
            Nova Realeza
          </span>
          <span
            aria-hidden="true"
            className="h-px w-8"
            style={{
              background:
                "linear-gradient(90deg, rgba(255,196,0,0.7), transparent)",
            }}
          />
        </div>

        {/* Palco da box: halo dourado ao redor, miolo preto opaco,
            sombra de contato embaixo. */}
        <div className="relative mx-auto mt-2 flex items-end justify-center">
          {/* Halo de luz de palco. */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full"
            style={{
              background:
                "radial-gradient(circle, rgba(255,196,0,0.42) 0%, rgba(255,170,0,0.20) 42%, rgba(255,170,0,0) 70%)",
              filter: "blur(6px)",
            }}
          />
          {/* Miolo preto opaco: segura o glow fora da arte. */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 h-56 w-48 -translate-x-1/2 -translate-y-1/2 rounded-full"
            style={{
              background:
                "radial-gradient(ellipse 62% 58% at 50% 48%, rgba(0,0,0,0.96) 0%, rgba(0,0,0,0.78) 58%, rgba(0,0,0,0) 78%)",
            }}
          />
          {/* Sombra de contato: peso de produto físico. */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-1 left-1/2 h-5 w-44 -translate-x-1/2 rounded-full"
            style={{
              background:
                "radial-gradient(ellipse at center, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0) 70%)",
              filter: "blur(3px)",
            }}
          />
          <img
            src="/img/pack-120-beats-box-v2.webp?v=20261217"
            alt="Pack 120 Beats de Trap"
            width="1204"
            height="1440"
            className="relative h-52 w-auto object-contain min-[380px]:h-56"
            style={{
              filter:
                "grayscale(1) contrast(1.07) brightness(1.02) drop-shadow(0 14px 22px rgba(0,0,0,0.65))",
            }}
          />
        </div>

        <h2
          className="mt-4 text-[27px] font-black uppercase min-[380px]:text-[31px]"
          style={{ lineHeight: 1.08, letterSpacing: "-0.01em", color: "#FFFFFF" }}
        >
          Esse preço
          <br />
          <span style={OURO_TEXTO}>só hoje e agora!</span>
        </h2>

        <div
          aria-hidden="true"
          className="mx-auto mt-4 h-px w-24"
          style={{
            background:
              "linear-gradient(90deg, transparent, rgba(255,196,0,0.75), transparent)",
          }}
        />

        <p
          className="mx-auto mt-4 max-w-[300px] text-sm"
          style={{ color: "#CFCFCF", lineHeight: 1.55 }}
        >
          Você ouviu as prévias. Pra começar 2027 lançando, os{" "}
          <strong style={{ color: "#FFFFFF" }}>120 beats</strong> saem por
          esse preço.
        </p>

        <p className="mt-5 flex items-baseline justify-center gap-3">
          <span
            className="text-base"
            style={{ color: "#8A8A8A", textDecoration: "line-through" }}
          >
            R$ 47,90
          </span>
          <span
            className="text-[40px] font-black"
            style={{ ...OURO_TEXTO, lineHeight: 1, letterSpacing: "-0.02em" }}
          >
            {PRECO_PRESENTE_NATAL}
          </span>
        </p>

        <a
          href={CHECKOUT_URL_NATAL}
          className="mt-5 inline-flex w-full items-center justify-center rounded-xl px-6 py-4 text-base font-black uppercase no-underline transition hover:brightness-110"
          style={{
            letterSpacing: "0.06em",
            color: "#1A1200",
            background:
              "linear-gradient(180deg, #FFE27A 0%, #FFC400 48%, #F5A800 100%)",
            boxShadow:
              "inset 0 1px 0 rgba(255,255,255,0.55), inset 0 -2px 0 rgba(122,72,0,0.35), 0 10px 30px rgba(255,196,0,0.35), 0 2px 10px rgba(0,0,0,0.5)",
          }}
        >
          Quero por R$ 29,90
        </a>

        <p
          className="mt-3 text-[11px] uppercase"
          style={{ letterSpacing: "0.18em", color: "rgba(255,255,255,0.45)" }}
        >
          Acesso imediato · Pix e cartão
        </p>

        <button
          type="button"
          onClick={onClose}
          className="mt-2 bg-transparent border-0 text-sm whitespace-nowrap text-white/55 underline-offset-4 transition hover:text-white hover:underline cursor-pointer"
        >
          Não, prefiro pagar R$47,90
        </button>
      </div>
    </div>
  );
}
