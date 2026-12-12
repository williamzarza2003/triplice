// Consultas cacheadas ('use cache'). En la fase 1 el catálogo solo se lee, así que se cachea por horas;
// las cotizaciones también (ver cotizaciones()). Cuando lleguen el panel del vendedor y el admin (fases 4 y 5), cada
// cambio va a invalidar su etiqueta con updateTag.
import { cacheLife, cacheTag } from 'next/cache'
import type { Idioma } from '../i18n/idiomas'
import type { Region } from '../region'
import { rpc } from './fuente'
import type { Busqueda, CategoriaArbol, Cotizaciones, Ficha, FiltrosBusqueda, Inicio, Sugerencias, TiendaDatos } from './tipos'

/**
 * Cotizaciones vigentes. Caché de horas (antes, minutos): contexto() las lee en cada página, y con una caché de un
 * minuto cada visita pasada esa marca regeneraba la página y, con la instancia fría, arrancaba la base embebida
 * (varios segundos de CPU). El cambio de cotización del admin sigue siendo inmediato donde hay etiqueta
 * (updateTag('cotizaciones')); las fichas armadas a pedido
 * toman la nueva cuando vence su caché (pasada la hora, la primera visita aún ve la anterior y dispara el rearmado).
 */
export async function cotizaciones() {
  'use cache'
  cacheLife('hours')
  cacheTag('cotizaciones')
  const c = await rpc<Cotizaciones>('cotizaciones_vigentes')
  return { ...c, tasas: { PYG: Number(c.tasas.PYG), BRL: Number(c.tasas.BRL), ARS: Number(c.tasas.ARS) } }
}

/** Reglas de impuesto vigentes de los tres países (nombres en el idioma pedido). */
export async function impuestosVigentes(idioma: Idioma) {
  'use cache'
  cacheLife('hours')
  cacheTag('impuestos')
  const r = await rpc<Record<string, { categoria: string | null; nombre: string; tasa: number | string }[]>>('impuestos_vigentes', { idioma })
  return Object.fromEntries(Object.entries(r).map(([pais, reglas]) => [pais, reglas.map((x) => ({ ...x, tasa: Number(x.tasa) }))]))
}

export async function categorias(idioma: Idioma) {
  'use cache'
  cacheLife('hours')
  cacheTag('catalogo')
  return rpc<CategoriaArbol[]>('categorias_arbol', { idioma })
}

export async function inicio(idioma: Idioma, region: Region) {
  'use cache'
  cacheLife('hours')
  cacheTag('catalogo')
  return rpc<Inicio>('inicio', { idioma, region })
}

export async function ficha(slug: string, idioma: Idioma) {
  'use cache'
  cacheLife('hours')
  cacheTag('catalogo', `producto:${slug}`)
  return rpc<Ficha | null>('ficha', { slug, idioma })
}

export async function tienda(slug: string, idioma: Idioma) {
  'use cache'
  cacheLife('hours')
  cacheTag('catalogo', `tienda:${slug}`)
  return rpc<TiendaDatos | null>('tienda', { slug, idioma })
}

export async function buscar(filtros: FiltrosBusqueda, idioma: Idioma) { // filtros.region: precio con impuesto
  'use cache'
  cacheLife('hours')
  cacheTag('catalogo')
  return rpc<Busqueda>('buscar', { ...filtros, idioma })
}

export async function slugsProductos() {
  'use cache'
  cacheLife('hours')
  cacheTag('catalogo')
  return rpc<{ slug: string; creado: string }[]>('productos_slugs')
}

export async function slugsTiendas() {
  'use cache'
  cacheLife('hours')
  cacheTag('catalogo')
  return rpc<string[]>('tiendas_lista')
}

/** Sin caché: se pide letra por letra desde el buscador. */
export function sugerir(q: string, idioma: Idioma) {
  return rpc<Sugerencias>('sugerir', { q, idioma })
}
