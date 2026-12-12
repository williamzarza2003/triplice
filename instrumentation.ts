// Al arrancar el servidor: si no hay Supabase, se empieza a abrir la base embebida (PGlite) en segundo plano,
// así la primera búsqueda no paga los segundos de carga en frío.
export async function register() {
  if (process.env.NEXT_RUNTIME !== 'nodejs') return
  // En un proveedor serverless cada instancia nueva cobra CPU por este arranque aunque nadie busque: no se precalienta.
  if (process.env.VERCEL || process.env.NETLIFY) return
  const { precalentar } = await import('./lib/datos/fuente')
  precalentar()
}
