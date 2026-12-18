export const CONTATO_EMAIL = 'contato@grandesmarcaspe.com.br';

export interface ContatoCampo {
  label: string;
  valor: string;
}

/** `Label: valor` per line. Empty fields are left out. */
export function buildContatoCorpo(campos: ContatoCampo[]): string {
  return campos
    .map(({ label, valor }) => ({ label, valor: valor.trim() }))
    .filter(({ valor }) => valor)
    .map(({ label, valor }) => `${label}: ${valor}`)
    .join('\r\n');
}

export function buildContatoMailto(assunto: string, corpo: string): string {
  return `mailto:${CONTATO_EMAIL}?subject=${encodeURIComponent(assunto)}&body=${encodeURIComponent(corpo)}`;
}
