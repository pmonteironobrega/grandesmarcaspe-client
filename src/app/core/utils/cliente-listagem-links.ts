import { ClienteEndereco } from '../models/cliente-shared.model';
import { buildListUrlFromFilters } from './catalog-url';
import { capitalizeWords } from './format-text';

export interface ClienteListagemSource {
  categoria: { nome: string; slug: string } | null;
  endereco: ClienteEndereco | null;
}

export interface ClienteListagemLink {
  /** Short crumb label (`Academias`, `Caruaru`). */
  page: string;
  /** Descriptive anchor text (`Academias em Caruaru - PE`). */
  label: string;
  url: string;
}

export interface ClienteListagemLinks {
  uf: ClienteListagemLink | null;
  cidade: ClienteListagemLink | null;
  bairro: ClienteListagemLink | null;
}

/** Listing pages (`/c/...`) that contain this cliente: categoria in its UF, cidade and bairro. */
export function buildClienteListagemLinks(detail: ClienteListagemSource): ClienteListagemLinks {
  const categoria = detail.categoria;
  const { cidade, bairro, uf } = detail.endereco ?? {};
  const ufSigla = uf?.sigla?.toLowerCase();

  if (!categoria?.slug || !ufSigla) {
    return { uf: null, cidade: null, bairro: null };
  }

  const categoriaNome = capitalizeWords(categoria.nome);
  const ufLabel = uf?.nome ? capitalizeWords(uf.nome) : ufSigla.toUpperCase();
  const filters = { categoria: categoria.slug, uf: ufSigla, cidade: null, bairro: null };

  const ufLink: ClienteListagemLink = {
    page: categoriaNome,
    label: `${categoriaNome} em ${ufLabel}`,
    url: buildListUrlFromFilters(filters),
  };

  if (!cidade?.slug) {
    return { uf: ufLink, cidade: null, bairro: null };
  }

  const cidadeNome = capitalizeWords(cidade.nome);
  const cidadeLink: ClienteListagemLink = {
    page: cidadeNome,
    label: `${categoriaNome} em ${cidadeNome} - ${ufSigla.toUpperCase()}`,
    url: buildListUrlFromFilters({ ...filters, cidade: cidade.slug }),
  };

  const bairroLink: ClienteListagemLink | null = bairro?.slug
    ? {
        page: capitalizeWords(bairro.nome),
        label: `${categoriaNome} em ${capitalizeWords(bairro.nome)}, ${cidadeNome} - ${ufSigla.toUpperCase()}`,
        url: buildListUrlFromFilters({ ...filters, cidade: cidade.slug, bairro: bairro.slug }),
      }
    : null;

  return { uf: ufLink, cidade: cidadeLink, bairro: bairroLink };
}

/** Standalone H2 under the detail H1. Same phrase as the listing: `Academias em Boa Viagem, Recife`. */
export function buildClienteLugarLinha(detail: ClienteListagemSource): string {
  const categoria = detail.categoria;
  const { cidade, bairro, uf } = detail.endereco ?? {};
  if (!categoria?.nome) {
    return '';
  }

  const categoriaNome = capitalizeWords(categoria.nome);

  if (cidade?.nome && bairro?.nome) {
    return `${categoriaNome} em ${capitalizeWords(bairro.nome)}, ${capitalizeWords(cidade.nome)}`;
  }

  if (cidade?.nome) {
    return `${categoriaNome} em ${capitalizeWords(cidade.nome)}`;
  }

  const ufLabel = uf?.nome ? capitalizeWords(uf.nome) : uf?.sigla?.toUpperCase();
  return ufLabel ? `${categoriaNome} em ${ufLabel}` : '';
}
