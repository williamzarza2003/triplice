import type { MetadataRoute } from 'next'
import { SITIO } from '@/lib/sitio'

// El carrito, el pago y los comprobantes son personales: no tienen nada que indexar.
// La búsqueda y las URLs con filtros (?orden=, ?categoria=, ?q=…) son infinitas y cada una es un render en el
// servidor: se cierran a los robots. Las fichas, categorías y tiendas se descubren por el sitemap.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/api/', '/*/carrito', '/*/pagar', '/*/pedido/', '/*/buscar', '/*?*'],
    },
    sitemap: `${SITIO}/sitemap.xml`,
    host: SITIO,
  }
}
