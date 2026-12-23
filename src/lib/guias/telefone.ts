/**
 * F162 4j — WhatsApp da pop-up com escolha de país. Puro (sem Next/Prisma):
 * a pop-up e a server action usam a mesma regra.
 *
 * `exemplo` é o número sem DDI; os espaços dele definem como o campo agrupa.
 * `min`/`max` contam os dígitos do celular sem DDI e sem o zero de discagem.
 */
export type Pais = {
  id: string;
  nome: string;
  bandeira: string;
  ddi: string;
  exemplo: string;
  min: number;
  max: number;
};

function p(
  id: string,
  nome: string,
  ddi: string,
  exemplo: string,
  min = exemplo.replace(/\D/g, "").length,
  max = min,
): Pais {
  const bandeira = [...id]
    .map((l) => String.fromCodePoint(0x1f1e6 + l.charCodeAt(0) - 65))
    .join("");
  return { id, nome, bandeira, ddi, exemplo, min, max };
}

export const BRASIL = p("BR", "Brasil", "55", "51 98354-8727", 10, 11);

/** País fora da lista: a pessoa digita o DDI junto do número. */
export const OUTRO_PAIS: Pais = {
  id: "OUTRO",
  nome: "Outro país (digite com o DDI)",
  bandeira: "🌐",
  ddi: "",
  exemplo: "DDI + número",
  min: 8,
  max: 15,
};

export const GRUPOS_PAISES: readonly { nome: string; paises: readonly Pais[] }[] = [
  {
    nome: "Língua portuguesa",
    paises: [
      BRASIL,
      p("AO", "Angola", "244", "923 123 456"),
      p("CV", "Cabo Verde", "238", "991 12 34"),
      p("GW", "Guiné-Bissau", "245", "955 012 345"),
      p("MZ", "Moçambique", "258", "84 123 4567"),
      p("PT", "Portugal", "351", "912 345 678"),
      p("ST", "São Tomé e Príncipe", "239", "981 2345"),
      p("TL", "Timor-Leste", "670", "7721 2345"),
    ],
  },
  {
    nome: "América Latina",
    paises: [
      // 10 dígitos ou 11 com o 9 do celular (ver `normalizarTelefone`).
      p("AR", "Argentina", "54", "11 2345 6789", 10, 11),
      p("BO", "Bolívia", "591", "7123 4567"),
      p("CL", "Chile", "56", "9 6123 4567"),
      p("CO", "Colômbia", "57", "321 123 4567"),
      p("CR", "Costa Rica", "506", "8312 3456"),
      p("CU", "Cuba", "53", "5123 4567"),
      p("EC", "Equador", "593", "99 123 4567"),
      p("SV", "El Salvador", "503", "7012 3456"),
      p("GT", "Guatemala", "502", "5123 4567"),
      p("HT", "Haiti", "509", "3410 1234"),
      p("HN", "Honduras", "504", "9123 4567"),
      p("MX", "México", "52", "55 1234 5678"),
      p("NI", "Nicarágua", "505", "8123 4567"),
      p("PA", "Panamá", "507", "6123 4567"),
      p("PY", "Paraguai", "595", "961 456 789"),
      p("PE", "Peru", "51", "912 345 678"),
      p("PR", "Porto Rico", "1", "787 234 5678"),
      p("DO", "República Dominicana", "1", "809 234 5678"),
      p("UY", "Uruguai", "598", "94 231 234"),
      p("VE", "Venezuela", "58", "412 123 4567"),
    ],
  },
  {
    nome: "América do Norte",
    paises: [
      p("CA", "Canadá", "1", "416 234 5678"),
      p("US", "Estados Unidos", "1", "305 234 5678"),
    ],
  },
  {
    nome: "Europa",
    paises: [
      p("DE", "Alemanha", "49", "151 23456789", 10, 11),
      p("AT", "Áustria", "43", "664 123456", 9, 12),
      p("BE", "Bélgica", "32", "470 12 34 56"),
      p("DK", "Dinamarca", "45", "32 12 34 56"),
      p("ES", "Espanha", "34", "612 34 56 78"),
      p("FR", "França", "33", "6 12 34 56 78"),
      p("NL", "Holanda", "31", "6 12345678"),
      p("IE", "Irlanda", "353", "85 012 3456"),
      p("IT", "Itália", "39", "312 345 6789", 9, 10),
      p("LU", "Luxemburgo", "352", "628 123 456"),
      p("NO", "Noruega", "47", "406 12 345"),
      p("PL", "Polônia", "48", "512 345 678"),
      p("GB", "Reino Unido", "44", "7400 123456"),
      p("SE", "Suécia", "46", "70 123 45 67"),
      p("CH", "Suíça", "41", "78 123 45 67"),
    ],
  },
  {
    nome: "Ásia, Oceania e África",
    paises: [
      p("ZA", "África do Sul", "27", "71 123 4567"),
      p("AU", "Austrália", "61", "412 345 678"),
      p("CN", "China", "86", "131 2345 6789"),
      p("KR", "Coreia do Sul", "82", "10 2000 0000", 9, 10),
      p("AE", "Emirados Árabes", "971", "50 123 4567"),
      p("IN", "Índia", "91", "81234 56789"),
      p("IL", "Israel", "972", "50 234 5678"),
      p("JP", "Japão", "81", "90 1234 5678"),
      p("NZ", "Nova Zelândia", "64", "21 123 4567", 8, 10),
    ],
  },
  { nome: "Outros", paises: [OUTRO_PAIS] },
];

