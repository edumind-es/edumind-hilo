/**
 * Operaciones sobre la base local. Cada función es una transacción completa:
 * o entra todo o no entra nada.
 */
import {
  MAX_ELECCIONES_POR_ETAPA,
  SITUACIONES_POR_ETAPA,
  esquemaCuestionario,
  type Cuestionario,
  type PreguntaToma,
  analizarLista,
  esquemaGrupo,
  esquemaToma,
  generarCodigosUnicos,
  negativasPermitidas,
  type Alumno,
  type Eleccion,
  type Etapa,
  type Grupo,
  type Idioma,
  type Origen,
  type Participacion,
  type Respuesta,
  type Situacion,
  type Toma,
} from '@edumind-hilo/nucleo'
import { db } from './localDb'
import { ahora, nuevoId } from './ids'

function sello() {
  const t = ahora()
  return { created_at: t, updated_at: t, deleted_at: null }
}

export async function crearGrupoDesdeLista(datos: { nombre: string; etapa: Etapa; idioma: Idioma; curso: string; lista: string }): Promise<string> {
  const nombres = analizarLista(datos.lista)
  if (nombres.length < 2) throw new Error('Un grupo necesita al menos dos nombres.')
  const grupo: Grupo = { id: nuevoId(), ...sello(), nombre: datos.nombre.trim(), etapa: datos.etapa, idioma: datos.idioma, curso: datos.curso.trim() }
  esquemaGrupo.parse(grupo)
  const codigos = generarCodigosUnicos(nombres.length, await todosLosCodigos())
  const alumnos: Alumno[] = nombres.map((nombre, i) => ({ id: nuevoId(), ...sello(), grupo_id: grupo.id, nombre, codigo: codigos[i]!, neae: false }))
  await db.transaction('rw', db.grupos, db.alumnos, async () => {
    await db.grupos.add(grupo)
    await db.alumnos.bulkAdd(alumnos)
  })
  return grupo.id
}

async function todosLosCodigos(): Promise<string[]> {
  return (await db.alumnos.toArray()).map(a => a.codigo)
}

export async function anadirAlumnos(grupoId: string, lista: string): Promise<number> {
  const existentes = await alumnosDeGrupo(grupoId)
  const conocidos = new Set(existentes.map(a => a.nombre.toLocaleLowerCase('es')))
  const nombres = analizarLista(lista).filter(n => !conocidos.has(n.toLocaleLowerCase('es')))
  if (!nombres.length) return 0
  const codigos = generarCodigosUnicos(nombres.length, await todosLosCodigos())
  const nuevos: Alumno[] = nombres.map((nombre, i) => ({ id: nuevoId(), ...sello(), grupo_id: grupoId, nombre, codigo: codigos[i]!, neae: false }))
  await db.alumnos.bulkAdd(nuevos)
  return nuevos.length
}

export async function alumnosDeGrupo(grupoId: string): Promise<Alumno[]> {
  const todos = await db.alumnos.where('grupo_id').equals(grupoId).toArray()
  return todos.filter(a => !a.deleted_at).sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'))
}

export async function actualizarAlumno(id: string, cambios: Partial<Pick<Alumno, 'nombre' | 'neae'>>) {
  await db.alumnos.update(id, { ...cambios, updated_at: ahora() })
}

/** Borrado lógico: el registro queda, marcado. Así un sync futuro lo propaga. */
export async function borrarAlumno(id: string) {
  await db.alumnos.update(id, { deleted_at: ahora(), updated_at: ahora() })
}

/**
 * Borrado real: el grupo y todo lo que cuelga de él salen de la base. Son
 * datos de menores: «borrar» no puede significar «esconder». No queda marca,
 * así que importar una copia antigua que lo contenga lo recupera.
 */
export async function borrarGrupo(id: string) {
  await borrarGrupos([id])
}

/**
 * Hasta la 1.7.1 borrar un grupo solo lo marcaba y sus datos seguían aquí y en
 * las copias. Limpia esos restos; se llama al abrir la app y al importar.
 */
export async function purgarGruposBorrados(): Promise<number> {
  const ids = (await db.grupos.toArray()).filter(g => g.deleted_at).map(g => g.id)
  if (ids.length) await borrarGrupos(ids)
  return ids.length
}

async function borrarGrupos(ids: string[]) {
  await db.transaction('rw', [db.grupos, db.alumnos, db.tomas, db.respuestas, db.participaciones, db.eventos, db.notas], async () => {
    const alumnos = await db.alumnos.where('grupo_id').anyOf(ids).primaryKeys()
    const tomas = await db.tomas.where('grupo_id').anyOf(ids).primaryKeys()
    await db.notas.where('alumno_id').anyOf(alumnos).delete()
    await db.respuestas.where('toma_id').anyOf(tomas).delete()
    await db.participaciones.where('toma_id').anyOf(tomas).delete()
    await db.eventos.where('grupo_id').anyOf(ids).delete()
    await db.tomas.bulkDelete(tomas)
    await db.alumnos.bulkDelete(alumnos)
    await db.grupos.bulkDelete(ids)
  })
}

