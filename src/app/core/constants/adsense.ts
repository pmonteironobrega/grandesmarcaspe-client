import { LISTAGEM_MIN_EMPRESAS } from './catalog';

/** Fixed AdSense units. Automatic ads are not used. */
export const ADSENSE_SLOTS = {
  /** Guiadosestadoshome2 — home, under the Mais Acessados heading, 468x60 */
  homeBanner: '1602418455',
  /** GrandesMarcasPE_Home_01 — home, before Mais Acessados, horizontal */
  home01: '8685641276',
  /** GrandesMarcasPE_Home_02 — home, between Mais Acessados (after the 3rd) */
  home02: '1618951309',
  /** GrandesMarcasPE_Home_03 — home, after Mais Acessados */
  home03: '1120257853',
  /** GrandesMarcasPE_Home_04 — home, after Anuncie seu negócio */
  home04: '3882026256',
  /** Home 3 Rodapé — home, before Categorias mais populares, responsive */
  homeRodape: '2051495917',
  /** GuiadosEstadoscategorias — listings (lugares, busca), 320x100 */
  categorias: '5893017257',
  /** GrandesMarcasPE_Categorias_01 — /c/, above the list, horizontal */
  categorias01: '6492004034',
  /** GrandesMarcasPE_Categorias_02 — /c/, after the 3rd company */
  categorias02: '4412635600',
  /** GrandesMarcasPE_Categorias_03 — /c/, after the 7th company */
  categorias03: '5021728430',
  /** GrandesMarcasPE_Categorias_04 — /c/, below pagination */
  categorias04: '3618428684',
  /** GrandesMarcasPE_Categorias_05 — /c/, after Categorias mais populares */
  categorias05: '6324483072',
  /** Guiadosestados_lugares_300x600 — detail page, after Veja também */
  lugares: '6754128851',
  /** GrandesMarcasPE_detalhes_001 — detail page, top, responsive */
  detalhesTopo: '4181791664',
  /** GrandesMarcasPE_detalhes_2 — detail page, below the map, responsive */
  detalhesMapa: '9718911578',
} as const;

/** One ad per 4 companies on the page, so ads never outnumber the content. `/c/` has 5 units. */
export function listagemAdCount(empresas: number): number {
  return Math.min(5, Math.floor(empresas / LISTAGEM_MIN_EMPRESAS));
}
