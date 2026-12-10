import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Play, Pause, Loader2 } from "lucide-react";
import { normalizeDirectUrl } from "@/lib/normalize-url";

export type BeatItem = {
  name: string;
  url: string;
  key?: string;
  bpm?: number | string;
  image_url?: string | null;
  // Caminho de um MP4 local (ex.: /visualizers/type-trap.mp4) — nunca um link
  // do YouTube. Baixe e converta o vídeo antes (ver public/visualizers/),
  // não existe player de terceiros embutido no site. Toca em loop e mudo
  // como fundo do card enquanto o beat está tocando; fora disso mostra
  // image_url.
  visualizer_video?: string | null;
  // Segundo em que o audio deve comecar quando o play e' apertado (excecao --
  // por padrao sempre 0). O visualizer roda em loop ambiente por conta
  // propria e nunca deve influenciar esse ponto de partida.
  startAt?: number;
};

// Teto de visualizers tocando ao mesmo tempo. Cada video em loop custa
// decodificacao continua: no mobile, quatro rodando juntos picotam o scroll
// e queimam bateria. Quem nao pega slot fica na capa estatica e entra
// quando alguem sai da tela.
const MAX_VISUALIZERS_SIMULTANEOS = 2;
const slotsEmUso = new Set<string>();
const naFila = new Map<string, () => void>();

function pedirSlot(id: string, quandoLiberar: () => void): boolean {
  if (slotsEmUso.has(id)) return true;
  if (slotsEmUso.size < MAX_VISUALIZERS_SIMULTANEOS) {
    slotsEmUso.add(id);
    return true;
  }
  naFila.set(id, quandoLiberar);
  return false;
}

function devolverSlot(id: string) {
  const tinha = slotsEmUso.delete(id);
  naFila.delete(id);
  if (!tinha) return;
  const proximo = naFila.entries().next();
  if (proximo.done) return;
  const [proximoId, avisar] = proximo.value;
  naFila.delete(proximoId);
  slotsEmUso.add(proximoId);
  avisar();
}

// Em conexao fraca ou modo de economia de dados o visualizer ambiente sai
// caro demais (sao ~4,7MB de video so rolando a pagina) -- fica so a capa.
// O video segue tocando normalmente quando a pessoa aperta play.
function ambienteValeAPena(): boolean {
  if (typeof navigator === "undefined") return false;
  const conexao = (navigator as any).connection;
  if (conexao?.saveData) return false;
  if (typeof conexao?.effectiveType === "string" && /2g/.test(conexao.effectiveType)) return false;
  return true;
}

// Cobre um card quadrado (aspect-square) com o vídeo do visualizer, recortado
// e centralizado via object-fit — sem depender de nenhum player externo.
function VisualizerBackground({
  src,
  playing,
  syncStart,
  pronto,
  onPronto,
}: {
  src: string;
  playing: boolean;
  syncStart: boolean;
  pronto: boolean;
  onPronto: () => void;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const wasSyncStart = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // O React nem sempre reflete a prop `muted` no elemento de verdade, e sem
    // o mute aplicado o iOS bloqueia o autoplay inline.
    el.muted = true;
    el.defaultMuted = true;
  }, [src]);

  // Acompanha o play/pause do áudio. O elemento é montado assim que o card
  // fica ativo (antes do áudio começar), então o download já started e o vídeo
  // aparece sem espera perceptível.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (playing) {
      // O visualizer roda em loop ambiente por conta propria (nao marca o
      // tempo do beat) -- so' reinicia do quadro zero no instante exato em
      // que o audio de verdade comeca, pra abertura ficar sincronizada.
      if (syncStart && !wasSyncStart.current) {
        el.currentTime = 0;
      }
      el.play().catch(() => {
        /* autoplay bloqueado (ex.: modo de baixo consumo do iOS) — segue com
           a imagem de fundo, sem quebrar o player de áudio */
      });
    } else {
      el.pause();
    }
    wasSyncStart.current = syncStart;
  }, [playing, syncStart]);

  return (
    <video
      ref={ref}
      className="absolute inset-0 h-full w-full object-cover pointer-events-none transition-opacity duration-700 ease-out motion-reduce:transition-none"
      style={{ opacity: pronto ? 1 : 0 }}
      onPlaying={onPronto}
      src={src}
      muted
      loop
      playsInline
      // iOS antigo ainda olha para o atributo com prefixo
      {...{ "webkit-playsinline": "true" }}
      preload="auto"
      disablePictureInPicture
    >
      {/* Video decorativo, sem faixa de audio -- trilha vazia so' pra
          satisfazer leitores de tela que esperam um <track>. */}
      <track kind="captions" srcLang="pt-BR" label="Sem áudio" src="/captions/empty.vtt" default />
    </video>
  );
}