export interface DatosToma {
  titulo: string
  etapa?: Etapa
  situaciones?: Situacion[]
  preguntas?: PreguntaToma[]
  max_elecciones?: number
  negativas?: boolean
}

export async function crearToma(grupo: Grupo, datos: DatosToma): Promise<string> {
  const etapa = datos.etapa ?? grupo.etapa
  const toma: Toma = {
    id: nuevoId(),
    ...sello(),
    grupo_id: grupo.id,
    titulo: datos.titulo.trim() || tituloPorDefecto(),
    etapa,
    idioma: grupo.idioma,
    situaciones: datos.situaciones ?? SITUACIONES_POR_ETAPA[etapa],
    preguntas: datos.preguntas ?? [],
    max_elecciones: datos.max_elecciones ?? MAX_ELECCIONES_POR_ETAPA[etapa],
    negativas: Boolean(datos.negativas) && negativasPermitidas(etapa),
    estado: 'abierta',
    inicio: ahora(),
    fin: null,
  }
  esquemaToma.parse(toma)
  await db.tomas.add(toma)
  return toma.id
}

export function tituloPorDefecto(fecha = new Date()): string {
  const mes = fecha.toLocaleDateString('es-ES', { month: 'long', year: 'numeric' })
  return `Toma de ${mes}`
}

export async function cerrarToma(id: string) {
  await db.tomas.update(id, { estado: 'cerrada', fin: ahora(), updated_at: ahora() })
}

/**
 * Guarda lo que un alumno ha respondido. Una participación por alumno y toma:
 * la segunda vez se rechaza, venga de donde venga (dispositivo, QR, hoja).
 */
export async function registrarRespuestas(datos: { toma: Toma; alumnoId: string; elecciones: Eleccion[]; origen: Origen }): Promise<void> {
  if (datos.toma.estado !== 'abierta') throw new Error('La toma está cerrada.')
  const t = ahora()
  const participacion: Participacion = { id: nuevoId(), created_at: t, updated_at: t, deleted_at: null, toma_id: datos.toma.id, alumno_id: datos.alumnoId, origen: datos.origen }
  const filas: Respuesta[] = datos.elecciones
    .filter(e => e.a_alumno !== datos.alumnoId)
    .filter(e => datos.toma.situaciones.includes(e.situacion))
    .filter(e => e.signo === 1 || datos.toma.negativas)
    .map(e => ({ id: nuevoId(), created_at: t, updated_at: t, deleted_at: null, toma_id: datos.toma.id, situacion: e.situacion, de_alumno: datos.alumnoId, a_alumno: e.a_alumno, signo: e.signo, origen: datos.origen }))
  await db.transaction('rw', db.participaciones, db.respuestas, async () => {
    const ya = await db.participaciones.where('[toma_id+alumno_id]').equals([datos.toma.id, datos.alumnoId]).first()
    if (ya && !ya.deleted_at) throw new Error('Este alumno ya ha respondido en esta toma.')
    await db.participaciones.add(participacion)
    if (filas.length) await db.respuestas.bulkAdd(filas)
  })
}

/**
 * Deshace la participación de un alumno en una toma: la participación y todas
 * sus respuestas quedan marcadas, nunca borradas. El alumno vuelve a la lista
 * de pendientes y se le puede transcribir de nuevo.
 */
export async function anularParticipacion(tomaId: string, alumnoId: string): Promise<void> {
  const t = ahora()
  await db.transaction('rw', db.participaciones, db.respuestas, async () => {
    const p = await db.participaciones.where('[toma_id+alumno_id]').equals([tomaId, alumnoId]).first()
    if (p && !p.deleted_at) await db.participaciones.update(p.id, { deleted_at: t, updated_at: t })
    const previas = await db.respuestas.where('toma_id').equals(tomaId).filter(r => r.de_alumno === alumnoId && !r.deleted_at).toArray()
    for (const r of previas) await db.respuestas.update(r.id, { deleted_at: t, updated_at: t })
  })
}

/**
 * Corrige lo ya transcrito de un alumno: sustituye TODAS sus respuestas en la
 * toma por las nuevas. Al contrario que `registrarRespuestas`, no se queja de
 * que ya haya respondido: precisamente por eso existe. La participación se
 * conserva (o revive si estaba anulada) para no perder el origen.
 */
