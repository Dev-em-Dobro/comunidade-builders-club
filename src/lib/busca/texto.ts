// F152 — normalização de texto em português para o índice e a pesquisa.
// Puro (sem banco, sem Next): o mesmo código prepara a ficha e a frase do
// aluno, então os dois lados sempre casam do mesmo jeito.

/** Palavras que não ajudam a achar aula. "não" fica: muda o sentido da dor. */
const STOPWORDS = new Set(
  `a o e de da do das dos em no na nos nas um uma uns umas para pra pro pras pros
  por pelo pela pelos pelas com sem que se ao aos as os ou mas como mais menos
  muito muita muitos muitas ja so tambem ate entre depois antes isso isto
  aquilo esse essa esses essas este esta estes estas aquele aquela eu tu ele
  ela nos vos eles elas voce voces me te lhe lhes meu minha meus minhas teu tua
  seu sua seus suas nosso nossa dele dela deles delas qual quais quando onde
  quem cada todo toda todos todas algum alguma outro outra sobre ser sou e era
  foi sao estou estava estamos estao ter tenho tem tinha temos ha fazer faco
  faz quero queria posso pode consigo conseguir ficar fica vai vou estar
  coisa coisas jeito forma algo aqui ali la agora hoje sempre nunca bem ainda
  caso porque pois entao tipo`
    .split(/\s+/)
    .filter(Boolean),
);

/** minúsculas, sem acento, só letras/números separados por espaço. */
export function normalizar(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

const SUFIXOS = [
  "amentos",
  "imentos",
  "amento",
  "imento",
  "adoras",
  "adores",
  "adora",
  "ador",
  "agens",
  "agem",
  "acoes",
  "icoes",
  "acao",
  "icao",
  "ucao",
  "mente",
  "ando",
  "endo",
  "indo",
  "ados",
  "adas",
  "idos",
  "idas",
  "ado",
  "ada",
  "ido",
  "ida",
  "ar",
  "er",
  "ir",
];

function tirarPlural(p: string): string {
  if (p.length <= 3 || !p.endsWith("s")) return p;
  if (p.endsWith("oes") || p.endsWith("aes")) return `${p.slice(0, -3)}ao`;
  if (p.endsWith("ais")) return `${p.slice(0, -3)}al`;
  if (p.endsWith("eis")) return `${p.slice(0, -3)}el`;
  if (p.endsWith("ois")) return `${p.slice(0, -3)}ol`;
  if (p.endsWith("ns")) return `${p.slice(0, -2)}m`;
  if (/(r|z)es$/.test(p)) return p.slice(0, -2);
  return p.slice(0, -1);
}

/**
 * Stem leve (não é um RSLP completo): tira plural, um sufixo verbal/nominal
 * e a vogal final. Basta para `dormindo`/`dormir` → `dorm`,
 * `vendas`/`vender` → `vend`, `clientes` → `client`. O que não conflui
 * aqui casa por prefixo no ranking.
 */
export function stem(palavra: string): string {
  let p = tirarPlural(palavra);
  for (const s of SUFIXOS) {
    if (p.endsWith(s) && p.length - s.length >= 3) {
      p = p.slice(0, -s.length);
      break;
    }
  }
  if (p.length > 4 && /[aeo]$/.test(p)) p = p.slice(0, -1);
  return p;
}

/** Texto livre → termos (stems) sem stopwords, na ordem em que aparecem. */
export function termos(texto: string): string[] {
  const out: string[] = [];
  for (const palavra of normalizar(texto).split(" ")) {
    if (!palavra || STOPWORDS.has(palavra)) continue;
    if (palavra.length < 2 && !/\d/.test(palavra)) continue;
    out.push(stem(palavra));
  }
  return out;
}

/** Distância de edição (Levenshtein) com corte: para cedo se passar de `max`. */
export function distancia(a: string, b: string, max = 2): number {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let ant = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const atual = [i];
    let menor = i;
    for (let j = 1; j <= b.length; j++) {
      const custo = a[i - 1] === b[j - 1] ? 0 : 1;
      const v = Math.min((ant[j] ?? 0) + 1, (atual[j - 1] ?? 0) + 1, (ant[j - 1] ?? 0) + custo);
      atual.push(v);
      if (v < menor) menor = v;
    }
    if (menor > max) return max + 1;
    ant = atual;
  }
  return ant[b.length] ?? max + 1;
}
