import { beforeEach, describe, expect, it, vi } from 'vitest'

/** Lo justo de Dexie, en memoria: jsdom no trae IndexedDB. */
type Fila = { id: string; [k: string]: unknown }
const { db } = vi.hoisted(() => {
  const tabla = () => {
    let filas: Fila[] = []
    return {
      poner: (xs: Fila[]) => { filas = xs },
      ids: () => filas.map(f => f.id),
      toArray: async () => filas,
      bulkDelete: async (ids: string[]) => { filas = filas.filter(f => !ids.includes(f.id)) },
      where: (campo: string) => ({
        anyOf: (vs: string[]) => ({
          primaryKeys: async () => filas.filter(f => vs.includes(f[campo] as string)).map(f => f.id),
          delete: async () => { filas = filas.filter(f => !vs.includes(f[campo] as string)) },
        }),
      }),
    }
  }
  const tablas = { grupos: tabla(), alumnos: tabla(), tomas: tabla(), respuestas: tabla(), participaciones: tabla(), eventos: tabla(), notas: tabla() }
  return { db: { ...tablas, transaction: async (_m: string, _t: unknown, f: () => Promise<void>) => f() } }
})
vi.mock('./localDb', () => ({ db }))
import { borrarGrupo, purgarGruposBorrados } from './consultas'

const tablas = ['grupos', 'alumnos', 'tomas', 'respuestas', 'participaciones', 'eventos', 'notas'] as const
const quedan = () => Object.fromEntries(tablas.map(t => [t, db[t].ids()]))
const soloDe = (g: string) => ({ grupos: [g], alumnos: [`a-${g}`], tomas: [`t-${g}`], respuestas: [`r-${g}`], participaciones: [`p-${g}`], eventos: [`e-${g}`], notas: [`n-${g}`] })

function preparar(borrados: string[] = []) {
  const gs = ['uno', 'dos']
  db.grupos.poner(gs.map(g => ({ id: g, deleted_at: borrados.includes(g) ? '2026-12-01T10:00:00.000Z' : null })))
  db.alumnos.poner(gs.map(g => ({ id: `a-${g}`, grupo_id: g })))
  db.tomas.poner(gs.map(g => ({ id: `t-${g}`, grupo_id: g })))
  db.respuestas.poner(gs.map(g => ({ id: `r-${g}`, toma_id: `t-${g}` })))
  db.participaciones.poner(gs.map(g => ({ id: `p-${g}`, toma_id: `t-${g}` })))
  db.eventos.poner(gs.map(g => ({ id: `e-${g}`, grupo_id: g })))
  db.notas.poner(gs.map(g => ({ id: `n-${g}`, alumno_id: `a-${g}` })))
}

describe('borrar un grupo', () => {
  beforeEach(() => preparar())
  it('no deja nada suyo en ninguna tabla y no toca el otro grupo', async () => {
    await borrarGrupo('uno')
    expect(quedan()).toEqual(soloDe('dos'))
  })
  it('limpia los grupos que versiones anteriores solo marcaron', async () => {
    preparar(['dos'])
    expect(await purgarGruposBorrados()).toBe(1)
    expect(quedan()).toEqual(soloDe('uno'))
  })
  it('sin grupos marcados no borra nada', async () => {
    const antes = quedan()
    expect(await purgarGruposBorrados()).toBe(0)
    expect(quedan()).toEqual(antes)
  })
})