export async function reemplazarRespuestas(datos: { toma: Toma; alumnoId: string; elecciones: Eleccion[]; origen: Origen }): Promise<void> {
  if (datos.toma.estado !== 'abierta') throw new Error('La toma está cerrada.')
  const t = ahora()
  const filas: Respuesta[] = datos.elecciones
    .filter(e => e.a_alumno !== datos.alumnoId)
    .filter(e => datos.toma.situaciones.includes(e.situacion))
    .filter(e => e.signo === 1 || datos.toma.negativas)
    .map(e => ({ id: nuevoId(), created_at: t, updated_at: t, deleted_at: null, toma_id: datos.toma.id, situacion: e.situacion, de_alumno: datos.alumnoId, a_alumno: e.a_alumno, signo: e.signo, origen: datos.origen }))
  await db.transaction('rw', db.participaciones, db.respuestas, async () => {
    const p = await db.participaciones.where('[toma_id+alumno_id]').equals([datos.toma.id, datos.alumnoId]).first()
    if (!p) await db.participaciones.add({ id: nuevoId(), created_at: t, updated_at: t, deleted_at: null, toma_id: datos.toma.id, alumno_id: datos.alumnoId, origen: datos.origen })
    else if (p.deleted_at) await db.participaciones.update(p.id, { deleted_at: null, updated_at: t })
    const previas = await db.respuestas.where('toma_id').equals(datos.toma.id).filter(r => r.de_alumno === datos.alumnoId && !r.deleted_at).toArray()
    for (const r of previas) await db.respuestas.update(r.id, { deleted_at: t, updated_at: t })
    if (filas.length) await db.respuestas.bulkAdd(filas)
  })
}

/**
 * Hoja de grupo: entra una situación entera para todo el grupo, y puede venir
 * otra hoja con otra situación después. Por eso no vale la regla de «una
 * participación y ya»: aquí se añade la participación si falta y se
 * sustituyen las respuestas de ese alumno SOLO en esa situación.
 */
export async function registrarSituacion(datos: { toma: Toma; situacion: Situacion; porAlumno: Map<string, string[]>; origen: Origen }): Promise<number> {
  if (datos.toma.estado !== 'abierta') throw new Error('La toma está cerrada.')
  if (!datos.toma.situaciones.includes(datos.situacion)) throw new Error('Esa situación no está en la toma.')
  const t = ahora()
  let registrados = 0
  await db.transaction('rw', db.participaciones, db.respuestas, async () => {
    for (const [alumnoId, elegidos] of datos.porAlumno) {
      const ya = await db.participaciones.where('[toma_id+alumno_id]').equals([datos.toma.id, alumnoId]).first()
      if (!ya || ya.deleted_at) {
        await db.participaciones.add({ id: nuevoId(), created_at: t, updated_at: t, deleted_at: null, toma_id: datos.toma.id, alumno_id: alumnoId, origen: datos.origen })
      }
      const previas = await db.respuestas.where('toma_id').equals(datos.toma.id).filter(r => r.de_alumno === alumnoId && r.situacion === datos.situacion && !r.deleted_at).toArray()
      for (const r of previas) await db.respuestas.update(r.id, { deleted_at: t, updated_at: t })
      const filas: Respuesta[] = elegidos.filter(a => a !== alumnoId).map(a => ({ id: nuevoId(), created_at: t, updated_at: t, deleted_at: null, toma_id: datos.toma.id, situacion: datos.situacion, de_alumno: alumnoId, a_alumno: a, signo: 1, origen: datos.origen }))
      if (filas.length) await db.respuestas.bulkAdd(filas)
      registrados++
    }
  })
  return registrados
}

/** Cuestionario reutilizable del docente. */
export async function guardarCuestionario(datos: Omit<Cuestionario, keyof ReturnType<typeof sello> | 'id'> & { id?: string }): Promise<string> {
  const existente = datos.id ? await db.cuestionarios.get(datos.id) : undefined
  const c: Cuestionario = { ...(existente ?? { id: nuevoId(), ...sello() }), ...datos, id: existente?.id ?? datos.id ?? nuevoId(), updated_at: ahora() }
  esquemaCuestionario.parse(c)
  await db.cuestionarios.put(c)
  return c.id
}
export async function borrarCuestionario(id: string) {
  await db.cuestionarios.update(id, { deleted_at: ahora(), updated_at: ahora() })
}

export async function anadirEvento(grupoId: string, fecha: string, texto: string) {
  await db.eventos.add({ id: nuevoId(), ...sello(), grupo_id: grupoId, fecha, texto: texto.trim() })
}

export async function anadirNota(alumnoId: string, fecha: string, texto: string) {
  await db.notas.add({ id: nuevoId(), ...sello(), alumno_id: alumnoId, fecha, texto: texto.trim() })
}
export async function borrarNota(id: string) {
  await db.notas.update(id, { deleted_at: ahora(), updated_at: ahora() })
}

/** Borra TODO. Solo desde Ajustes y con confirmación escrita. */
export async function borrarTodo() {
  await db.transaction('rw', db.tables, async () => {
    for (const t of db.tables) await t.clear()
  })
}
