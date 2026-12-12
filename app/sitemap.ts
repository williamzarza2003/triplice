import type { MetadataRoute } from 'next'
import { categorias, slugsProductos, slugsTiendas } from '@/lib/datos/consultas'
import { IDIOMAS, type Idioma } from '@/lib/i18n/idiomas'
import { SITIO } from '@/lib/sitio'

// Las URLs públicas no llevan el segmento de mercado (como los enlaces internos): /es/p/…, /es/c/…, /es/tienda/…
// Se arma con las consultas cacheadas del catálogo, así que queda estático en el build.
function entrada(ruta: string, ultima?: Date): MetadataRoute.Sitemap[number] {
  const url = (idioma: Idioma) => `${SITIO}/${idioma}${ruta}`
  return {
    url: url('es'),
    ...(ultima ? { lastModified: ultima } : {}),
    alternates: { languages: Object.fromEntries(IDIOMAS.map((i) => [i, url(i)])) },
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [arbol, productos, tiendas] = await Promise.all([categorias('es'), slugsProductos(), slugsTiendas()])
  const rutas: { ruta: string; ultima?: Date }[] = [
    { ruta: '' },
    ...arbol.flatMap((c) => [c.slug, ...c.hijas.map((h) => h.slug)]).map((s) => ({ ruta: `/c/${s}` })),
    ...productos.map((p) => ({ ruta: `/p/${p.slug}`, ultima: new Date(p.creado) })),
    ...tiendas.map((s) => ({ ruta: `/tienda/${s}` })),
  ]
  // una entrada por idioma, cada una con sus alternativas
  return rutas.flatMap(({ ruta, ultima }) =>
    IDIOMAS.map((idioma) => ({ ...entrada(ruta, ultima), url: `${SITIO}/${idioma}${ruta}` })),
  )
}
