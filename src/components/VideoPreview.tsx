import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Play, X } from "lucide-react";
import { normalizeDirectUrl } from "@/lib/normalize-url";
import { registerVslPause, pauseCurrent } from "@/components/BeatPlayer";

// URL de embed do YouTube/Vimeo: ja vem com autoplay+mute, e o iframe usa
// ESSA URL COMO ESTA (sem remontar outra sem autoplay — era o bug: o
// render reconstruia uma URL diferente da que getEmbedUrl montava).
// O embed nao tem botao de som/expandir nosso: o player do proprio
// YouTube/Vimeo cuida de som, controles e tela cheia. Nao tente expandir
// iframe — o expandido com controles nativos so existe para mp4 direto.
function getEmbedUrl(url: string): { src: string; provider: "youtube" | "vimeo" } | null {
  if (!url) return null;
  const yt = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{11})/);
  if (yt)
    return {
      src: `https://www.youtube.com/embed/${yt[1]}?autoplay=1&mute=1&playsinline=1&rel=0&modestbranding=1&enablejsapi=1`,
      provider: "youtube",
    };
  const vm = url.match(/vimeo\.com\/(\d+)/);
  if (vm)
    return {
      src: `https://player.vimeo.com/video/${vm[1]}?autoplay=1&muted=1&playsinline=1`,
      provider: "vimeo",
    };
  return null;
}

