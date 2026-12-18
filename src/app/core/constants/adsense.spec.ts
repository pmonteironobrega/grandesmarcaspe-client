import { listagemAdCount } from './adsense';

describe('listagemAdCount', () => {
  it('shows no ads on near-empty pages and grows with the content', () => {
    expect([0, 1, 3, 4, 8, 12, 19, 20, 50].map(listagemAdCount)).toEqual([0, 0, 0, 1, 2, 3, 4, 5, 5]);
  });
});
