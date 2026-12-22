import { ClienteDetail } from '../models/cliente-detail.model';
import {
  buildClienteDetailPath,
  resolveClienteImageUrl,
} from './catalog-url';
import { buildClienteListagemLinks } from './cliente-listagem-links';
import { buildClientePageTitle } from './cliente-page-title';
import { capitalizeWords } from './format-text';

const META_DESCRIPTION_MAX = 160;

export interface ClienteSeoContext {
  siteUrl: string;
  assetsBaseUrl: string;
}

export interface ClienteSeoPayload {
  title: string;
  description: string;
  canonicalUrl: string;
  imageUrl: string;
  /** `[LocalBusiness, BreadcrumbList]`. */
  jsonLd: Record<string, unknown>[];
}

export function buildClienteCanonicalUrl(siteUrl: string, detail: ClienteDetail): string {
  const base = normalizeSiteUrl(siteUrl);
  const cidade = detail.endereco.cidade?.slug;
  const bairro = detail.endereco.bairro?.slug;
  const uf = detail.endereco.uf?.sigla?.toLowerCase();

  if (!cidade || !uf) {
    return base;
  }

  return `${base}/${buildClienteDetailPath(detail.slug, cidade, bairro, uf)}`;
}

export function buildClienteMetaDescription(detail: ClienteDetail): string {
  const candidatos = [
    detail.slogan?.trim(),
    detail.descricao?.trim(),
    detail.subdescricao?.trim(),
    buildDefaultMetaDescription(detail),
  ].filter((value): value is string => Boolean(value));

  return truncateMetaDescription(candidatos[0] ?? buildDefaultMetaDescription(detail));
}

export function buildClienteSeoPayload(
  context: ClienteSeoContext,
  detail: ClienteDetail,
  ratingCount?: number | null,
  ratingValue?: number | null,
): ClienteSeoPayload {
  const title = buildClientePageTitle(detail);
  const description = buildClienteMetaDescription(detail);
  const canonicalUrl = buildClienteCanonicalUrl(context.siteUrl, detail);
  const imageUrl = resolveClientePrimaryImageUrl(context, detail);

  return {
    title,
    description,
    canonicalUrl,
    imageUrl,
    jsonLd: [
      buildClienteLocalBusinessJsonLd(
        context,
        detail,
        {
          title,
          description,
          canonicalUrl,
          imageUrl,
        },
        ratingCount,
        ratingValue,
      ),
      buildClienteBreadcrumbJsonLd(context.siteUrl, detail, canonicalUrl),
    ],
  };
}

/** Mirrors the visible breadcrumb: Início › Categoria (UF) › Cidade › Cliente. */
function buildClienteBreadcrumbJsonLd(
  siteUrl: string,
  detail: ClienteDetail,
  canonicalUrl: string,
): Record<string, unknown> {
  const base = normalizeSiteUrl(siteUrl);
  const links = buildClienteListagemLinks(detail);
  const crumbs = [
    { name: 'Início', item: `${base}/` },
    ...[links.uf, links.cidade]
      .filter((link) => link !== null)
      .map((link) => ({ name: link.label, item: `${base}${link.url}` })),
    { name: detail.nome.trim(), item: canonicalUrl },
  ];

  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((crumb, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      ...crumb,
    })),
  };
}

function buildDefaultMetaDescription(detail: ClienteDetail): string {
  const bairro = capitalizeWords(detail.endereco.bairro?.nome ?? '');
  const cidade = capitalizeWords(detail.endereco.cidade?.nome ?? '');
  const uf = (detail.endereco.uf?.sigla ?? '').toUpperCase();
  const categoria = capitalizeWords(detail.categoria?.nome ?? '');

  const local = [bairro, cidade].filter(Boolean).join(', ');
  const location = [local, uf].filter(Boolean).join(' - ');

  const parts = [
    `${detail.nome.trim()} em ${location}.`,
    categoria ? `${categoria}.` : '',
    'Encontre no Grandes Marcas PE.',
  ].filter(Boolean);

  return parts.join(' ');
}

function resolveClientePrimaryImageUrl(
  context: ClienteSeoContext,
  detail: ClienteDetail,
): string {
  const principal =
    detail.imagens.find((imagem) => imagem.principal)?.caminho ??
    detail.imagens[0]?.caminho ??
    null;

  const relative = resolveClienteImageUrl(detail.id, principal, context.assetsBaseUrl);
  if (relative.startsWith('http://') || relative.startsWith('https://')) {
    return relative;
  }

  return `${normalizeSiteUrl(context.siteUrl)}${relative.startsWith('/') ? relative : `/${relative}`}`;
}

