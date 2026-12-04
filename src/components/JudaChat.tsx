// Widget de chat "Judá" — assistente AUTOMÁTICO da Nova Realeza.
// Só front-end: sem backend, sem fetch, sem API de IA e sem coletar dados.
// Responde dúvidas sobre o Pack 120 Beats com respostas prontas; o que
// estiver fora do roteiro cai no WhatsApp, com uma pessoa de verdade.
// Não é o Judá ao vivo do Muse (assistente pessoal, 1 a 1) — o painel
// deixa isso claro no rodapé: "Assistente automático da Nova Realeza".
import { useEffect, useRef, useState } from "react";
import { X, Send, MessageCircle } from "lucide-react";

const WHATSAPP_URL = "https://wa.me/5511989366001";
const WHATSAPP_LABEL = "(11) 98936-6001";
const AVATAR_SRC = "/img/juda-avatar.webp";

// Avatar do leão com fundo #181819. Se a imagem falhar uma vez (ex.:
// página aberta antes do arquivo subir, ou 404 em cache), tenta de novo
// com um endereço diferente para furar o cache e só então cai para o
// monograma "J" dourado, em vez de imagem quebrada.
function AvatarImg({ size, className }: { size: number; className?: string }) {
  const [src, setSrc] = useState(AVATAR_SRC);
  const [failed, setFailed] = useState(false);
  if (failed) {
    return (
      <span className={`juda-avatar-fallback${className ? ` ${className}` : ""}`} aria-hidden="true">
        J
      </span>
    );
  }
  return (
    <img
      src={src}
      alt=""
      width={size}
      height={size}
      className={className}
      onError={() => {
        if (src === AVATAR_SRC) setSrc(`${AVATAR_SRC}?v=2`);
        else setFailed(true);
      }}
    />
  );
}

type Msg = {
  from: "juda" | "user";
  text: string;
  buy?: boolean;
  whatsapp?: boolean;
};

const OPENING: Msg = {
  from: "juda",
  text: "Fala, Produtor! 🦁 Eu sou o Judá, assistente da Nova Realeza. Posso tirar suas dúvidas sobre o Pack 120 Beats — preço, o que vem dentro, como você recebe, garantia... Pergunta aí ou toca num atalho aqui embaixo.",
};

const CHIPS = [
  "O que vem no pack?",
  "Quanto custa?",
  "Como recebo?",
  "Posso usar no Spotify?",
  "Tem garantia?",
  "Quero comprar",
];

const REPLIES = {
  buy: "Fechou! 🦁 É só tocar no botão aqui embaixo: R$ 47,90, pagamento único, e você recebe o acesso na hora após a confirmação do pagamento.",
  price:
    "O Pack 120 Beats custa R$ 47,90, pagamento único (de R$ 127). Pix com aprovação imediata ou cartão em até 6x sem juros. Sem mensalidade, o acesso é vitalício.",
  pack: "Vêm 120 beats de trap profissionais, prontos para uso — trap, drill e variações, type Leviano, Fab Godamn, Alee, Tchelo e mais. Todos mixados e masterizados, em alta qualidade.",
  delivery:
    "Entrega imediata! Logo após a confirmação do pagamento, você recebe o acesso completo direto no seu WhatsApp e no seu Gmail — o link do Drive enviado na hora. Sem espera.",
  guarantee:
    "Tem sim: garantia incondicional de 7 dias. Se em até 7 dias você não ficar satisfeito com a qualidade dos beats, a Nova Realeza devolve todo o seu dinheiro — sem perguntas, sem burocracia.",
  license:
    "Todos os 120 beats são 100% royalty free — você fica com tudo e pode monetizar onde quiser. A licença é assinada via Gov.br.",
  payment:
    "Você paga com Pix, com aprovação imediata, ou no cartão em até 6x sem juros. É pagamento único de R$ 47,90, sem mensalidade.",
  usage:
    "Pode! Os beats são 100% royalty free e liberados para Spotify, YouTube, TikTok — você pode lançar e monetizar onde quiser.",
  styles:
    "O pack é de trap, com drill e variações — type Leviano, Fab Godamn, Alee, Tchelo e mais. São 120 beats profissionais, mixados e masterizados.",
  human:
    "Claro! Para falar com uma pessoa da Nova Realeza, chama no WhatsApp — é o mesmo número que recebe o pack depois da compra.",
  greeting:
    "Fala! 🦁 Tudo certo? Posso te ajudar com o Pack 120 Beats: preço, o que vem dentro, como recebe, garantia... É só perguntar ou tocar num atalho.",
  about:
    "A Nova Realeza é uma produtora de São Paulo: 7 anos produzindo, mais de 120 artistas atendidos e zero I.A. — beats feitos por produtor de verdade. O Instagram é @novarealezaprods.",
  promo:
    "O preço atual é R$ 47,90, pagamento único (de R$ 127). É a oferta do Pack 120 Beats, com garantia de 7 dias.",
} as const;

function norm(s: string) {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "");
}