const PREVIEW_SECONDS = 60;

// ---------------------------------------------------------------------------
// Single global audio controller shared by every BeatPlayer on the page.
// All 10 (or N) players read/write through this — there is only ever ONE
// HTMLAudioElement instance in the document, which avoids browser limits on
// concurrent media elements and guarantees only one beat plays at a time.
// ---------------------------------------------------------------------------

type ControllerState = {
  activeUrl: string | null;
  activeStartAt: number;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  loadingUrl: string | null;
  errorUrl: string | null;
};

let state: ControllerState = {
  activeUrl: null,
  activeStartAt: 0,
  isPlaying: false,
  currentTime: 0,
  duration: 0,
  loadingUrl: null,
  errorUrl: null,
};

const listeners = new Set<() => void>();
const subscribe = (cb: () => void) => {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
};
const getSnapshot = () => state;
const setState = (patch: Partial<ControllerState>) => {
  state = { ...state, ...patch };
  listeners.forEach((cb) => cb());
};

let audio: HTMLAudioElement | null = null;

// A VSL do hero é um <video> independente deste player. Quando um beat
// começa a tocar, ela precisa pausar imediatamente pra não sobrepor áudio.
// O VideoPreview se registra aqui ao montar.
let vslPause: (() => void) | null = null;
export function registerVslPause(fn: (() => void) | null) {
  vslPause = fn;
}

export { playUrl, pauseCurrent };

export function useBeatSnap() {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}

function getAudio(): HTMLAudioElement | null {
  if (typeof window === "undefined") return null;
  if (audio) return audio;

  const el = new Audio();
  el.preload = "none";

  el.addEventListener("playing", () => {
    setState({ isPlaying: true, loadingUrl: null });
  });
  el.addEventListener("pause", () => {
    setState({ isPlaying: false });
  });
  el.addEventListener("loadedmetadata", () => {
    setState({ duration: el.duration || 0 });
  });
  el.addEventListener("timeupdate", () => {
    if (el.currentTime >= state.activeStartAt + PREVIEW_SECONDS) {
      el.pause();
      el.currentTime = 0;
      setState({ currentTime: 0, isPlaying: false, activeUrl: null });
      return;
    }
    setState({ currentTime: el.currentTime });
  });
  el.addEventListener("ended", () => {
    el.currentTime = 0;
    setState({ currentTime: 0, isPlaying: false, activeUrl: null });
  });
  el.addEventListener("error", () => {
    const failed = state.activeUrl;
    console.warn("[BeatPlayer] Falha ao carregar áudio:", failed, el.error);
    setState({
      isPlaying: false,
      loadingUrl: null,
      errorUrl: failed,
      activeUrl: null,
      currentTime: 0,
      duration: 0,
    });
  });

  audio = el;
  return audio;
}

function playUrl(url: string, startAt = 0) {
  vslPause?.();
  const el = getAudio();
  if (!el) return;

  // O play sempre reinicia do zero (ou do startAt do beat) -- nunca retoma de
  // onde pausou, mesmo clicando de novo no mesmo beat. O visualizer roda seu
  // proprio loop ambiente por conta e nao tem nenhuma influencia aqui.
  if (state.activeUrl === url && el.src) {
    try {
      el.pause();
    } catch {}
    el.currentTime = startAt;
    setState({ loadingUrl: url, errorUrl: null, currentTime: startAt, activeStartAt: startAt });
    el.play().catch((err) => {
      console.warn("[BeatPlayer] play() rejeitado:", err);
      setState({ loadingUrl: null, isPlaying: false });
    });
    return;
  }

  // Switching beat: hard reset of the single global element.
  try {
    el.pause();
  } catch {}
  el.removeAttribute("src");
  try {
    el.load();
  } catch {}

  el.src = url;
  el.currentTime = startAt;
  setState({
    activeUrl: url,
    activeStartAt: startAt,
    loadingUrl: url,
    errorUrl: null,
    currentTime: startAt,
    duration: 0,
    isPlaying: false,
  });

  el.play().catch((err) => {
    console.warn("[BeatPlayer] play() rejeitado:", err);
    setState({ loadingUrl: null, isPlaying: false });
  });
}