/** Precisões em que a coordenada representa o próprio estabelecimento, não o centro do CEP/bairro. */
const GEO_PRECISOES_SCHEMA = new Set(['endereco', 'numero_proximo', 'logradouro']);

function buildSchemaGeo(endereco: ClienteDetail['endereco']): Record<string, unknown> | null {
  if (!endereco.geoPrecisao || !GEO_PRECISOES_SCHEMA.has(endereco.geoPrecisao)) {
    return null;
  }
  if (endereco.latitude == null || endereco.longitude == null) {
    return null;
  }
  const latitude = Number(endereco.latitude);
  const longitude = Number(endereco.longitude);
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
    return null;
  }
  return {
    '@type': 'GeoCoordinates',
    latitude: Number(latitude.toFixed(6)),
    longitude: Number(longitude.toFixed(6)),
  };
}

function buildClienteLocalBusinessJsonLd(
  context: ClienteSeoContext,
  detail: ClienteDetail,
  seo: Pick<ClienteSeoPayload, 'title' | 'description' | 'canonicalUrl' | 'imageUrl'>,
  ratingCount?: number | null,
  ratingValue?: number | null,
): Record<string, unknown> {
  const endereco = detail.endereco;
  const streetAddress = [endereco.logradouro, endereco.numero]
    .filter(Boolean)
    .join(', ')
    .trim();

  const schema: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: detail.nome.trim(),
    description: seo.description,
    url: seo.canonicalUrl,
    image: seo.imageUrl,
    address: {
      '@type': 'PostalAddress',
      streetAddress,
      addressLocality: capitalizeWords(endereco.cidade?.nome ?? ''),
      addressRegion: (endereco.uf?.sigla ?? '').toUpperCase(),
      ...(endereco.cep?.trim() ? { postalCode: endereco.cep.trim() } : {}),
      addressCountry: 'BR',
    },
  };

  const geo = buildSchemaGeo(endereco);
  if (geo) {
    schema['geo'] = geo;
  }

  if (detail.categoria?.nome) {
    schema['category'] = capitalizeWords(detail.categoria.nome);
  }

  const telephone = formatSchemaTelephone(detail.telefones[0]?.ddd, detail.telefones[0]?.telefone);
  if (telephone) {
    schema['telephone'] = telephone;
  }

  if (detail.email) {
    schema['email'] = detail.email;
  }

  if (detail.site) {
    schema['sameAs'] = [detail.site];
  }

  const aggregateRating = buildAggregateRating(detail, ratingCount, ratingValue);
  if (aggregateRating) {
    schema['aggregateRating'] = aggregateRating;
  }

  if (context.siteUrl) {
    schema['isPartOf'] = {
      '@type': 'WebSite',
      name: 'Grandes Marcas PE',
      url: normalizeSiteUrl(context.siteUrl),
    };
  }

  return schema;
}

/** Google drops AggregateRating that has no ratingCount. */
function buildAggregateRating(
  detail: ClienteDetail,
  ratingCount?: number | null,
  ratingValue?: number | null,
): Record<string, unknown> | null {
  const value = ratingValue && ratingValue > 0 ? ratingValue : detail.avaliacao;
  if (!ratingCount || ratingCount <= 0 || value <= 0) {
    return null;
  }

  return {
    '@type': 'AggregateRating',
    ratingValue: value,
    ratingCount,
    bestRating: 5,
    worstRating: 1,
  };
}

function formatSchemaTelephone(ddd?: string, telefone?: string): string | null {
  if (!ddd || !telefone) {
    return null;
  }

  const digits = `${ddd}${telefone}`.replace(/\D/g, '');
  if (!digits) {
    return null;
  }

  return `+55${digits}`;
}

function truncateMetaDescription(text: string, max = META_DESCRIPTION_MAX): string {
  const normalized = text.replace(/\s+/g, ' ').trim();
  if (normalized.length <= max) {
    return normalized;
  }

  return `${normalized.slice(0, max - 1).trimEnd()}…`;
}

function normalizeSiteUrl(siteUrl: string): string {
  return siteUrl.replace(/\/$/, '');
}
