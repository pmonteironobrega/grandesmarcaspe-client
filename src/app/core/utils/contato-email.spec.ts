import { buildContatoCorpo, buildContatoMailto, CONTATO_EMAIL } from './contato-email';

describe('contato e-mail', () => {
  it('lists only the filled fields', () => {
    expect(
      buildContatoCorpo([
        { label: 'Nome', valor: ' Ana ' },
        { label: 'Telefone', valor: '  ' },
        { label: 'Mensagem', valor: 'Olá' },
      ]),
    ).toBe('Nome: Ana\r\nMensagem: Olá');
  });

  it('encodes values so they cannot add mailto parameters', () => {
    const url = buildContatoMailto('Pães & Cia', 'a&bcc=x@y.com\r\nfim');

    expect(url.startsWith(`mailto:${CONTATO_EMAIL}?subject=`)).toBeTrue();
    expect(url).not.toContain('&bcc=');
    const params = new URLSearchParams(url.split('?')[1]);
    expect(params.get('subject')).toBe('Pães & Cia');
    expect(params.get('body')).toBe('a&bcc=x@y.com\r\nfim');
  });
});