function answerFor(raw: string): Msg {
  const q = norm(raw);

  if (/\b(comprar|quero comprar|quero meus|checkout|adquirir)\b/.test(q))
    return { from: "juda", text: REPLIES.buy, buy: true };
  if (/\b(preco|preço|quanto custa|valor|custa|47|127|barato|caro)\b/.test(q))
    return { from: "juda", text: REPLIES.price };
  if (/\b(o que vem|conteudo|conteúdo|inclui|incluso|dentro|beats|quantos beats|120)\b/.test(q))
    return { from: "juda", text: REPLIES.pack };
  if (/\b(receb|entrega|download|drive|gmail|email|e-mail|acesso|quando chega|baixar)\b/.test(q))
    return { from: "juda", text: REPLIES.delivery };
  if (/\b(garantia|reembolso|devolver|devolucao|devolução|7 dias|risco)\b/.test(q))
    return { from: "juda", text: REPLIES.guarantee };
  if (/\b(licen|royalty|direito|contrato|gov)\b/.test(q))
    return { from: "juda", text: REPLIES.license };
  if (/\b(pagamento|pix|cartao|cartão|parcela|parcel|boleto|forma de pagamento)\b/.test(q))
    return { from: "juda", text: REPLIES.payment };
  if (/\b(spotify|youtube|tiktok|usar|onde posso|monetizar|lançar|lancar|plataforma)\b/.test(q))
    return { from: "juda", text: REPLIES.usage };
  if (/\b(trap|drill|estilo|genero|gênero|type|leviano|fab godamn|alee|tchelo|estilos)\b/.test(q))
    return { from: "juda", text: REPLIES.styles };
  if (/\b(humano|atendente|pessoa|whatsapp|whats|falar com|suporte|ajuda humana|duvida|dúvida)\b/.test(q))
    return { from: "juda", text: REPLIES.human, whatsapp: true };
  if (/\b(black friday|promocao|promoção|desconto|oferta)\b/.test(q))
    return { from: "juda", text: REPLIES.promo };
  if (/\b(nova realeza|quem (e|é)|sobre|produtora|artistas|anos)\b/.test(q))
    return { from: "juda", text: REPLIES.about };
  if (/^(oi|ola|olá|eae|eai|e ai|bom dia|boa tarde|boa noite|hey|hello)\b/.test(q.trim()))
    return { from: "juda", text: REPLIES.greeting };

  return {
    from: "juda",
    text: "Essa eu não sei responder por aqui — sou um assistente automático e só respondo sobre o Pack 120 Beats. Chama a Nova Realeza no WhatsApp que uma pessoa te responde.",
    whatsapp: true,
  };
}

export default function JudaChat({
  checkoutUrl,
  onBuyClick,
  aboveBar,
}: {
  checkoutUrl: string;
  onBuyClick: () => void;
  aboveBar: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([OPENING]);
  const [input, setInput] = useState("");
  const bodyRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    bodyRef.current?.scrollTo({ top: bodyRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open ]);

  useEffect(
    () => () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    },
    []
  );

  const send = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    setMessages((prev) => [...prev, { from: "user", text: trimmed }]);
    setInput("");
    const reply = answerFor(trimmed);
    timerRef.current = window.setTimeout(() => {
      setMessages((prev) => [...prev, reply]);
    }, 450);
  };

  return (
    <>
      {open && (
        <div
          className={`juda-panel${aboveBar ? " juda-panel--above-bar" : ""}`}
          role="dialog"
          aria-label="Chat com o Judá, assistente da Nova Realeza"
        >
          <div className="juda-panel-header">
            <span className="juda-panel-avatar">
              <AvatarImg size={40} />
              <span className="juda-online" aria-hidden="true" />
            </span>
            <span className="juda-panel-title">
              <strong>Judá</strong>
              <span>Assistente da Nova Realeza · online</span>
            </span>
            <button
              type="button"
              className="juda-close"
              aria-label="Fechar chat"
              onClick={() => setOpen(false)}
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="juda-panel-body" ref={bodyRef}>
            {messages.map((m, i) => (
              <div key={i} className={`juda-msg juda-msg--${m.from}`}>
                {m.from === "juda" && (
                  <AvatarImg size={28} className="juda-msg-avatar" />
                )}
                <div className="juda-bubble">
                  <p>{m.text}</p>
                  {m.buy && (
                    <a
                      href={checkoutUrl}
                      onClick={onBuyClick}
                      className="juda-buy-btn no-underline"
                    >
                      QUERO MEUS 120 BEATS · R$ 47,90
                    </a>
                  )}
                  {m.whatsapp && (
                    <a
                      href={WHATSAPP_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="juda-wa-btn no-underline"
                    >
                      <MessageCircle className="h-4 w-4" />
                      Falar no WhatsApp {WHATSAPP_LABEL}
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="juda-chips" aria-label="Perguntas rápidas">
            {CHIPS.map((chip) => (
              <button key={chip} type="button" className="juda-chip" onClick={() => send(chip)}>
                {chip}
              </button>
            ))}
          </div>

          <form
            className="juda-input-row"
            onSubmit={(e) => {
              e.preventDefault();
              send(input);
            }}
          >
            <input
              ref={inputRef}
              className="juda-input"
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Pergunte sobre o pack..."
              aria-label="Sua pergunta sobre o Pack 120 Beats"
              autoComplete="off"
            />
            <button type="submit" className="juda-send" aria-label="Enviar pergunta">
              <Send className="h-5 w-5" />
            </button>
          </form>

          <a
            href={WHATSAPP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="juda-human-link no-underline"
          >
            Falar com um humano no WhatsApp
          </a>
          <p className="juda-disclaimer">
            Assistente automático da Nova Realeza — para falar com uma pessoa, chama no WhatsApp.
          </p>
        </div>
      )}

      <button
        type="button"
        aria-label={open ? "Fechar chat com o Judá" : "Conversar com o Judá, assistente da Nova Realeza"}
        aria-expanded={open}
        onClick={() => {
          setOpen((v) => !v);
          if (!open) window.setTimeout(() => inputRef.current?.focus(), 100);
        }}
        className={`juda-fab${aboveBar ? " acima-da-barra" : ""}`}
      >
        {open ? (
          <X className="h-7 w-7" />
        ) : (
          <AvatarImg size={56} />
        )}
      </button>
    </>
  );
}
