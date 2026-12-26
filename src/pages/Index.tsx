import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { Card } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Music2, Download, ShieldCheck, Star, Play, ChevronDown, ChevronRight, Mail, Phone, Skull, Trophy, Zap, MessageCircle, FileCheck, ListMusic, ExternalLink } from "lucide-react";
import { BeatPlayer, type BeatItem, pauseCurrent } from "@/components/BeatPlayer";
import { normalizeDirectUrl } from "@/lib/normalize-url";
import { VideoPreview } from "@/components/VideoPreview";
import { Snowfall, GoldenSparkles } from "@/components/Snowfall";
import { ChristmasGiftPopup } from "@/components/ChristmasGiftPopup";
import prova1 from "@/assets/proof-images/prova-1-20261217c.svg";
import prova2 from "@/assets/proof-images/prova-2-20261217c.svg";
import prova3 from "@/assets/proof-images/prova-3-20261217c.svg";
import prova4 from "@/assets/proof-images/prova-4-20261217c.svg";
import prova5 from "@/assets/proof-images/prova-5-20261217c.svg";
import prova6 from "@/assets/proof-images/prova-6-20261217c.svg";
import prova7 from "@/assets/proof-images/prova-7-20261217c.svg";
import prova8 from "@/assets/proof-images/prova-8-20261217c.svg";
import prova9 from "@/assets/proof-images/prova-9-20261217c.svg";
import garantia7Dias from "@/assets/garantia-7-dias.webp";
import licencaAssinada from "@/assets/licenca-assinada.webp";
import logoNovaRealeza from "@/assets/logo-nova-realeza.webp";
import logoNovaRealeza2027 from "@/assets/logo-nova-realeza-2027.svg";

// O carrossel de beats só abre ao clicar num card, então o Radix Dialog e o
// embla-carousel saem do bundle inicial e só são baixados quando necessário.
const BeatCarouselDialog = lazy(() => import("@/components/BeatCarouselDialog"));

// Valor e nome da oferta, como o tracking externo recebe no clique.
// Tem que bater com o preco exibido no card e com o que o checkout cobra.
const PRECO_120 = 47.9;
const PRECO_120_PT = 14.9; // Portugal: checkout 10846 em EUR
const OFERTA_120 = "Pack 120 Beats de Trap";

// Palco 3D leve do hero (sem Three.js, sem dependencia nova): a VSL inclina
// ate ~7deg seguindo o ponteiro no desktop e a rolagem no celular, com
// flutuacao automatica quando nao ha interacao. Tudo via CSS vars escritas
// direto no elemento (rAF com lerp) -- nenhum re-render por frame. Respeita
// prefers-reduced-motion e pausa fora da tela. As vars --rx/--ry (numeros,
// em graus) alimentam o CSS em styles.css (.hero-tilt, .hero-glow,
// .hero-shadow).
function useHeroTilt(stageRef: React.RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const coarse = window.matchMedia("(pointer: coarse)").matches;
    let raf = 0;
    let running = false;
    let visible = true;
    let targetRx = 0;
    let targetRy = 0;
    let rx = 0;
    let ry = 0;
    let lastInteract = 0;

    const step = () => {
      raf = 0;
      // Sem interacao recente, volta suave pro repouso.
      const idle = performance.now() - lastInteract > 1600;
      if (idle) {
        targetRx = 0;
        targetRy = 0;
      }
      rx += (targetRx - rx) * 0.1;
      ry += (targetRy - ry) * 0.1;
      if (Math.abs(targetRx - rx) < 0.005) rx = targetRx;
      if (Math.abs(targetRy - ry) < 0.005) ry = targetRy;
      stage.style.setProperty("--rx", rx.toFixed(2));
      stage.style.setProperty("--ry", ry.toFixed(2));
      stage.classList.toggle("hero-interacting", !idle);
      const settled = rx === targetRx && ry === targetRy && idle;
      if (visible && !settled) {
        raf = requestAnimationFrame(step);
      } else {
        running = false;
      }
    };
    const start = () => {
      if (!running && visible) {
        running = true;
        raf = requestAnimationFrame(step);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" && e.pointerType !== "pen") return;
      const rect = stage.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      targetRy = Math.max(-7, Math.min(7, nx * 7));
      targetRx = Math.max(-6, Math.min(6, -ny * 6));
      lastInteract = performance.now();
      start();
    };
    // No celular nao ha ponteiro: a inclinacao vem da posicao do hero na
    // tela enquanto rola (hero acima do centro -> inclina pra tras).
    const onScroll = () => {
      if (!coarse) return;
      const rect = stage.getBoundingClientRect();
      const vh = window.innerHeight;
      if (rect.bottom < 0 || rect.top > vh) return;
      const offset = (rect.top + rect.height / 2 - vh / 2) / vh;
      targetRx = Math.max(-6, Math.min(6, offset * 10));
      targetRy = 0;
      lastInteract = performance.now();
      start();
    };
    const onPointerLeave = () => {
      lastInteract = 0;
      start();
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible) start();
        else if (raf) {
          cancelAnimationFrame(raf);
          raf = 0;
          running = false;
        }
      },
      { threshold: 0 }
    );
    io.observe(stage);
    stage.addEventListener("pointermove", onPointerMove);
    stage.addEventListener("pointerleave", onPointerLeave);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      io.disconnect();
      stage.removeEventListener("pointermove", onPointerMove);
      stage.removeEventListener("pointerleave", onPointerLeave);
      window.removeEventListener("scroll", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [stageRef]);
}

