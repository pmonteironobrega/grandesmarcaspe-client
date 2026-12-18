import type { PageSeo } from '../services/seo.service';
import { SITE_TITLE_BRAND } from './cliente-page-title';

export const HOME_TITLE = `${SITE_TITLE_BRAND} | Guia de Empresas e Profissionais`;
export const HOME_H1 = 'Grandes Marcas PE: guia de empresas e profissionais';
export const HOME_DESCRIPTION =
  'Encontre empresas e profissionais por categoria, cidade ou bairro. Consulte endereços, telefones, mapas e avaliações.';

export function buildHomeSeo(siteUrl: string): PageSeo {
  const base = siteUrl.replace(/\/$/, '');
  const home = `${base}/`;

  return {
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
    canonicalUrl: home,
    jsonLd: [
      {
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        '@id': `${home}#website`,
        name: SITE_TITLE_BRAND,
        alternateName: ['Grandes Marcas PE', 'GrandesMarcasPE.com.br'],
        url: home,
        inLanguage: 'pt-BR',
        publisher: { '@id': `${home}#organization` },
      },
      {
        '@context': 'https://schema.org',
        '@type': 'Organization',
        '@id': `${home}#organization`,
        name: SITE_TITLE_BRAND,
        url: home,
        logo: `${base}/apple-touch-icon.png`,
      },
    ],
  };
}