// prefers-reduced-motion: lido na montagem (SPA so cliente, window existe).
// Com movimento reduzido, o video pequeno NAO tem autoplay nem loop: mostra
// o poster com o botao "Assistir com som" e so toca quando o usuario pede.
function usePrefersReducedMotion(): boolean {
  const [reduced] = useState(
    () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
  return reduced;
}

export function VideoPreview({ url, poster }: { url: string; poster?: string }) {
  const embed = getEmbedUrl(url);
  const directUrl = embed ? url : normalizeDirectUrl(url);
  const videoRef = useRef<HTMLVideoElement>(null); // video pequeno, ambiente, sempre mudo
  const expandedVideoRef = useRef<HTMLVideoElement>(null); // video do player dourado, com som
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const reducedMotion = usePrefersReducedMotion();

  // Player dourado: usa um SEGUNDO <video>, so' montado em document.body (via
  // portal) enquanto "expanded" e' true. Por que dois elementos e nao um so
  // reposicionado por CSS: a secao do hero tem overflow-hidden, e no Safari
  // do iPhone isso faz position:fixed de um descendente se comportar como
  // se estivesse preso aquela caixa, em vez da tela real -- foi exatamente
  // o bug visto no celular (fundo opaco nunca aparecia, video nao expandia
  // de verdade). O portal escapa dessa caixa de vez.
  // Isso NAO reintroduz o risco de dois audios: o video pequeno e' SEMPRE
  // mudo (nunca alternado), entao so' um dos dois pode emitir som a
  // qualquer momento -- o expandido, que so existe no DOM enquanto o
  // player esta aberto.
  const [expanded, setExpanded] = useState(false);

  // Ponto de onde o expandido deve continuar (currentTime do pequeno ao
  // abrir) e para onde o pequeno volta ao fechar.
  const resumeTimeRef = useRef(0);

  // Erro de carregamento do mp4: sem isso, um arquivo que falha/lento vira
  // so um retangulo preto sem saida. Com erro, mostra mensagem + retry.
  const [error, setError] = useState(false);
  const [retryKey, setRetryKey] = useState(0);
  const [expandedError, setExpandedError] = useState(false);
  const [expandedRetryKey, setExpandedRetryKey] = useState(0);

  // iOS pode bloquear play() com som fora de um gesto direto: se rejeitar,
  // o video fica pausado MAS com controles nativos visiveis (e uma dica),
  // para o usuario dar play manualmente — nunca um quadro congelado sem
  // saida. Some quando o video comeca a tocar.
  const [expandedPlayBlocked, setExpandedPlayBlocked] = useState(false);

  useEffect(() => {
    const pauseVsl = () => {
      const v = videoRef.current;
      if (v && !v.paused) v.pause();
      const ev = expandedVideoRef.current;
      if (ev) ev.pause();
      const f = iframeRef.current;
      if (f?.contentWindow && embed) {
        const cmd =
          embed.provider === "youtube"
            ? { event: "command", func: "pauseVideo", args: "" }
            : { method: "pause" };
        f.contentWindow.postMessage(JSON.stringify(cmd), "*");
      }
      setExpanded(false);
    };
    registerVslPause(pauseVsl);

    // No navegador interno do Instagram/TikTok, tocar num link (ex.: "sair
    // do anúncio") não descarrega a página -- ela só vai pro fundo, sem
    // disparar beforeunload/unload. Sem isso, a VSL e o beat que estivesse
    // tocando continuavam com áudio até a aba ser fechada na força.
    const pauseEverything = () => {
      pauseVsl();
      pauseCurrent();
    };
    const onVisibility = () => {
      if (document.hidden) pauseEverything();
    };
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pagehide", pauseEverything);

    return () => {
      registerVslPause(null);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pagehide", pauseEverything);
    };
  }, [embed]);

  // Fecha o player dourado com Esc, so enquanto ele estiver expandido.
  useEffect(() => {
    if (!expanded) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") fechar();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [expanded]);

  // Ao abrir o expandido: guarda onde o pequeno estava, PAUSA o pequeno
  // (dois videos decodificando ao mesmo tempo e' desperdicio e confunde)
  // e monta o expandido. O efeito abaixo continua o video de onde parou.
  const ativar = () => {
    const v = videoRef.current;
    resumeTimeRef.current = v ? v.currentTime : 0;
    if (v) v.pause();
    setExpandedError(false);
    setExpandedPlayBlocked(false);
    setExpanded(true);
  };

  // Expandido montou (ou remontou apos retry): continua do ponto guardado,
  // tenta tocar com som e trava a rolagem da pagina. O play() pode ser
  // rejeitado no iOS — ver expandedPlayBlocked acima.
  useEffect(() => {
    if (!expanded || embed) return;
    const ev = expandedVideoRef.current;
    if (!ev) return;
    const applyTime = () => {
      try {
        ev.currentTime = resumeTimeRef.current;
      } catch {
        /* currentTime antes dos metadados: o navegador aplica o seek sozinho */
      }
    };
    if (ev.readyState >= 1) applyTime();
    else ev.addEventListener("loadedmetadata", applyTime, { once: true });
    ev.muted = false;
    ev.play().catch(() => setExpandedPlayBlocked(true));
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [expanded, expandedRetryKey]);

  // Fechar pausa explicitamente antes de desmontar -- garantia extra contra
  // audio sobrando por uma fracao de segundo, mesmo que o unmount do React
  // normalmente ja resolva isso sozinho. Importa porque logo abaixo no
  // proximo bloco tem as previas dos beats: se sobrar som daqui, atrapalha
  // quem ja saiu do video. E devolve o pequeno para onde o expandido
  // parou, retomando o loop mudo (salvo movimento reduzido, que nao
  // retoma sozinho).
  const fechar = () => {
    const ev = expandedVideoRef.current;
    const t = ev ? ev.currentTime : resumeTimeRef.current;
    ev?.pause();
    setExpanded(false);
    const v = videoRef.current;
    if (v) {
      try {
        v.currentTime = t;
      } catch {
        /* idem: seek aplicado quando der */
      }
      if (!reducedMotion) v.play().catch(() => {});
    }
  };

  const tentarNovamente = () => {
    setError(false);
    setRetryKey((k) => k + 1);
  };

  const tentarNovamenteExpandido = () => {
    const ev = expandedVideoRef.current;
    if (ev) resumeTimeRef.current = ev.currentTime;
    setExpandedError(false);
    setExpandedRetryKey((k) => k + 1);
  };

  if (embed) {
    return (
      <div className="relative w-full h-full bg-black">
        <iframe
          ref={iframeRef}
          src={embed.src}
          title="Preview"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          className="absolute inset-0 w-full h-full"
        />
      </div>
    );
  }

  return (
    <>
      <div className="relative w-full h-full bg-black">
        <video
          key={retryKey}
          ref={videoRef}
          src={directUrl}
          poster={poster}
          // preload="metadata" em vez de "auto": nao baixa os ~6 MB do mp4
          // inteiros no 4G para quem nunca assiste. O autoplay mudo em loop
          // passa a buscar o conteudo em streaming (por faixas) quando a
          // reproducao comeca — preload aqui e so uma dica inicial, nao um
          // bloqueio: com autoPlay o navegador busca o que precisa para
          // tocar, sem pre-carregar o arquivo todo.
          preload="metadata"
          autoPlay={!reducedMotion}
          muted
          loop={!reducedMotion}
          playsInline
          webkit-playsinline="true"
          x5-playsinline="true"
          controls={false}
          onClick={ativar}
          onError={() => setError(true)}
          className="absolute inset-0 w-full h-full object-cover cursor-pointer"
        />

        {error ? (
          <div className="vsl-error" role="alert">
            <p>Não foi possível carregar o vídeo. Confira a conexão e tente de novo.</p>
            <button type="button" onClick={tentarNovamente} className="vsl-error-btn">
              Tentar novamente
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={ativar}
            aria-label="Assistir com som"
            className="vsl-gold-btn"
          >
            <span className="vsl-gold-btn-icon">
              <span className="vsl-gold-btn-ring" aria-hidden="true" />
              <Play className="h-7 w-7 md:h-8 md:w-8 relative" fill="currentColor" />
            </span>
            <span className="vsl-gold-btn-label">Assistir com som</span>
          </button>
        )}
      </div>

      {expanded &&
        createPortal(
          <>
            {/* Fundo do proprio site, so que escurecido -- nao e' uma
                parede solida: a pagina continua visivel por baixo, em
                opacidade baixa. Clique no backdrop fecha; o toque no
                proprio video pausa/retoma (controles nativos) e NAO fecha. */}
            <div className="vsl-backdrop" onClick={fechar} aria-hidden="true" />
            <video
              key={expandedRetryKey}
              ref={expandedVideoRef}
              src={directUrl}
              preload="auto"
              playsInline
              webkit-playsinline="true"
              x5-playsinline="true"
              controls
              onError={() => setExpandedError(true)}
              onPlay={() => setExpandedPlayBlocked(false)}
              className="vsl-video-expanded"
            />
            {expandedError && (
              <div className="vsl-error vsl-error-expanded" role="alert">
                <p>Não foi possível carregar o vídeo. Confira a conexão e tente de novo.</p>
                <button type="button" onClick={tentarNovamenteExpandido} className="vsl-error-btn">
                  Tentar novamente
                </button>
              </div>
            )}
            {expandedPlayBlocked && !expandedError && (
              <div className="vsl-play-hint" aria-hidden="true">
                Toque em play para assistir com som
              </div>
            )}
            <button type="button" onClick={fechar} aria-label="Fechar vídeo" className="vsl-close-btn">
              <X className="h-6 w-6" />
            </button>
          </>,
          document.body
        )}
    </>
  );
}