const features = [
  "120 beats de trap profissionais prontos para uso",
  "Type Leviano, Fab Godamn, Alee, Tchelo e mais",
  "Trap, drill e variações",
  "100% royalty free — você fica com tudo",
  "Liberado para Spotify, YouTube, TikTok",
  "Mixados e masterizados em alta qualidade",
];
const testimonials = [
  { name: "MC Vinny", text: "Lancei 3 sons em 1 semana com o pack. Qualidade absurda.", role: "Artista independente" },
  { name: "Lucas Prod", text: "Os stems salvaram minha vida. Consigo customizar tudo.", role: "Beatmaker" },
  { name: "Maya", text: "Variedade insana de levada. Vale cada centavo.", role: "Cantora" },
];
const PASTAS_ENTREGA = [{"nome": "🇧🇷 Trap Br", "cor": "#ba68c8", "beats": ["Alright Fm 165", "Bitchies 120 Dm", "Bloco 113 Em", "Chrome Hearts 112 A#m", "Compasso 112 Am", "Destino 118 Cm", "I Act 122 Am", "Importante 115 Cm", "Loop 120 Gm", "Magica 117 Fmajor", "Marretando 180 Fm", "Maserati 100 Gm", "Miragem 162 Cm", "Molly 150 A#m", "Noite fria em Sp 112 Bm", "Notas Am 114", "Penso mais em Mim 113 Em", "Piramide 121 C#m", "Quanto Tempo 116 am", "Razão 130 bm"]}, {"nome": "🇺🇸 Trap Classic", "cor": "#4285f4", "beats": ["Advantage 150 Cm", "Amiri 155 Dmajor", "Arquivos Vazados 140 d#m", "Avenue 116 Cm", "Bk 170 Cm", "Blackcat 159 Em", "Blackout 155 D#m", "Dust 135 G#m", "Garage 64 Cmajor", "Go 150 Cm", "Good Moon C#m 121", "Infinity Fire 130 Em", "Investigação F#Major", "Malign Bar Gm 140", "Maserati 100 Gm", "Mkt 152 Bm", "Online 140 C#m", "Razão 130 bm", "Rick Ross 160 Dm", "Scarface 150 D#m", "Slime 148 Cm", "Tic Tac 168 F#m", "Trofeu 160 Am", "Trofeu 160 Am", "UNTT", "Value Cm melodic 110", "Where 160 Csustenido eBM", "dOOT dOOT 153 C#m", "slimesito 200 gm", "swimming 162 Cm", "xanax bars 169 Cm"]}, {"nome": "🌴 Florida", "cor": "#80cbc4", "beats": ["Alright Fm 165", "Bandz Up 155 G#m", "Bank Account 140 bm", "Beach 135Em", "Breeze 155 Gm", "Brightness 174 dm", "Certified Dripper 155 Gm", "Channel 170 Fm", "Club D#m 156", "First 135 Fm", "Florida Meet 165 c#m", "Mason 114 cm", "Merlow 151bpm cm", "Miami 161bpm bm", "Old Waves 81 Dmaior", "Package 170 fm", "Percocet 190 Am", "Probiotico 150g#m", "Uruguaia F Maior 157", "Zap 160 D Phrygian"]}, {"nome": "🔌 Plugg", "cor": "#b39ddb", "beats": ["Acesso 102 Fm", "Amor 120 Bm", "Avenue 116 Cm", "Certified Plug Cm 130", "Fire Night Dm 140", "Kit Kat 135 Bm", "MAGIC CITY 128 F#M", "Outros 116 Cm", "Portatil 114 Gm", "Real P 92 Am", "Shawty 114 Gm", "strain strings 118 cm", "Quanto? 120 bm", "harvest 112 fm"]}, {"nome": "🧱 Hood", "cor": "#a1887f", "beats": ["333 80 Dm", "ARQUIVO CONGELADO A MAIS DE SECULO, PERIGOSO E TOXICO NAO ABRA", "Ak 88 Cm", "Arquivos Vazados 140 d#m", "Coisas Estranhas Cm 150", "Crag 140 D#m Pentatonic", "Crashout 166 Dm", "Desordem 151 Bm", "Despedida 87 c#m", "Detonado 169 g#m", "Discordia bbmajor", "Faixa Rosa 154 Am", "Hit Panel 141 Em", "Hood Check 180 em", "Miu plaqueboymax 200 G#m", "Narcotic 180BPm Dm", "Nocta 125 D#m", "Philly Dreams 153 D#m", "Pink Belt 154 Am", "Rich Goat 143 Cm", "Rich and Freeze 143 C#m", "Scared 89 Amajor", "Skurt Cm 140", "Slime House 177 BBm", "Splices 138 c#m", "Summers 148 F#m", "Visão Limpa 173 Dm", "dance 200 f#m", "hotdrums 195 am", "my eyes 200 cmajor", "save shit 150 cm"]}, {"nome": "🩸 Type Vonoff1700", "cor": "#ef5350", "beats": ["Brazilian 170 Em", "Fvck Fmajor 155", "StarShopping 164 F#m", "Straight 176 Cm", "Tic Tac 168 F#m", "Watch Party 170 Bmajor", "open door 135 d#m"]}, {"nome": "BÓNUS", "cor": "#fb8c00", "beats": ["Presets Fl Studio", "Presets pra Bandlab", "Melodias"]}, {"nome": "Drill | Hood Drill | Uk Drill | Sexy Drill", "cor": "#00a86b", "beats": ["4real bm150", "Big T 152 Bpm", "Carga 140 Cm", "Caribe 140 D#m", "Cash Support 150 F#m", "Chaos 140 Amajor", "Colombia 152 Em", "Dash 150 g#m", "Desfile 146 Am", "Facetime 159 cm", "Filme 140 Dm", "Gemini Gm 154", "L.a Noire 140 Cm", "La 150 Am", "Noir 130cm", "On Fire 143 Gm", "Ptsd 148 f#m", "Ringtone F#Major", "Slimeware 150 Em", "The Road 140 Cm", "Thug 147 fm", "Toxic 154 Gm"]}];
const faq = [
  { q: "Posso lançar minha música no Spotify e no YouTube com um beat do pack?", a: "Pode. A licença é assinada no Gov.br, você distribui sua música em todas as plataformas e não precisa ceder 100% dos seus direitos. O único limite é não usar Content ID no beat." },
  { q: "Como recebo o pack?", a: "Pagou, o acesso cai na hora no seu e-mail e no WhatsApp: são 145 beats em WAV na pasta hoje (o pack nasceu com 120 e está em constante atualização) pra baixar e usar pra sempre, sem mensalidade — e as atualizações futuras entram no mesmo acesso, sem pagar de novo." },
  { q: "Os beats vêm em WAV?", a: "Sim, os 120 beats são em WAV, prontos pra gravar, mixar e lançar." },
  { q: "Tem garantia?", a: "Sim, garantia estendida de 7 dias, incondicional. Se não curtir, devolvemos seu dinheiro — risco zero." },
];
const faqPt = [
  { q: "Como faço o pagamento?", a: "O pagamento é feito via PayPal, de forma 100% segura. No checkout, escolhe a opção PayPal, confirma e o acesso cai na hora no teu e-mail e no WhatsApp." },
  { q: "Posso lançar a minha música no Spotify e no YouTube com um beat do pack?", a: "Podes. A licença é assinada digitalmente, distribuis a tua música em todas as plataformas e não precisas de ceder 100% dos teus direitos. O único limite é não usar Content ID no beat." },
  { q: "Como recebo o pack?", a: "Pagaste, o acesso cai na hora no teu e-mail e no WhatsApp: são 145 beats em WAV na pasta hoje (o pack nasceu com 120 e está em constante atualização) para descarregar e usar para sempre, sem mensalidade — e as atualizações futuras entram no mesmo acesso, sem pagar outra vez." },
  { q: "Os beats vêm em WAV?", a: "Sim, os 120 beats são em ficheiro WAV, prontos para gravar, misturar e lançar." },
  { q: "Tem garantia?", a: "Sim, garantia estendida de 7 dias, incondicional. Se não gostares, devolvemos o teu dinheiro — risco zero." },
];
const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faq.map((item) => ({
    "@type": "Question",
    name: item.q,
    acceptedAnswer: { "@type": "Answer", text: item.a },
  })),
};

// Provas mais recentes (WhatsApp/Instagram), recortadas pelo próprio
// produtor só no conteúdo da conversa — usadas na faixa de prova social
// logo acima do CTA de compra. Mesmas do site de funk (mesmo produtor).
// Prints reais de conversa, versionados aqui. Antes a secao "Avaliacoes do
// pack" so lia do Supabase; com o projeto fora do ar ela caia nos depoimentos
// genericos de exemplo, que sao bem mais fracos que a conversa real.
const PROOF_IMAGES: string[] = [prova1, prova2, prova3, prova4, prova5, prova6, prova7, prova8, prova9];

const NEW_PROOF_IMAGES: string[] = [prova1, prova2, prova3];

// Visualizers de fundo, casados pelo nome do beat (sem acento, sem
// diferenciar maiuscula/minuscula). Os videos ficam em public/visualizers/,
// baixados e convertidos previamente — o site nao embute player de terceiros.
// Para adicionar: converta o video, jogue na pasta e acrescente uma linha.
const VISUALIZERS: Record<string, string> = {
  "type trap": "/visualizers/type-trap.mp4",
  "type alee": "/visualizers/type-alee.mp4",
  "type leviano": "/visualizers/type-leviano.mp4",
  "type veigh": "/visualizers/type-supernova.mp4",
  "type usa": "/visualizers/type-usa.mp4",
  "type fug": "/visualizers/type-fug.mp4",
  "type plugg": "/visualizers/type-plugg.mp4",
  "type bounce": "/visualizers/type-bounce.mp4",
  "type drill": "/visualizers/type-drill.mp4",
  "type florida": "/visualizers/type-florida.mp4",
};