export const PAISES: readonly Pais[] = GRUPOS_PAISES.flatMap((g) => g.paises);

export function paisPorId(id: string): Pais {
  return PAISES.find((x) => x.id === id) ?? BRASIL;
}

/** País dono do DDI no começo dos dígitos. Nenhum DDI é prefixo de outro. */
function paisDoDdi(digitos: string): Pais | undefined {
  if (digitos.startsWith("1")) return paisPorId("US");
  return PAISES.find((x) => x.ddi && digitos.startsWith(x.ddi));
}

/** Tira o zero de discagem nacional (090..., 07...). Na Itália ele faz parte. */
function semZero(d: string, pais: Pais): string {
  return pais.id === "IT" ? d : d.replace(/^0+/, "");
}

/**
 * O que a pessoa digitou ou colou → país + dígitos sem DDI. Número com "+" (ou
 * preenchido pelo celular) troca o país sozinho.
 */
export function lerWhatsapp(
  valor: string,
  atual: Pais,
): { pais: Pais; digitos: string } {
  let d = valor.replace(/\D/g, "");
  let pais = atual;
  if (valor.trim().startsWith("+") && d) {
    if (!atual.ddi || !d.startsWith(atual.ddi)) pais = paisDoDdi(d) ?? OUTRO_PAIS;
    d = d.slice(pais.ddi.length);
  }
  d = semZero(d, pais);
  // Colou ou digitou o DDI sem o "+".
  if (pais.ddi && d.length > pais.max && d.startsWith(pais.ddi)) {
    d = semZero(d.slice(pais.ddi.length), pais);
  }
  return { pais, digitos: d.slice(0, pais.max) };
}

/** Número sem DDI, agrupado: "51 98354-8727", "84 123 4567". */
export function formatarWhatsapp(digitos: string, pais: Pais): string {
  if (pais === OUTRO_PAIS) return digitos;
  if (pais === BRASIL) {
    const resto = digitos.slice(2);
    if (!resto) return digitos;
    const numero =
      resto.length > 4 ? `${resto.slice(0, -4)}-${resto.slice(-4)}` : resto;
    return `${digitos.slice(0, 2)} ${numero}`;
  }
  const grupos = pais.exemplo.split(" ").map((g) => g.length);
  const partes: string[] = [];
  let i = 0;
  grupos.forEach((n, k) => {
    const fim = k === grupos.length - 1 ? digitos.length : i + n;
    if (i < digitos.length) partes.push(digitos.slice(i, fim));
    i = fim;
  });
  return partes.join(" ");
}

export function erroWhatsapp(pais: Pais): string {
  if (pais === BRASIL) return "Só números, com DDD. Ex.: 51983548727";
  if (pais === OUTRO_PAIS) return "Digite o DDI do seu país e o número, só números";
  return `Confere o número (${pais.nome}). Ex.: ${pais.exemplo}`;
}

function normalizarBrasil(raw: string): string | null {
  let d = raw.replace(/\D/g, "");
  if (d.length === 12 || d.length === 13) {
    if (!d.startsWith("55")) return null;
    d = d.slice(2);
  }
  if (d.length !== 10 && d.length !== 11) return null;
  if (d.startsWith("0")) return null;
  if (d.length === 11 && d[2] !== "9") return null;
  return `55${d}`;
}

/**
 * Telefone → só dígitos com DDI, pronto para o wa.me.
 * Sem "+" é brasileiro ("(11) 91234-5678", "5511912345678"); com "+" o DDI diz
 * o país, e DDI fora da lista passa com 8 a 15 dígitos (limite do E.164).
 */
export function normalizarTelefone(raw: string): string | null {
  const d = raw.replace(/\D/g, "");
  if (!raw.trim().startsWith("+") || d.startsWith("55")) return normalizarBrasil(raw);
  const pais = paisDoDdi(d);
  if (!pais) return /^[1-9]\d{7,14}$/.test(d) ? d : null;
  let n = semZero(d.slice(pais.ddi.length), pais);
  if (n.length < pais.min || n.length > pais.max) return null;
  if (pais.id === "AR") {
    // Celular argentino no WhatsApp leva o 9 depois do 54.
    if (n.length === 10) n = `9${n}`;
    else if (!n.startsWith("9")) return null;
  }
  return pais.ddi + n;
}
