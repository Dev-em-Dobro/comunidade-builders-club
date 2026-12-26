/** F162 4m — primeiro nome de quem se cadastrou, dentro do guia. */

const NOMES_DE_TESTE = /^(test(e|ando|er)?|asdf\w*|qwer\w*|abc|xxx+|nome|admin|fulan[oa])$/i;

/**
 * Primeiro nome pronto para aparecer no guia, ou `null` se não parecer nome de
 * gente. Só passam letras, hífen e apóstrofo: o texto vai para dentro do HTML.
 */
export function primeiroNome(nome: string | null | undefined): string | null {
  const primeiro = (nome ?? "").normalize("NFC").trim().split(/\s+/)[0] ?? "";
  if (!/^\p{L}+(?:['’-]\p{L}+)*$/u.test(primeiro)) return null;
  if (primeiro.length < 2 || primeiro.length > 14) return null;
  if (NOMES_DE_TESTE.test(primeiro) || /(\p{L})\1\1/iu.test(primeiro)) return null;
  // Quem misturou maiúscula e minúscula sabe como o nome é (ex.: "DeAndre").
  if (primeiro !== primeiro.toLowerCase() && primeiro !== primeiro.toUpperCase()) return primeiro;
  return primeiro
    .toLocaleLowerCase("pt-BR")
    .replace(
      /(^|['’-])(\p{L})/gu,
      (_, antes: string, letra: string) => antes + letra.toLocaleUpperCase("pt-BR"),
    );
}

const TRECHOS: Record<string, (nome: string) => string> = {
  capa: (nome) => `<div class="para">Preparado para <b>${nome}</b></div>`,
  abertura: (nome) => `${nome}, leia isto primeiro`,
  exercicio: (nome) => `${nome}, agora é com você`,
};

/** Troca os trechos `<!--nome:x-->…<!--/nome-->`; sem nome válido, fica o texto padrão. */
export function porNomeNoGuia(html: string, nome: string | null | undefined): string {
  const primeiro = primeiroNome(nome);
  if (!primeiro) return html;
  return html.replace(/<!--nome:(\w+)-->[\s\S]*?<!--\/nome-->/g, (todo, trecho: string) => {
    const texto = TRECHOS[trecho];
    return texto ? texto(primeiro) : todo;
  });
}