// Normaliza o nome vindo do banco para casar com as chaves acima:
// tira acentos, remove apostrofos (o admin usa "TYPE\u00b4S USA", com acento
// agudo solto) e reduz qualquer outro separador a um espaco simples.
function visualizerFor(name: string): string | null {
  const key = (name || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/['\u2019\u2018\u00b4`]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
  return VISUALIZERS[key] ?? null;
}

// Previas locais, servidas pelo proprio site. Antes vinham do Storage do
// Supabase; quando o projeto saiu do ar a secao inteira virou "Nenhum beat
// enviado ainda". Os arquivos ficam em public/beats/ -- cortes de 60s
// nivelados a -14 LUFS para que um beat nao soe mais alto que o outro.
// BPM e tom vieram do nome dos masters originais.
const PREVIEW_BEATS: BeatItem[] = [
  { name: "Type Leviano", url: "/beats/type-leviano-2.mp3", image_url: "/beat-images/type-leviano.webp" },
  { name: "Type Alee", url: "/beats/type-alee-3.mp3", image_url: "/beat-images/type-alee.webp" },
  { name: "Type Veigh", url: "/beats/type-veigh-3.mp3", image_url: "/beat-images/type-veigh.webp" },
  { name: "Type Plugg", url: "/beats/type-plugg-3.mp3", image_url: "/beat-images/type-plugg-2.webp" },
  { name: "Type USA", url: "/beats/type-usa-2.mp3", image_url: "/beat-images/type-usa.webp" },
  { name: "Type Ryu", url: "/beats/type-ryu.mp3", image_url: "/beat-images/type-ryu.webp" },
];

// Mesma ordem de PREVIEW_BEATS. So alimenta o texto alternativo da capa,
// nao aparece na tela -- fora de ordem, geraria descricao errada.
const BEAT_META: { name: string; genre: string }[] = [
  { name: "Type Leviano", genre: "TYPE LEVIANO" },
  { name: "Type Alee", genre: "TYPE ALEE" },
  { name: "Type Veigh", genre: "TYPE VEIGH" },
  { name: "Type Plugg", genre: "PLUGG" },
  { name: "Type USA", genre: "TRAP" },
  { name: "Type Ryu", genre: "TYPE RYU" },
  { name: "Type Drill", genre: "DRILL" },
  { name: "Type Florida", genre: "TRAP" },
];

// Fallback da VSL: mesmo vídeo já hospedado no Supabase deste projeto.
// Serve de rede de segurança caso a linha "preview_video" em site_settings
// fique vazia — o vídeo real continua vindo do banco normalmente.
const VSL_URL_FALLBACK = "/videos/vsl-2.mp4";
const VSL_THUMBNAIL_FALLBACK = "/videos/vsl-poster-2.webp?v=3";

// Links de checkout de emergencia. O valor bom vem de site_settings, mas se o
// Supabase estiver fora do ar os states ficavam em "" e TODO botao de compra
// virava clique morto -- o site parava de vender sem dar nenhum sinal.
// Sao os mesmos valores cadastrados no banco: so entram quando ele falha.
const CHECKOUT_URL_SUPREME_FALLBACK = "https://app.kawaipay.com/checkout/10258"; // pack 120
const CHECKOUT_URL_PT = "https://app.kawaipay.com/checkout/10846"; // pack 120 Portugal (EUR)


export default function IndexPage({ variant = "br" }: { variant?: "br" | "pt" }) {
  const pt = variant === "pt";
  const preco = pt ? PRECO_120_PT : PRECO_120;
  const faqAtivo = pt ? faqPt : faq;
  const faqSchemaAtivo = pt
    ? { ...faqSchema, mainEntity: faqPt.map((item) => ({ "@type": "Question", name: item.q, acceptedAnswer: { "@type": "Answer", text: item.a } })) }
    : faqSchema;
  const [pastaAberta, setPastaAberta] = useState<string | null>(null);
  const [previewVideo, setPreviewVideo] = useState<string | null>(VSL_URL_FALLBACK);
  const [vslThumbnail, setVslThumbnail] = useState<string | null>(VSL_THUMBNAIL_FALLBACK);
  const [proofImages, setProofImages] = useState<string[]>(PROOF_IMAGES);
  const [beats, setBeats] = useState<BeatItem[]>(PREVIEW_BEATS);
  const [checkoutUrlSupreme, setCheckoutUrlSupreme] = useState<string>(pt ? CHECKOUT_URL_PT : CHECKOUT_URL_SUPREME_FALLBACK);
  const [licenseZoomOpen, setLicenseZoomOpen] = useState(false);
  const [openBeatIndex, setOpenBeatIndex] = useState<number | null>(null);
  const [playlists, setPlaylists] = useState<{ id: string; name: string; url: string }[]>([]);
  const [showStickyCta, setShowStickyCta] = useState(false);

  // Promoção de Réveillon (temporário): o pop-up só vem depois que o
  // visitante clicar em TODAS as prévias distintas da grade — no clique
  // da última, abre automaticamente, uma única vez por sessão, pausando
  // o áudio. Não é por tempo na página nem por ouvir X segundos de cada
  // uma: é clicar em todas (decisão do Cleber em 20/12/2026, antes era
  // na 3ª prévia). O total vem da grade renderizada, então acompanha a
  // lista de beats do banco sem precisar mexer aqui de novo.
  const [giftOpen, setGiftOpen] = useState(false);
  const clickedPreviewUrlsRef = useRef<Set<string>>(new Set());
  const handlePreviewClick = (url: string) => {
    if (pt) return; // Portugal: sem popup (preço/link do popup são em real)
    if (typeof window === "undefined") return;
    if (window.sessionStorage.getItem("reveillon-promo-mostrado")) return;
    const clicked = clickedPreviewUrlsRef.current;
    if (clicked.has(url)) return;
    clicked.add(url);
    const urlsDaGrade = new Set(
      beats.slice(0, 12).map((b: any) => normalizeDirectUrl(b.url))
    );
    const clicadasDaGrade = [...clicked].filter((u) => urlsDaGrade.has(u)).length;
    if (urlsDaGrade.size === 0 || clicadasDaGrade < urlsDaGrade.size) return;
    window.sessionStorage.setItem("reveillon-promo-mostrado", "1");
    pauseCurrent();
    setGiftOpen(true);
  };

  // Palco 3D do hero (tilt da VSL) -- ver useHeroTilt acima.
  const heroStageRef = useRef<HTMLDivElement | null>(null);
  useHeroTilt(heroStageRef);

  const CONTAINER = "mx-auto w-full max-w-[1400px] px-6 md:px-10";

  useEffect(() => {
    // Garante que o site sempre inicia no topo (evita scroll restoration do navegador)
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }
    if (window.location.hash) {
      window.history.replaceState(null, "", window.location.pathname + window.location.search);
    }
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    const els = document.querySelectorAll<HTMLElement>(".ba-card");
    if (!els.length) return;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("in-view");
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.25 }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  // Scroll reveal animations. Observer fica vivo o componente inteiro (nao
  // recria a cada fetch do Supabase) -- recriar no meio do carregamento
  // desconectava o observer antigo e podia deixar elementos travados em
  // opacity:0 pra sempre, mesmo ja tendo passado pela viewport.
  const revealObserverRef = useRef<IntersectionObserver | null>(null);
  useEffect(() => {
    if (!revealObserverRef.current) {
      revealObserverRef.current = new IntersectionObserver(
        (entries) => {
          entries.forEach((e) => {
            if (e.isIntersecting) {
              (e.target as HTMLElement).classList.add("is-visible");
              revealObserverRef.current?.unobserve(e.target);
            }
          });
        },
        // Dispara ANTES do card entrar na tela: a margem inferior positiva
        // estica a área de observação meia tela para baixo, então a transição
        // já terminou quando o card fica visível de fato. Com threshold 0.15 e
        // margem negativa, rolagem rápida mostrava o card ainda transparente.
        { threshold: 0, rootMargin: "0px 0px 50% 0px" }
      );
    }
    const io = revealObserverRef.current;
    document.querySelectorAll<HTMLElement>(".reveal").forEach((el) => io.observe(el));
  }, [beats.length, proofImages.length]);

  // Rede de segurança do reveal. Num flick rápido (ou scroll por âncora) o
  // elemento pode estar abaixo da área observada num frame e já acima da tela
  // no seguinte: como nunca chega a intersectar, o observer não dispara e ele
  // fica em opacity:0 pra sempre — é o "bloco preto" que aparecia nas prévias
  // e nos depoimentos. Esta varredura revela qualquer um que já passou pela
  // dobra e se desliga sozinha quando não sobra nenhum.
  useEffect(() => {
    let raf = 0;
    const varrer = () => {
      raf = 0;
      const vh = window.innerHeight;
      const restantes = document.querySelectorAll<HTMLElement>(".reveal:not(.is-visible)");
      restantes.forEach((el) => {
        if (el.getBoundingClientRect().top < vh) {
          el.classList.add("is-visible");
          revealObserverRef.current?.unobserve(el);
        }
      });
      if (!document.querySelector(".reveal:not(.is-visible)")) desligar();
    };
    const agendar = () => {
      if (!raf) raf = requestAnimationFrame(varrer);
    };
    const desligar = () => {
      window.removeEventListener("scroll", agendar);
      window.removeEventListener("resize", agendar);
    };
    window.addEventListener("scroll", agendar, { passive: true });
    window.addEventListener("resize", agendar, { passive: true });
    return () => {
      desligar();
      if (raf) cancelAnimationFrame(raf);
    };
  }, [beats.length, proofImages.length]);

  useEffect(
    () => () => {
      revealObserverRef.current?.disconnect();
    },
    []
  );

  // A VSL agora e arquivo estatico do proprio site (public/videos/vsl.mp4),
  // servido pelo Cloudflare junto com a pagina. Antes vinha do Supabase e a URL
  // ficava guardada em localStorage["vsl_url"] -- quando o projeto Supabase caiu,
  // quem ja havia visitado continuava puxando o link morto do cache. Esta limpeza
  // devolve esses visitantes ao video que funciona.
  useEffect(() => {
    try { localStorage.removeItem("vsl_url"); } catch {}
  }, []);

  // Preload do poster da VSL para acelerar LCP no mobile.
  useEffect(() => {
    if (!vslThumbnail) return;
    const existing = document.querySelector<HTMLLinkElement>(`link[rel="preload"][href="${vslThumbnail}"]`);
    if (existing) return;
    const link = document.createElement("link");
    link.rel = "preload";
    link.as = "image";
    link.href = vslThumbnail;
    (link as any).fetchPriority = "high";
    document.head.appendChild(link);
  }, [vslThumbnail]);

  useEffect(() => {
    (async () => {
      // Import dinâmico: o cliente do Supabase pesa ~211kB e nada acima da
      // dobra depende dele. Carregando aqui, ele sai do bundle inicial e é
      // baixado em paralelo, sem atrasar o hero.
      const { supabase } = await import("@/integrations/supabase/client");
      const [{ data: settings }, { data: imgs }, { data: bts }, { data: pls }] = await Promise.all([
        supabase.from("site_settings").select("key,value").neq("key", "preview_video"),
        supabase.from("proof_images").select("url").order("position", { ascending: true }),
        supabase.from("beats").select("name,url,key,bpm,image_url,genre,active").eq("active", true).order("position", { ascending: true }),
        supabase.from("playlists" as any).select("id,name,url").order("position", { ascending: true }),
      ]);
      const map = Object.fromEntries((settings ?? []).map((r: any) => [r.key, r.value]));
      if (!pt) setCheckoutUrlSupreme(map["checkout_url_supreme"] || CHECKOUT_URL_SUPREME_FALLBACK);
      setVslThumbnail(map["vsl_thumbnail"] || VSL_THUMBNAIL_FALLBACK);
      // So substitui a reserva local se o banco realmente devolver imagens --
      // resposta vazia zerava a secao de avaliacoes em vez de manter os prints.
      const doBanco = (imgs ?? []).map((r: any) =>
        String(r.url).replace(/([?&])dl=1/, "$1raw=1")
      );
      if (doBanco.length > 0) setProofImages(doBanco);
      // So troca a lista local se o banco devolver beats de verdade.
      const beatsDoBanco = (bts ?? []) as BeatItem[];
      if (beatsDoBanco.length > 0) setBeats(beatsDoBanco);
      setPlaylists((pls ?? []) as any);
    })();
  }, []);

  // O clique de compra agora so ANUNCIA a oferta no dataLayer -- quem navega
  // e o proprio <a href>. O tracking externo carimba os parametros de
  // campanha no href antes da saida; navegar por JS (o que esta pagina
  // fazia) mandava a pessoa pro checkout sem a origem da venda.
  const anunciarCliqueDeCompra = (valor: number, nomeDaOferta: string) => {
    (window as any).dataLayer = (window as any).dataLayer || [];
    (window as any).dataLayer.push({
      event: "lpg_checkout_click",
      value: valor,
      currency: pt ? "EUR" : "BRL",
      content_name: nomeDaOferta,
    });
  };

  useEffect(() => {
    const beatsSection = document.getElementById("ouca-antes");
    const pricingSection = document.getElementById("pack-basico");
    if (!beatsSection || !pricingSection) return;

    let passedBeats = false;
    let pricingVisible = false;
    const update = () => setShowStickyCta(passedBeats && !pricingVisible);

    const beatsObserver = new IntersectionObserver(
      ([entry]) => {
        passedBeats = !entry.isIntersecting && entry.boundingClientRect.top < 0;
        update();
      },
      { threshold: 0 }
    );
    const pricingObserver = new IntersectionObserver(
      ([entry]) => {
        pricingVisible = entry.isIntersecting;
        update();
      },
      { threshold: 0 }
    );

    beatsObserver.observe(beatsSection);
    pricingObserver.observe(pricingSection);
    return () => {
      beatsObserver.disconnect();
      pricingObserver.disconnect();
    };
  }, []);

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Camada de fundo do hero, ATRAS de todo o conteudo: Brasil com
          faisca dourada de Reveillon, Portugal intacto com a neve. */}
      <main className="relative z-[1]">
      <section className="hero-section relative overflow-hidden pt-4 pb-6 md:pt-8 md:pb-8" style={{ backgroundImage: "var(--gradient-hero)" }}>
        {pt ? <Snowfall /> : <GoldenSparkles />}
        {/* Logo dentro da própria seção do hero: como header separado com
            fundo preto, o gradiente esverdeado do topo do hero criava uma
            emenda de cor visível na divisa entre os dois. */}
        <header className="top-bar w-full flex items-center justify-center pt-3 pb-4 md:pt-8 md:pb-8">
          {/* Brasil: logo normal sem gorro (arquivo novo = cache-bust).
              Portugal segue com a logo atual, intacto. */}
          <img
            src={pt ? logoNovaRealeza : logoNovaRealeza2027}
            alt="Nova Realeza"
            className="top-bar-logo h-12 md:h-16 w-auto"
            loading="eager"
            decoding="sync"
            fetchPriority="high"
            width={pt ? "1100" : "946"}
            height={pt ? "546" : "424"}
          />
        </header>
        {!pt && (
          <div className="flex justify-center" style={{ marginTop: -6, marginBottom: 10 }}>
            <span
              className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-[11px] md:text-xs font-black uppercase"
              style={{
                letterSpacing: "0.14em",
                color: "#FFC400",
                border: "1px solid rgba(255,196,0,0.55)",
                background: "rgba(255,196,0,0.08)",
                boxShadow: "0 0 18px rgba(255,196,0,0.18)",
              }}
            >
              ✨ Virada de Ano · Só hoje
            </span>
          </div>
        )}
        <div className={`${CONTAINER} text-center flex flex-col items-center`}>

          {/* H1 agora é o antigo subtítulo: a headline "Seu som travou..."
              saiu e o texto do pack virou o título principal, com o
              destaque dourado mantido. O nome da oferta continua num span
              sr-only dentro do H1 pra não perder SEO. Não há mais
              subtítulo separado. */}
          <h1
            className="hero-fade hero-headline mx-auto"
            style={{ animationDelay: "80ms" }}
          >
            <span className="sr-only">{OFERTA_120} — </span>
            {pt ? "Um pack de " : "tenha um pack de "}
            <span style={{ color: "#ffc022", fontWeight: 800 }}>{pt ? "120 beats de trap em WAV" : "120 beats de trap em wav"}</span>
            {pt ? ", prontos para lançar em " : ", liberados pra lançar em "}<span style={{ color: "#2563EB", fontWeight: 800, textShadow: "0 0 22px rgba(59,130,246,0.55)" }}>todas as plataformas</span>.
          </h1>

          {/* VSL DEPOIS do H1 (mockup aprovado): o H1 vende em 2 segundos; a VSL prova o produto sem
              empurrar o CTA e o preco pra baixo da dobra. Autoplay mudo,
              toque ativa o som -- ver VideoPreview.tsx. Video fonte e'
              1280x720 (16:9). Palco 3D leve (.hero-stage em styles.css):
              perspective em volta da VSL e brilho dourado atras. */}
          <div
            ref={heroStageRef}
            className="hero-stage hero-fade-block w-full max-w-[640px] mx-auto"
            style={{ animationDelay: "280ms", marginTop: 12 }}
          >
            {/* Brilho dourado de fundo, um plano atras da VSL (translateZ -80px) */}
            <div className="hero-glow" aria-hidden="true" />
            <div className="hero-tilt">
              <div className="hero-float">
                <div
                  className="hero-vsl overflow-hidden rounded-2xl"
                  style={{ border: "1px solid rgba(230,184,0,0.35)" }}
                >
                  <Card className="relative aspect-video overflow-hidden border-0 bg-black shadow-none rounded-none">
                    {previewVideo && <VideoPreview url={previewVideo} poster={vslThumbnail ?? undefined} />}
                  </Card>
                </div>
              </div>
            </div>
            {/* Sombra sob a VSL: desloca no sentido oposto ao tilt */}
            <div className="hero-shadow" aria-hidden="true" />
          </div>

          {/* CTA que desce pro card de compra, ja que o card agora vive bem
              mais pra baixo (depois das avaliacoes). Texto com o numero
              (mockup aprovado). A linha "Grave agora sem depender de
              ninguem" foi removida -- frase fraca no lugar mais nobre. */}
          <div className="hero-fade hero-cta-block flex flex-col items-center w-full" style={{ marginTop: 14, animationDelay: "420ms" }}>
            <button
              onClick={() => document.getElementById("pack-basico")?.scrollIntoView({ behavior: "smooth", block: "start" })}
              className="hero-cta inline-flex items-center justify-center whitespace-nowrap"
            >
              <span className="hero-cta-shine" aria-hidden="true" />
              <span className="hero-cta-text">{pt ? "QUERO OS MEUS 120 BEATS" : "QUERO MEUS 120 BEATS"}</span>
            </button>

            {/* Preco maior ja no hero (mockup aprovado), igual ao do card de
                compra: o visitante nao precisa rolar ate os precos pra saber
                quanto custa. Formas de pagamento conferidas no checkout
                10258: so Pix e cartao de credito, em ate 6x sem juros -- sem
                boleto e sem debito. */}
            <div className="mt-3 flex flex-col items-center gap-2 text-center">
              <p className="font-bold text-white">
                <span className="font-medium text-[#A3A3A3] line-through text-base md:text-lg">{pt ? "De € 29,90" : "De R$ 127"}</span>{" "}
                por <span className="hero-price-large" style={{ color: "#2563EB", textShadow: "0 0 22px rgba(59,130,246,0.5)" }}>{pt ? "€ 14,90" : "R$ 47,90"}</span>
              </p>
              <p className="hero-price-chip">
                {pt ? "€ 0,12 por beat • Pagamento único" : "R$ 0,40 por beat • 6x de R$ 7,98 sem juros"}
              </p>
              {/* Selos de confianca no lugar da linha cinza de pagamento,
                  que ninguem lia: 3 pilulas curtas com icone. */}
              <div className="hero-trust-seals" aria-label="Licenciado, garantia estendida">
                <span className="hero-trust-seal">✓ Licenciado</span>
                <span className="hero-trust-seal">✓ Garantia estendida</span>
              </div>
            </div>
          </div>

          {/* LEGENDA DO GRID -- fora do H1, imediatamente acima do grid.
              Título com presença: branco, em negrito, com "prévias" em
              dourado e linha dourada abaixo (o cinza #A3A3A3 de antes
              sumia no fundo preto). */}
          <div className="hero-fade text-center" style={{ marginTop: 28, animationDelay: "520ms" }}>
            <p
              className="uppercase text-[14px] md:text-base"
              style={{ letterSpacing: "0.08em", color: "#FFFFFF", fontWeight: 800 }}
            >
              {pt ? "Ouve algumas " : "Ouça algumas "}
              <span style={{ color: "#FFC400" }}>prévias</span>
            </p>
            <div
              className="mx-auto mt-2 h-[3px] w-16 rounded-full"
              style={{ background: "#FFC400" }}
              aria-hidden="true"
            />
          </div>

          {/* Grade de prévias dos beats. Segura o id="ouca-antes" que a barra
              sticky observa pra saber se o usuário já passou dessa área --
              antes a VSL ficava aqui embaixo dela; agora que a VSL saiu do
              site, o id migrou pra cá. */}
          <div id="ouca-antes" className="w-full scroll-mt-20 mt-3">
            {beats.length > 0 ? (
              <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-4 gap-2 md:gap-4 max-w-5xl mx-auto">
                {beats.slice(0, 12).map((b: any, i) => {
                  const fallback = BEAT_META[i] || { name: b.name, genre: "TRAP" };
                  const meta = {
                    name: b.name || fallback.name,
                    genre: b.genre || fallback.genre,
                  };
                  return (
                    <BeatPlayer
                      key={`${b.name}-${i}`}
                      beat={{ ...b, visualizer_video: visualizerFor(meta.name) }}
                      index={i}
                      displayName={meta.name}
                      genre={meta.genre}
                      onOpen={(idx) => setOpenBeatIndex(idx)}
                      onPreviewClick={() => handlePreviewClick(normalizeDirectUrl(b.url))}
                    />
                  );
                })}
                {/* Preenche o espaço vazio que sobra na última linha da grade
                    (7 beats em colunas de 2 ou 4 sempre deixa 1 slot livre). */}
                <div
                  className="flex items-center justify-center text-center aspect-square p-3 md:p-5"
                  style={{
                    background: "#111111",
                    border: "1px dashed #333333",
                    borderRadius: 10,
                  }}
                >
                  <span className="text-lg md:text-2xl font-black text-primary">e muito +</span>
                </div>
              </div>
            ) : (
              <Card className="p-10 border-dashed border-border/60 bg-card/40 text-center max-w-4xl mx-auto">
                <Music2 className="h-8 w-8 text-muted-foreground mx-auto mb-3" />
                <p className="text-sm text-muted-foreground">Nenhum beat enviado ainda.</p>
              </Card>
            )}

            {playlists.length > 0 && (
              <div className="mt-12 max-w-5xl mx-auto reveal">
                <div className="text-center mb-6">
                  <h3 className="text-2xl md:text-3xl font-black tracking-tight text-white inline-flex items-center gap-2">
                    <ListMusic className="w-6 h-6 text-primary" />
                    Playlists
                  </h3>
                  <div className="mx-auto mt-3 h-[3px] w-16 bg-accent rounded-full" />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {playlists.map((p) => (
                    <a
                      key={p.id}
                      href={p.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex items-center justify-between gap-3 rounded-lg border border-border bg-card/50 px-4 py-3 hover:border-primary/60 hover:bg-primary/5 transition-colors"
                    >
                      <span className="flex items-center gap-3 min-w-0">
                        <span className="flex-shrink-0 w-9 h-9 rounded-md bg-primary/15 text-primary flex items-center justify-center">
                          <ListMusic className="w-4 h-4" />
                        </span>
                        <span className="font-medium text-sm text-white truncate">{p.name}</span>
                      </span>
                      <ExternalLink className="w-4 h-4 text-muted-foreground group-hover:text-primary flex-shrink-0" />
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>

        </div>
      </section>

      {/* Âncora de preço + Garantia + Oferta com bônus e CTA -- tudo em um
          bloco só, logo abaixo da grade de prévias do hero. A oferta segue
          o mockup: fundo preto com brilho dourado, sem nenhuma moldura
          delimitando o card -- a box se mistura ao fundo. */}
      <section className="pack-offer-bg relative overflow-hidden py-10 md:py-14">
        {/* brilho dourado que acompanha a rolagem (parallax, .pack-offer-glow) */}
        <div className="pack-offer-glow" aria-hidden="true" />
        <div className={CONTAINER}>
          {/* BLOCO 2 — Card de Compra (oferta única: 120 beats de trap).
              Só existe o pack completo agora. Fica em primeiro no bloco pra
              impactar rápido, logo após o CTA do hero; garantia e âncora de
              preço vêm depois, como reforço. */}
          <div id="pack-basico" className="flex flex-col gap-6 max-w-2xl mx-auto items-stretch scroll-mt-20">
            {/* Oferta única — sem moldura: só o conteúdo sobre o fundo
                preto com brilho dourado, igual ao mockup. */}
            <div id="oferta-suprema" className="pack-offer relative scroll-mt-20">
              <div className="relative text-center">
                {/* Box do pack como protagonista: o visitante vê o
                    produto antes do preço, em vez de um card só de texto. */}
                <div className="relative mx-auto w-full max-w-[520px]">
                  <img
                    src="/img/pack-120-beats-box-v2.webp?v=20261217"
                    alt="Caixa do Pack 120 Beats de Trap em preto e branco, estética underground"
                    className="pack-offer-box w-full"
                    loading="lazy"
                    decoding="async"
                    width="1000"
                    height="1250"
                  />
                </div>

                <h3 className="mt-6 text-3xl md:text-4xl font-black tracking-[0.08em]">
                  <span className="supreme-title">PACK 120 BEATS</span>
                </h3>

                <div className="mt-6 flex flex-col items-center gap-1">
                  <span className="flex items-center gap-2">
                    <span className="text-lg md:text-xl font-bold text-[#d9c98e]/90 line-through decoration-destructive decoration-2">
                      {pt ? "de € 29,90" : "de R$ 127"}
                    </span>
                    <span className="inline-flex items-center rounded-full bg-[#2563EB]/10 border border-[#2563EB]/40 px-2.5 py-0.5 text-[11px] font-black uppercase tracking-wide text-[#2563EB]">
                      {pt ? "Poupa € 15" : "Economize R$ 79,10"}
                    </span>
                  </span>
                  <span className="supreme-price text-5xl md:text-6xl font-black leading-none">
                    {pt ? "€ 14,90" : "R$ 47,90"}
                  </span>
                  <span className="text-[11px] text-[#d9c98e]/80">
                    {pt ? "€ 0,12 por beat" : "R$ 0,40 por beat"}
                  </span>
                  <span className="mt-1.5 inline-flex items-center rounded-full border border-[#d4af37]/50 bg-[#d4af37]/10 px-3 py-1 text-xs font-bold text-[#f0d78c]">
                    {pt ? "Pagamento único · Acesso imediato" : "6x de R$ 7,98 sem juros"}
                  </span>
                </div>

                {/* Bônus em dois chips lado a lado, em vez de uma caixa
                    dentro da outra: o valor agregado aparece num relance. */}
                <div className="mt-6 max-w-md mx-auto">
                  <p className="supreme-bonus-title justify-center">
                    <span aria-hidden="true">🎁</span>
                    {pt ? "Bónus incluídos" : "Bônus inclusos"}
                  </p>
                  <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3 text-left">
                    {[
                      pt ? "Bónus 1: 28 presets para Bandlab" : "Bônus 1: 28 presets pra Bandlab",
                      pt ? "Bónus 2: 28 presets vocais para FL Studio" : "Bônus 2: 28 presets vocais pra FL Studio",
                    ].map((f, i) => (
                      <div key={i} className="supreme-bonus-card flex items-start gap-2">
                        <span className="supreme-bonus-tag" aria-hidden="true">
                          INCLUSO
                        </span>
                        <span className="supreme-feature-gift" aria-hidden="true">
                          🎁
                        </span>
                        <span className="text-sm font-bold leading-snug text-[#fff8e0]">{f}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-6 flex justify-center">
                  <span className="inline-flex items-center rounded-full border border-emerald-400/40 bg-emerald-400/10 px-3 py-1 text-xs font-bold text-emerald-300">
                    🔄 Pack em constante atualização — hoje já são 145 beats na pasta
                  </span>
                </div>
                <div className="mt-8 flex flex-col items-center w-full">
                  <a
                    href={checkoutUrlSupreme}
                    onClick={() => anunciarCliqueDeCompra(preco, OFERTA_120)}
                    className="supreme-cta inline-flex w-full max-w-md items-center justify-center no-underline"
                  >
                    <Download className="h-4 w-4 mr-2 relative z-10" />
                    <span className="relative z-10">{pt ? "QUERO OS MEUS 120 BEATS" : "QUERO MEUS 120 BEATS"}</span>
                  </a>
                </div>
                {/* Formas de pagamento e entrega, logo abaixo do CTA. */}
                <div className="mt-4 flex flex-wrap items-center justify-center gap-2" aria-label="Formas de pagamento e entrega">
                  {(pt ? ["Pagamento seguro via PayPal", "Acesso imediato"] : ["Pix", "Cartão", "Acesso imediato"]).map((t) => (
                    <span
                      key={t}
                      className="inline-flex items-center rounded-full border border-[#d4af37]/40 bg-white/[0.03] px-3 py-1 text-[11px] font-bold tracking-wide text-[#f0d78c]"
                    >
                      {t}
                    </span>
                  ))}
                </div>
                {pt && (
                  <p className="mt-3 text-center text-xs font-semibold text-white/80">
                    No checkout, escolhe PayPal para finalizar e receber na hora
                  </p>
                )}
                {/* Formas de pagamento conferidas no checkout 10258: so Pix
                    e cartao de credito, em ate 6x sem juros -- sem boleto e
                    sem debito. */}
                <div>
                  <div className="mx-auto mt-8 w-48 border-t border-dotted border-[#d9c98e]/50" aria-hidden="true" />
                  <p className="mt-4 text-xs text-[#d9c98e]">
                    Garantia estendida de 7 dias · Pagamento 100% seguro
                  </p>
                  <p className="mt-2 text-xs text-[#d9c98e]/80">
                    {pt ? "Pagamento via PayPal · Acesso imediato após a confirmação" : "Pix com aprovação imediata · Cartão em até 6x sem juros"}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-10 max-w-3xl mx-auto reveal">
            <div className="relative overflow-hidden rounded-3xl border border-[#d4af37]/50 bg-gradient-to-br from-[#1a1408] via-card/80 to-[#1a1408] p-6 md:p-10 shadow-[0_0_60px_-15px_rgba(212,175,55,0.4)]">
              <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_top_right,rgba(212,175,55,0.15),transparent_60%)]" />
              <div className="relative flex flex-col md:flex-row items-center gap-6 md:gap-8 text-center md:text-left">
                <img
                  src={garantia7Dias}
                  alt={pt ? "Selo dourado de garantia de 7 dias - satisfação garantida ou o teu dinheiro de volta" : "Selo dourado de garantia de 7 dias - satisfação garantida ou seu dinheiro de volta"}
                  className="w-36 h-36 md:w-44 md:h-44 flex-shrink-0 drop-shadow-[0_0_25px_rgba(212,175,55,0.5)]"
                  loading="lazy"
                  decoding="async"
                  width="176"
                  height="176"
                />
                <div className="flex-1 flex flex-col items-center md:items-start gap-3">
                  <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#d4af37]/15 border border-[#d4af37]/40 text-[#f0d78c] text-xs font-bold uppercase tracking-wider">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    Risco zero
                  </span>
                  <h3 className="text-2xl md:text-4xl font-black tracking-tight leading-tight">
                    Garantia estendida de <span className="text-[#f0d78c]">7 Dias</span>
                  </h3>
                  <p className="text-sm md:text-base text-muted-foreground max-w-lg">
                    {pt ? <>A tua compra é <span className="text-white font-semibold">100% protegida</span>. Se em até 7 dias não ficares satisfeito com a qualidade dos beats, devolvemos <span className="text-white font-semibold">todo o teu dinheiro</span> — sem perguntas, sem burocracia. O risco é todo nosso.</> : <>Sua compra é <span className="text-white font-semibold">100% protegida</span>. Se em até 7 dias você não ficar satisfeito com a qualidade dos beats, devolvemos <span className="text-white font-semibold">todo o seu dinheiro</span> — sem perguntas, sem burocracia. O risco é todo nosso.</>}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Como recebe */}
      <section className="py-10 md:py-14 bg-background border-t border-border/50">
        <div className={CONTAINER}>
          <div className="max-w-3xl mx-auto reveal">
            <h3 className="text-center text-2xl md:text-3xl font-black text-white">{pt ? "É assim que recebes" : "É assim que você recebe"}</h3>
            <p className="mt-2 text-center text-sm text-[#aaaaaa]">Prévia da pasta de entrega — o pack está em constante atualização: nasceu com 120 beats e hoje a pasta já tem 145. {pt ? "Quem compra recebe as atualizações futuras sem pagar outra vez." : "Quem compra recebe as atualizações futuras sem pagar de novo."}</p>
            <p className="mt-5 text-center text-sm font-bold text-primary">{pt ? "👆 Toca nas pastas para pré-visualizar" : "👆 Toque nas pastas para pré-visualizar"}</p>
            <div className="mt-6 rounded-2xl border border-border/60 bg-[#0a0a0a] p-4 md:p-6">
              {PASTAS_ENTREGA.map((f) => (
                <div key={f.nome} className="border-b border-border/40 last:border-b-0">
                  <button type="button" onClick={() => setPastaAberta(pastaAberta === f.nome ? null : f.nome)} className="flex w-full items-center gap-3 py-3 text-left" aria-expanded={pastaAberta === f.nome}>
                    <svg width="30" height="24" viewBox="0 0 30 24" aria-hidden="true" className="flex-shrink-0">
                      <path d="M2 4a2 2 0 0 1 2-2h7l3 3h12a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V4z" fill={f.cor} opacity="0.55" />
                      <path d="M2 8h26v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8z" fill={f.cor} />
                    </svg>
                    <span className="flex-1 font-bold text-white">{pt ? f.nome : f.nome.replace("BÓNUS", "BÔNUS")}</span>
                    <span className="rounded-full bg-white/10 px-2 py-0.5 text-xs font-bold text-white/80">{f.beats.length} {f.nome === "BÓNUS" ? "itens" : "beats"}</span>
                    <span className="text-primary" aria-hidden="true">{pastaAberta === f.nome ? "▾" : "▸"}</span>
                  </button>
                  {pastaAberta === f.nome && (
                    <div className="pb-3 pl-11">
                      {f.beats.map((b) => (
                        <div key={b} className="flex items-center gap-2 py-1.5 text-sm text-white/70">
                          <span aria-hidden="true">🔒</span><span>{b}</span>
                        </div>
                      ))}
                      <p className="mt-2 text-xs font-bold text-primary">{pt ? "🔒 Para ouvires e descarregares, garante o pack" : "🔒 Pra ouvir e baixar, garante o pack"}</p>
                    </div>
                  )}
                </div>
              ))}
              <div className="mt-4 flex items-center gap-3 rounded-xl border border-primary/40 bg-primary/10 px-4 py-3">
                <span className="text-lg" aria-hidden="true">📄</span>
                <span className="font-black text-primary">{pt ? "Contrato de licença assinado digitalmente" : "Contrato Licensa assinado (Assinar sua parte no Gov.br)"}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Licença de verdade */}
      <section className="py-10 md:py-14 bg-background border-t border-border/50">
        <div className={CONTAINER}>
          <div className="max-w-4xl mx-auto reveal">
            <div className="text-center mb-10">
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#2563EB]/10 border border-[#2563EB]/30 text-[#2563EB] text-xs font-bold uppercase tracking-wider">
                <FileCheck className="w-3.5 h-3.5" />
                {pt ? "100% Legal · Licença assinada" : "100% Legal · Assinado no Gov.br"}
              </span>
              <h2 className="mt-4 text-3xl md:text-5xl font-black tracking-tight text-white leading-tight">
                {pt ? "A Tua Música Merece uma " : "Sua Música Merece uma "}<span className="text-[#2563EB]" style={{ textShadow: "0 0 24px rgba(59,130,246,0.5)" }}>Licença de Verdade</span>
              </h2>
              <p className="mt-3 text-sm md:text-base text-muted-foreground max-w-xl mx-auto">
                {pt ? "Contrato de licença de uso de beat, assinado digitalmente — a prova real de que a tua música " : "Contrato de licença de uso de beat, assinado digitalmente via Gov.br — a prova real de que sua música "}<span className="text-white font-semibold">{pt ? "pode ir para todas as plataformas" : "pode ir pra todas as plataformas"}
                digitais</span>: Spotify, YouTube, TikTok, Deezer, Apple Music e qualquer outra, sem risco
                de bloqueio ou remoção por direitos autorais.
              </p>
            </div>

            <div className="relative mx-auto max-w-md md:max-w-lg">
              <div
                className="absolute inset-0 bg-[#2563EB]/40 blur-[90px] rounded-full scale-90 pointer-events-none"
                aria-hidden="true"
              />
              <button
                type="button"
                onClick={() => setLicenseZoomOpen(true)}
                className="group relative block w-full cursor-zoom-in rounded-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
                aria-label="Ampliar contrato de licença assinada"
              >
                <img
                  src={licencaAssinada}
                  alt={pt ? "Contrato de licença de uso de beat da Nova Realeza, assinado digitalmente — dados pessoais desfocados por segurança" : "Contrato de licença de uso de beat da Nova Realeza, assinado digitalmente via Gov.br — dados pessoais borrados por segurança"}
                  className="license-float relative w-full rounded-2xl border border-[#2563EB]/40 shadow-[0_0_60px_-10px_rgba(59,130,246,0.5)]"
                  loading="lazy"
                  decoding="async"
                  width="1200"
                  height="1377"
                />
                <span className="pointer-events-none absolute bottom-4 right-4 z-10 flex items-center gap-1.5 rounded-full bg-black/70 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-sm transition-opacity group-hover:bg-black/85">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-3.5 w-3.5"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/><path d="M11 8v6"/><path d="M8 11h6"/></svg>
                  Ampliar
                </span>
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="py-6 md:py-8 bg-background border-t border-border/50">
        <div className={CONTAINER}>
          {/* BLOCO 1 — Antes vs Depois */}
          <div className="text-center mb-14 reveal">
            <h2 className="text-4xl md:text-6xl font-black tracking-tight text-white leading-[1.05]">
              Pare de pegar beat no <span className="text-accent">YouTube</span>
              <br />
              {pt ? "são genéricos e não podes publicar nas plataformas" : "eles são genéricos e você não pode postar nas plataformas"}
            </h2>
            <div className="mx-auto mt-6 h-[3px] w-20 bg-accent rounded-full" />
          </div>

          <div className="grid md:grid-cols-[1fr_auto_1fr] gap-6 md:gap-6 items-center max-w-5xl mx-auto">
            {/* ANTES */}
            <div
              className="ba-card left rounded-lg p-6 md:p-8 border-l-4 border-l-destructive bg-[#0a0a0a] reveal reveal-left"
            >
              <div className="flex items-center gap-3 mb-6">
                <Skull className="h-6 w-6 text-destructive" />
                <h3 className="text-2xl font-black uppercase tracking-wide text-destructive">
                  Antes
                </h3>
              </div>
              <ul className="flex flex-col" style={{ gap: "14px" }}>
                {[
                  "Beat free que todo mundo já ouviu",
                  pt ? "Direitos de autor a bloquear o teu som" : "Direitos autorais bloqueando seu som",
                  "Beat de I.A. genérico, sem sentimento nenhum",
                  "Gastando tempo garimpando beat no YouTube",
                ].map((t, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-3 font-medium leading-snug"
                    style={{ fontSize: "15px", color: "#aaaaaa", animationDelay: `${300 + i * 100}ms` }}
                  >
                    <span className="text-destructive font-bold flex-shrink-0">❌</span>
                    <span>{t}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* DIVISOR CENTRAL */}
            <div className="flex items-center justify-center my-2 md:my-0">
              <svg
                width="60"
                height="60"
                viewBox="0 0 60 60"
                fill="none"
                aria-hidden="true"
                className="ba-x-svg"
              >
                {/* Traço 1: cima-esquerda → baixo-direita (rabiscado, irregular) */}
                <path
                  d="M10 9 Q 18 17, 24 24 T 38 38 Q 45 46, 51 52"
                  stroke="#ffffff"
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  fill="none"
                  className="ba-x-stroke ba-x-stroke-1"
                />
                {/* Traço 2: cima-direita → baixo-esquerda */}
                <path
                  d="M51 8 Q 43 17, 36 23 T 22 37 Q 14 45, 9 52"
                  stroke="#ffffff"
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  fill="none"
                  className="ba-x-stroke ba-x-stroke-2"
                />
              </svg>
            </div>

            {/* DEPOIS */}
            <div
              className="ba-card right rounded-lg p-6 md:p-8 border-l-4 border-l-primary bg-[#0a0a0a] reveal reveal-right"
            >
              <div className="flex items-center gap-3 mb-6">
                <Trophy className="h-6 w-6 text-primary" />
                <h3 className="text-2xl font-black uppercase tracking-wide text-primary">
                  Depois
                </h3>
              </div>
              <ul className="flex flex-col" style={{ gap: "14px" }}>
                {[
                  pt ? "Beats com identidade e originais, sem soar igual a toda a gente" : "Beats com identidade e originais, sem soar igual a todo mundo",
                  pt ? "100% royalty free — publica em todas as plataformas sem medo" : "100% royalty free — poste em todas plataformas sem medo",
                  "Feito na mão por produtor de verdade, zero I.A.",
                  pt ? "Grava quando quiseres, sem depender de ninguém" : "Grave quando quiser, sem depender de ninguém",
                ].map((t, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-3 font-medium leading-snug text-white"
                    style={{ fontSize: "15px", animationDelay: `${300 + i * 100}ms` }}
                  >
                    <span className="text-primary font-bold flex-shrink-0">✅</span>
                    <span>{t}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Avaliações */}
      <section id="avaliacoes" className="py-6 md:py-8 bg-card/30 border-y border-border/50 scroll-mt-20">
        <div className="container max-w-6xl mx-auto px-4 md:px-6">
          <div className="mb-8 flex flex-col items-center text-white">
            <span className="text-sm font-semibold">Veja as avaliações do pack</span>
            <ChevronDown className="hero-reviews-arrow h-5 w-5 mt-1" />
          </div>
          <div className="text-center mb-8 md:mb-12 reveal">
            <h2 className="text-4xl md:text-5xl font-black tracking-tight">Avaliações do pack</h2>
            <p className="mt-3 text-muted-foreground">{pt ? "O que quem já comprou está a dizer" : "O que quem já comprou está dizendo"}</p>
            <p className="mt-5 text-base md:text-lg text-white/90">
              <span className="font-black text-primary">7 anos</span> produzindo ·{" "}
              <span className="font-black text-primary">+120 artistas</span> atendidos ·{" "}
              <span className="font-black text-primary">zero I.A.</span>
            </p>
          </div>
          {proofImages.length > 0 ? (
            <div className="columns-1 sm:columns-2 lg:columns-3 gap-4">
              {proofImages.map((src, i) => (
                <div key={i} className="mb-4 break-inside-avoid">
                  <img
                    src={normalizeDirectUrl(src)}
                    alt={`Prova social ${i + 1}`}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-auto rounded-xl border border-border/60"
                  />
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {testimonials.map((t, i) => (
                  <Card key={i} className="p-6 border-border/60 bg-background flex flex-col">
                    <div className="flex gap-0.5 mb-4">
                      {[...Array(5)].map((_, j) => (
                        <Star key={j} className="h-4 w-4 fill-primary text-primary" />
                      ))}
                    </div>
                    <p className="text-sm leading-relaxed text-foreground/90 flex-1">{`"${t.text}"`}</p>
                    <div className="mt-5 pt-4 border-t border-border/60">
                      <div className="font-bold text-sm">{t.name}</div>
                      <div className="text-xs text-muted-foreground">{t.role}</div>
                    </div>
                  </Card>
              ))}
            </div>
          )}
        </div>
      </section>


      <section className="py-10 md:py-14 bg-background border-t border-border/50">
        <div className={CONTAINER}>
          <div className="mt-10 md:mt-12 max-w-3xl mx-auto reveal">
            <div
              className="rounded-2xl p-6 md:p-8 border border-primary/30 bg-[#0a0a0a] text-center"
              style={{ boxShadow: "0 10px 40px -10px hsl(var(--primary) / 0.25)" }}
            >
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-2 mb-6">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full bg-primary text-sm font-black text-black">1</span>
                  <span className="text-sm font-bold text-white">{pt ? "Pagas" : "Você paga"}</span>
                </div>
                <ChevronRight className="hidden sm:block h-4 w-4 flex-shrink-0 text-primary/70" aria-hidden="true" />
                <div className="flex items-center gap-2.5">
                  <span className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full bg-primary text-sm font-black text-black">2</span>
                  <span className="text-sm font-bold text-white">Recebe o link na hora</span>
                </div>
                <ChevronRight className="hidden sm:block h-4 w-4 flex-shrink-0 text-primary/70" aria-hidden="true" />
                <div className="flex items-center gap-2.5">
                  <span className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full bg-primary text-sm font-black text-black">3</span>
                  <span className="text-sm font-bold text-white">{pt ? "Descarrega e usa para sempre" : "Baixa e usa pra sempre"}</span>
                </div>
              </div>
              <span className="inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider bg-primary/10 text-primary border border-primary/30">
                <Zap className="h-3 w-3" />
                Entrega imediata
              </span>
              <h3 className="mt-4 text-2xl md:text-3xl font-black text-white leading-tight">
                {pt ? "Como vais receber os teus beats" : "Como você vai receber seus beats"}
              </h3>
              <p className="mt-3 text-sm md:text-base text-[#aaaaaa] max-w-xl mx-auto">
                {pt ? <>Logo após a confirmação do pagamento, recebes o acesso completo direto no teu <span className="text-white font-semibold">WhatsApp</span> e no teu <span className="text-white font-semibold">Gmail</span>. Sem espera, sem complicação.</> : <>Logo após a confirmação do pagamento, você recebe o acesso completo direto no seu <span className="text-white font-semibold">WhatsApp</span> e no seu <span className="text-white font-semibold">Gmail</span>. Sem espera, sem complicação.</>}
              </p>

              <div className="mt-7 grid sm:grid-cols-2 gap-4 max-w-xl mx-auto">
                <div className="relative rounded-xl p-4 border border-border/60 bg-background/40 text-left">
                  <span className="absolute top-3 right-3 rounded-full bg-primary px-2 py-0.5 text-[10px] font-black tracking-wider text-black">NA HORA</span>
                  <div className="flex items-center gap-3">
                    <span className="flex items-center justify-center h-11 w-11 rounded-full bg-[#25D366]/15 text-[#25D366] flex-shrink-0">
                      <MessageCircle className="h-5 w-5" />
                    </span>
                    <div>
                      <div className="text-white font-bold text-sm">WhatsApp</div>
                      <div className="text-xs text-[#d9c98e]">Link do Drive enviado na hora</div>
                    </div>
                  </div>
                  <div className="mt-3 rounded-lg rounded-tl-none border border-white/5 bg-[#0b141a] px-3 py-2">
                    <p className="text-xs text-white/90">{pt ? "O teu Pack 120 Beats chegou!" : "Seu Pack 120 Beats chegou!"}</p>
                    <p className="text-[11px] text-[#53bdeb]">drive.google.com · 120 beats em WAV</p>
                  </div>
                </div>
                <div className="relative rounded-xl p-4 border border-border/60 bg-background/40 text-left">
                  <span className="absolute top-3 right-3 rounded-full bg-primary px-2 py-0.5 text-[10px] font-black tracking-wider text-black">VITALÍCIO</span>
                  <div className="flex items-center gap-3">
                    <span className="flex items-center justify-center h-11 w-11 rounded-full bg-[#EA4335]/15 text-[#EA4335] flex-shrink-0">
                      <Mail className="h-5 w-5" />
                    </span>
                    <div>
                      <div className="text-white font-bold text-sm">Gmail</div>
                      <div className="text-xs text-[#d9c98e]">Acesso vitalício no e-mail</div>
                    </div>
                  </div>
                  <div className="mt-3 rounded-lg border border-white/5 bg-white/5 px-3 py-2">
                    <div className="flex items-center gap-2">
                      <span className="flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-[#EA4335] text-[10px] font-black text-white">N</span>
                      <p className="text-xs font-bold text-white">Nova Realeza</p>
                    </div>
                    <p className="mt-1 text-[11px] text-white/70">{pt ? "O teu acesso ao Pack 120 Beats" : "Seu acesso ao Pack 120 Beats"}</p>
                  </div>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
                <span className="rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">Acesso imediato</span>
                <span className="rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">Sem mensalidade</span>
                <span className="rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">{pt ? "Para sempre teu" : "Pra sempre seu"}</span>
              </div>
            </div>
          </div>

        </div>
      </section>

      <section className="page-end-bg relative overflow-hidden py-6 md:py-8 border-t border-border/50">
        {/* brilho azul suave no rodape: fecha a pagina no azul royal, espelhando o dourado do topo */}
        <div className="page-end-glow" aria-hidden="true" />
        <div className={`${CONTAINER} max-w-3xl`}>
          <h2 className="text-3xl md:text-4xl font-black tracking-tight text-center mb-10">
            Perguntas frequentes
          </h2>
          <Accordion type="single" collapsible className="w-full">
            {faqAtivo.map((item, i) => (
              <AccordionItem key={i} value={`item-${i}`}>
                <AccordionTrigger className="text-left font-semibold">
                  <span>{item.q}</span>
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground">
                  {item.a}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
          <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchemaAtivo) }} />
        </div>
      </section>

      <p className="py-8 text-center text-sm text-muted-foreground">{pt ? "Viste tudo" : "Você viu tudo"}</p>

      </main>

      {/* Só monta (e só baixa o chunk) depois que um beat é aberto */}
      {openBeatIndex !== null && (
        <Suspense fallback={null}>
          <BeatCarouselDialog
            beats={beats.slice(0, 12)}
            openIndex={openBeatIndex}
            onClose={() => { setOpenBeatIndex(null); pauseCurrent(); }}
            meta={BEAT_META}
          />
        </Suspense>
      )}

      <footer className="border-t border-border/50 bg-black px-4 pb-28 pt-10 text-center">
        <p className="text-lg font-black text-white">Nova Realeza <span className="text-primary">— São Paulo/SP</span></p>
        <p className="mt-3 text-sm text-white/80">Suporte: <a className="font-bold text-primary underline" href="https://wa.me/5511978768141" target="_blank" rel="noreferrer">WhatsApp</a> · <a className="font-bold text-primary underline" href="mailto:novarealezaprods@gmail.com">novarealezaprods@gmail.com</a> · <a className="font-bold text-primary underline" href="https://instagram.com/novarealezaprods" target="_blank" rel="noreferrer">@novarealezaprods</a></p>
        <p className="mt-3 text-sm font-bold text-white">Garantia estendida de 7 dias · Pagamento 100% seguro · Acesso imediato</p>
        <p className="mt-2 text-xs text-white/60">{pt ? "Pagamento via PayPal · Licença assinada digitalmente" : "Pix com aprovação imediata · Cartão em até 6x sem juros · Licença assinada via Gov.br"}</p>
        <p className="mt-5 text-xs text-white/50">Cléber Marques Ernandes Filho · CNPJ 51.800.800/0001-28</p>
      </footer>

      {showStickyCta && (
        <div className="sticky-cta-bar">
          <a
            href={checkoutUrlSupreme}
            onClick={() => anunciarCliqueDeCompra(preco, OFERTA_120)}
            className="sticky-cta-btn inline-flex items-center justify-center no-underline"
          >
            {pt ? "QUERO OS MEUS 120 BEATS · € 14,90" : "QUERO MEUS 120 BEATS · R$ 47,90"}
          </a>
        </div>
      )}



      {/* Botão flutuante de WhatsApp: só na LP de Portugal, canto
          inferior direito. Sobe quando a barra fixa de compra aparece
          pra nunca ficar por cima do botão de checkout. */}
      {pt && (
        <a
          href="https://wa.me/5511978768141?text=Salve!%20Vim%20da%20p%C3%A1gina%20do%20Pack%20120%20de%20Portugal%20(%E2%82%AC14%2C90)%20e%20quero%20saber%20mais."
          target="_blank"
          rel="noreferrer"
          aria-label="Falar no WhatsApp sobre o Pack 120"
          className={`fixed right-4 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] shadow-[0_10px_30px_rgba(37,211,102,0.45)] ring-2 ring-[#d4af37]/70 transition-all duration-300 hover:scale-105 active:scale-95 ${showStickyCta ? "bottom-28" : "bottom-5"}`}
          style={{ marginBottom: "env(safe-area-inset-bottom, 0px)" }}
        >
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" className="h-8 w-8 fill-white" aria-hidden="true"><path d="M16 3C9.4 3 4 8.3 4 14.9c0 2.6.8 5 2.3 7.1L4 29l7.2-2.3c1.5.8 3.1 1.2 4.8 1.2 6.6 0 12-5.3 12-11.9S22.6 3 16 3Zm0 21.8c-1.5 0-3-.4-4.3-1.2l-.3-.2-3.2 1 1-3.1-.2-.3c-.9-1.4-1.3-3-1.3-4.7C7.7 11.1 11.4 7.4 16 7.4s8.3 3.7 8.3 8.3-3.7 9.1-8.3 9.1Zm4.6-6.2c-.3-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1-.2.3-.7.8-.8 1-.1.2-.3.2-.5.1-.3-.1-1.1-.4-2-1.3-.8-.7-1.3-1.5-1.4-1.8-.1-.3 0-.4.1-.6l.4-.5c.1-.2.2-.3.3-.5.1-.2 0-.4 0-.5l-.8-1.9c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.5.1-.7.3-.2.3-.9.9-.9 2.2s.9 2.5 1.1 2.7c.1.2 1.9 2.9 4.6 4 .6.3 1.1.4 1.5.6.6.2 1.2.2 1.6.1.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.2-.2-.5-.3Z"/></svg>
        </a>
      )}

      {/* Promoção de Réveillon (temporário): abre no clique em todas as prévias
          distinta, uma vez por sessão. Preço R$ 29,90 confirmado. */}
      {!pt && <ChristmasGiftPopup open={giftOpen} onClose={() => setGiftOpen(false)} />}

      {licenseZoomOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Contrato de licença assinada, ampliado"
          onClick={() => setLicenseZoomOpen(false)}
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 cursor-zoom-out animate-in fade-in duration-200"
          style={{ background: "rgba(0,0,0,0.92)" }}
        >
          <button
            type="button"
            onClick={() => setLicenseZoomOpen(false)}
            aria-label="Fechar"
            className="absolute top-4 right-4 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 transition"
          >
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
          </button>
          <img
            src={licencaAssinada}
            alt={pt ? "Contrato de licença de uso de beat da Nova Realeza, assinado digitalmente — dados pessoais desfocados por segurança" : "Contrato de licença de uso de beat da Nova Realeza, assinado digitalmente via Gov.br — dados pessoais borrados por segurança"}
            className="max-h-[90vh] max-w-[92vw] rounded-xl object-contain shadow-[0_0_80px_-10px_rgba(59,130,246,0.4)]"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}

    </div>
  );
}