function pauseCurrent() {
  const el = audio;
  if (!el) return;
  try {
    el.pause();
  } catch {}
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

function formatTime(s: number) {
  if (!isFinite(s) || s < 0) s = 0;
  const m = Math.floor(s / 60);
  const sec = Math.floor(s % 60);
  return `${m}:${sec.toString().padStart(2, "0")}`;
}

export function BeatPlayer({
  beat,
  index = 0,
  displayName,
  genre,
  onOpen,
  onHeard,
}: {
  beat: BeatItem;
  index?: number;
  displayName?: string;
  genre?: string;
  onOpen?: (index: number) => void;
  // Disparado uma única vez por card, depois de 5s de áudio tocando de
  // verdade. O Index usa pra contar prévias distintas ouvidas (presente
  // de Natal). Se pausar antes dos 5s, o timer recomeça no próximo play.
  onHeard?: () => void;
}) {
  const snap = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
  const [resolvedUrl, setResolvedUrl] = useState<string>("");
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setResolvedUrl(normalizeDirectUrl(beat.url));
  }, [beat.url]);

  const isActive = snap.activeUrl === resolvedUrl;
  const isLoading = snap.loadingUrl === resolvedUrl && !snap.isPlaying;
  const isPlaying = isActive && snap.isPlaying;
  const hasError = snap.errorUrl === resolvedUrl;

  // "Ouviu a prévia": 5s tocando -> onHeard uma única vez por card.
  const heardFiredRef = useRef(false);
  const onHeardRef = useRef(onHeard);
  onHeardRef.current = onHeard;
  useEffect(() => {
    heardFiredRef.current = false;
  }, [resolvedUrl]);
  useEffect(() => {
    if (!isPlaying || heardFiredRef.current) return;
    const timer = setTimeout(() => {
      heardFiredRef.current = true;
      onHeardRef.current?.();
    }, 5000);
    return () => clearTimeout(timer);
  }, [isPlaying]);

  // Liga o visualizer sozinho, mudo, conforme o card entra na tela ao rolar
  // a pagina -- em vez de todos ligarem de uma vez, cada um espera sua vez
  // (pequeno atraso por coluna) pra dar sensacao gradual e organica.
  const [ambientRevealed, setAmbientRevealed] = useState(false);
  const [ambientInView, setAmbientInView] = useState(false);
  const revealScheduledRef = useRef(false);
  const [temSlot, setTemSlot] = useState(false);
  const temSlotRef = useRef(false);
  const slotId = `${beat.url}-${index}`;

  useEffect(() => {
    const el = cardRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!ambienteValeAPena()) return;
    let revealTimer: ReturnType<typeof setTimeout>;

    const ocuparSlot = () => {
      if (temSlotRef.current) return;
      const conseguiu = pedirSlot(slotId, () => {
        temSlotRef.current = true;
        setTemSlot(true);
      });
      if (conseguiu) {
        temSlotRef.current = true;
        setTemSlot(true);
      }
    };
    const liberarSlot = () => {
      if (!temSlotRef.current && !naFila.has(slotId)) return;
      temSlotRef.current = false;
      setTemSlot(false);
      devolverSlot(slotId);
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        setAmbientInView(entry.isIntersecting);
        if (entry.isIntersecting) {
          ocuparSlot();
          if (!revealScheduledRef.current) {
            revealScheduledRef.current = true;
            const delay = 120 + (index % 4) * 130;
            revealTimer = setTimeout(() => setAmbientRevealed(true), delay);
          }
        } else {
          liberarSlot();
        }
      },
      { threshold: 0.35 }
    );
    io.observe(el);
    return () => {
      io.disconnect();
      clearTimeout(revealTimer);
      liberarSlot();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const toggle = () => {
    if (!resolvedUrl) return;
    if (isPlaying) {
      pauseCurrent();
      return;
    }
    playUrl(resolvedUrl, beat.startAt ?? 0);
  };

  const name = displayName || beat.name;
  const bgImage = beat.image_url || null;
  // O video so monta quando a pessoa aperta play no card. O modo ambiente --
  // que ligava os visualizers sozinhos conforme o card entrava na tela -- foi
  // desligado a pedido: os videos apareciam antes da hora e roubavam a atencao
  // da capa. A maquinaria do ambiente (IntersectionObserver, slots,
  // ambienteValeAPena) continua no arquivo, so nao alimenta mais nada: e' um
  // interruptor, basta voltar as duas condicoes abaixo pra religar.
  const visualizerSrc = isActive ? beat.visualizer_video || null : null;
  const [videoPronto, setVideoPronto] = useState(false);
  useEffect(() => {
    if (!visualizerSrc) setVideoPronto(false);
  }, [visualizerSrc]);
  const visualizerPlaying = isPlaying;

  return (
    <div
      ref={cardRef}
      className="beat-card-anim group relative flex flex-col justify-between text-left transition-all duration-200 hover:-translate-y-1 p-3 pt-5 md:p-5 md:pt-7 aspect-square"
      style={{
        background: "#111111",
        border: `1px solid ${isPlaying ? "#FFC400" : "#222222"}`,
        borderRadius: 10,
        overflow: "hidden",
        boxShadow: isPlaying
          ? "0 0 0 1px #FFC400, 0 0 24px rgba(255,196,0,0.25), 0 4px 24px rgba(0,0,0,0.4)"
          : "0 4px 24px rgba(0,0,0,0.4)",
        animationDelay: `${index * 80}ms`,
      }}
    >
      {/* Capa do beat como <img> de verdade (não background-image do CSS),
          senão loading="lazy" não tem efeito nenhum — o navegador baixa
          background-image sempre, não importa se está fora da tela. Fica
          montada por baixo do vídeo e some com um fade suave, em vez de
          trocar de uma vez, pra transição do visualizer ligando ficar natural. */}
      {bgImage && (
        <img
          src={bgImage}
          alt={`Capa do beat ${name}${genre ? ` — ${genre}` : ""}`}
          loading="lazy"
          decoding="async"
          width="600"
          height="600"
          className="absolute inset-0 h-full w-full object-cover pointer-events-none transition-opacity duration-700 ease-out"
          style={{ opacity: visualizerSrc && videoPronto ? 0 : 1 }}
        />
      )}

      {visualizerSrc && (
        <VisualizerBackground
          src={visualizerSrc}
          playing={visualizerPlaying}
          syncStart={isPlaying}
          pronto={videoPronto}
          onPronto={() => setVideoPronto(true)}
        />
      )}

      {/* Escurece a capa/vídeo pra texto e botão continuarem legíveis por cima.
          Overlay leve nos dois estados pra capa aparecer de verdade; o beat
          tocando fica ainda mais claro, pra dar impacto e deixar claro qual
          foi escolhido. */}
      <div
        className="absolute inset-0 pointer-events-none transition-[background] duration-300 ease-out"
        style={{
          background: isPlaying
            ? "linear-gradient(to bottom, rgba(0,0,0,0.12) 0%, rgba(0,0,0,0.38) 100%)"
            : "linear-gradient(to bottom, rgba(0,0,0,0.28) 0%, rgba(0,0,0,0.58) 100%)",
        }}
      />

      {/* Título do beat: antes era `truncate` numa linha só, colado no topo
          do card (o nome aparecia cortado no celular). Agora quebra em até
          2 linhas com line-height folgado e mais respiro, então o nome
          inteiro cabe sem cortar. */}
      <div
        className="relative z-[1] text-center text-white text-[12px] md:text-base self-center"
        style={{
          fontWeight: 700,
          textTransform: "uppercase",
          textShadow: "0 1px 4px rgba(0,0,0,0.9)",
          background: "rgba(0,0,0,0.5)",
          padding: "6px 10px",
          borderRadius: 6,
          maxWidth: "100%",
          lineHeight: 1.35,
          display: "-webkit-box",
          WebkitLineClamp: 2,
          WebkitBoxOrient: "vertical",
          overflow: "hidden",
        }}
      >
        {name}
      </div>

      <div className="relative z-[1] flex justify-center my-1 md:my-4">
        <button
          onClick={toggle}
          aria-label={isPlaying ? "Pausar" : "Tocar"}
          disabled={!resolvedUrl}
          className={`h-11 w-11 md:h-16 md:w-16 rounded-full bg-primary text-primary-foreground flex items-center justify-center shadow-[var(--shadow-glow)] hover:brightness-110 transition disabled:opacity-60 ${
            isPlaying ? "beat-pulse" : ""
          }`}
        >
          {isPlaying ? (
            <Pause className="h-5 w-5 md:h-7 md:w-7 fill-current" />
          ) : isLoading ? (
            <Loader2 className="h-5 w-5 md:h-7 md:w-7 animate-spin" />
          ) : (
            <Play className="h-5 w-5 md:h-7 md:w-7 fill-current ml-0.5" />
          )}
        </button>
      </div>

      {hasError && (
        <div className="mt-2 text-[10px] text-destructive leading-tight text-center">
          Áudio indisponível — reenvie pelo /admin
        </div>
      )}
    </div>
  );
}
