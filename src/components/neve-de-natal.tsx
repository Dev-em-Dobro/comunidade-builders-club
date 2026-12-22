"use client";

import { useEffect, useRef, useState } from "react";
import {
  NEVE_DURACAO_MS,
  NEVE_STORAGE_KEY,
  deveNevar,
  diaDaNeve,
  opacidadeDaNeve,
} from "@/lib/natal/neve";
import { readDocumentTheme } from "@/lib/theme";

type Floco = {
  x: number;
  y: number;
  raio: number;
  queda: number;
  balanco: number;
  fase: number;
  giro: number;
  opacidade: number;
};

const COR = { light: "#6b9ac4", dark: "#ffffff" } as const;
const LARGURA_CELULAR = 768;
/** Acima deste raio o floco é desenhado com seis pontas; abaixo, é um ponto. */
const RAIO_COM_PONTAS = 4.5;

function lerUltimoDia(): string | null {
  try {
    return localStorage.getItem(NEVE_STORAGE_KEY);
  } catch {
    return null;
  }
}

function guardarDia(dia: string) {
  try {
    localStorage.setItem(NEVE_STORAGE_KEY, dia);
  } catch {
    /* ignore */
  }
}

/** Um em cada quatro é grande. Todos nascem acima da tela, em alturas diferentes. */
function criarFloco(indice: number, largura: number, altura: number): Floco {
  const raio =
    indice % 4 === 0 ? 5 + Math.random() * 4 : 1.5 + Math.random() * 2;
  return {
    x: Math.random() * largura,
    y: -10 - Math.random() * altura * 0.7,
    raio,
    queda: 35 + raio * 7 + Math.random() * 20,
    balanco: 10 + Math.random() * 20,
    fase: Math.random() * Math.PI * 2,
    giro: (Math.random() - 0.5) * 1.2,
    opacidade: 0.55 + Math.random() * 0.4,
  };
}

function desenharFloco(
  ctx: CanvasRenderingContext2D,
  floco: Floco,
  segundos: number,
) {
  const { raio } = floco;
  ctx.save();
  ctx.translate(
    floco.x + Math.sin(segundos * 0.8 + floco.fase) * floco.balanco,
    floco.y,
  );
  ctx.beginPath();
  if (raio < RAIO_COM_PONTAS) {
    ctx.arc(0, 0, raio, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.rotate(floco.fase + segundos * floco.giro);
    for (let ponta = 0; ponta < 6; ponta++) {
      ctx.rotate(Math.PI / 3);
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -raio);
      ctx.moveTo(-raio * 0.3, -raio * 0.9);
      ctx.lineTo(0, -raio * 0.6);
      ctx.lineTo(raio * 0.3, -raio * 0.9);
    }
    ctx.stroke();
  }
  ctx.restore();
}

/** F165 — neve por 30 segundos, uma vez por dia, até o Natal. */
export function NeveDeNatal() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [nevando, setNevando] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const forcar =
      new URLSearchParams(window.location.search).get("neve") === "1";
    setNevando(
      deveNevar({ agora: new Date(), ultimoDia: lerUltimoDia(), forcar }),
    );
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!nevando || !canvas || !ctx) return;

    let largura = 0;
    let altura = 0;
    const ajustarTamanho = () => {
      const escala = Math.min(window.devicePixelRatio || 1, 2);
      largura = window.innerWidth;
      altura = window.innerHeight;
      canvas.width = largura * escala;
      canvas.height = altura * escala;
      ctx.setTransform(escala, 0, 0, escala, 0, 0);
    };
    ajustarTamanho();
    window.addEventListener("resize", ajustarTamanho);

    const flocos = Array.from(
      { length: largura < LARGURA_CELULAR ? 45 : 120 },
      (_, indice) => criarFloco(indice, largura, altura),
    );

    let quadro = 0;
    let anterior: number | null = null;
    let decorrido = 0;

    const animar = (agora: number) => {
      // Só conta como vista quando o primeiro quadro aparece de fato.
      if (anterior === null) guardarDia(diaDaNeve(new Date()));
      // O teto evita o salto dos flocos quando a aba volta do segundo plano.
      const passo = anterior === null ? 0 : Math.min(agora - anterior, 100);
      anterior = agora;
      decorrido += passo;
      if (decorrido >= NEVE_DURACAO_MS) {
        setNevando(false);
        return;
      }

      const cor = COR[readDocumentTheme()];
      const opacidade = opacidadeDaNeve(decorrido);
      ctx.clearRect(0, 0, largura, altura);
      ctx.fillStyle = cor;
      ctx.strokeStyle = cor;
      ctx.lineWidth = 1.3;
      ctx.lineCap = "round";
      for (const floco of flocos) {
        floco.y += (floco.queda * passo) / 1000;
        if (floco.y > altura + 10) {
          floco.y = -10;
          floco.x = Math.random() * largura;
        }
        ctx.globalAlpha = floco.opacidade * opacidade;
        desenharFloco(ctx, floco, decorrido / 1000);
      }
      quadro = requestAnimationFrame(animar);
    };
    quadro = requestAnimationFrame(animar);

    return () => {
      cancelAnimationFrame(quadro);
      window.removeEventListener("resize", ajustarTamanho);
    };
  }, [nevando]);

  if (!nevando) return null;

  // z-[45]: acima do menu (z-40), abaixo do post aberto e dos modais (z-50+).
  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className="pointer-events-none fixed inset-0 z-[45] h-full w-full"
    />
  );
}
