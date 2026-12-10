// Neve caindo (Natal, temporario): camada fixa de flocos sobre o fundo
// preto, sem video e sem peso — so transform/opacity, que a GPU compoe
// sozinha. Os flocos sao deterministicos (nada de Math.random no render),
// com delay negativo pra neve ja estar caindo quando a pagina abre.
// Remover junto com o gorro do leao quando o Natal passar.
import { useMemo } from "react";

type Flake = {
  left: number;
  size: number;
  duration: number;
  delay: number;
  opacity: number;
  drift: number;
};

function flake(i: number): Flake {
  // pseudo-aleatorio deterministico a partir do indice
  const r = (n: number) => {
    const x = Math.sin(i * 127.1 + n * 311.7) * 43758.5453;
    return x - Math.floor(x);
  };
  return {
    left: r(1) * 100,
    size: 3 + r(2) * 5, // 3–8px
    duration: 8 + r(3) * 8, // 8–16s de queda
    delay: -r(4) * 16, // -16–0s: ja caindo ao abrir
    opacity: 0.35 + r(5) * 0.55,
    drift: (r(6) - 0.5) * 60, // -30–30px de desvio lateral
  };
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
          }}
        />
      ))}
    </div>
  );
}
