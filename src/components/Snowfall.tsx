// Neve caindo (Natal, temporario): camada fixa de flocos ATRAS de todo o
// conteudo (z-index 0; o <main> e os elementos fixos ficam por cima), sem
// video e sem peso — so transform/opacity, que a GPU compoe sozinha. O
// floco usa a textura do floco azul que o Cleber mandou, reduzida pra
// 64px e embutida em base64 webp no CSS (a original de 256px pesava
// 62KB no CSS), nao bolinha
// branca.
// Os flocos sao deterministicos (nada de Math.random no render), com delay
// negativo pra neve ja estar caindo quando a pagina abre.
// Remover junto com o gorro do leao quando o Natal passar.
import { useMemo } from "react";

type Flake = {
  left: number;
  size: number;
  duration: number;
  delay: number;
  opacity: number;
  drift: number;
  rotate: number;
};

function flake(i: number): Flake {
  // pseudo-aleatorio deterministico a partir do indice
  const r = (n: number) => {
    const x = Math.sin(i * 127.1 + n * 311.7) * 43758.5453;
    return x - Math.floor(x);
  };
  return {
    left: r(1) * 100,
    size: 12 + r(2) * 20, // 12–32px: a textura do floco precisa de tamanho pra ler
    duration: 8 + r(3) * 8, // 8–16s de queda
    delay: -r(4) * 16, // -16–0s: ja caindo ao abrir
    opacity: 0.35 + r(5) * 0.55,
    drift: (r(6) - 0.5) * 60, // -30–30px de desvio lateral
    rotate: Math.round(r(7) * 360), // cada floco cai com um angulo diferente
  };
}

// Faísca dourada de Réveillon (LP brasileira, temporário): mesma camada
// leve da neve, mas partículas douradas pequenas caindo devagar, cara de
// fogos da virada sem pesar nem cobrir o conteúdo. Portugal segue com a
// neve acima, intacta.
export function GoldenSparkles() {
  const sparks = useMemo(
    () =>
      Array.from({ length: 28 }, (_, i) => {
        const f = flake(i + 100);
        return {
          left: f.left,
          size: 3 + (f.size - 12) / 5, // 3–7px: ponto de luz, não confete
          duration: 10 + (f.duration - 8) * 1.5, // queda mais lenta que a neve
          delay: f.delay,
          opacity: 0.25 + f.opacity * 0.55,
          drift: f.drift,
        };
      }),
    []
  );
  return (
    <div className="gold-sparkles" aria-hidden="true">
      {sparks.map((s, i) => (
        <span
          key={i}
          className="gold-spark"
          style={{
            left: `${s.left}%`,
            width: s.size,
            height: s.size,
            opacity: s.opacity,
            animationDuration: `${s.duration}s`,
            animationDelay: `${s.delay}s`,
            // @ts-expect-error variavel CSS customizada
            "--snow-drift": `${s.drift}px`,
          }}
        />
      ))}
    </div>
  );
}

export function Snowfall() {
  const flakes = useMemo(() => Array.from({ length: 36 }, (_, i) => flake(i)), []);
  return (
    <div className="snowfall" aria-hidden="true">
      {flakes.map((f, i) => (
        <span
          key={i}
          className="snowflake"
          style={{
            left: `${f.left}%`,
            width: f.size,
            height: f.size,
            opacity: f.opacity,
            animationDuration: `${f.duration}s`,
            animationDelay: `${f.delay}s`,
            // @ts-expect-error variavel CSS customizada
            "--snow-drift": `${f.drift}px`,
            // @ts-expect-error variavel CSS customizada
            "--snow-rotate": `${f.rotate}deg`,
          }}
        />
      ))}
    </div>
  );
}
