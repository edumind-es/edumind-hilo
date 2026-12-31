/**
 * Trayectoria de un alumno a lo largo de las tomas, con los eventos del grupo. SVG como cadena.
 *
 * Los nombres de tomas y eventos se leen siempre enteros, también impresos:
 * si caben bajo su punto se escriben ahí, partidos en líneas si hace falta;
 * si no caben, bajo el punto va una clave corta (1, 2… las tomas; a, b… los
 * eventos) y el nombre completo pasa a una leyenda dentro del propio SVG.
 * Además, cada marca lleva su nombre en <title> para verlo al pasar el ratón.
 */
import { anchoTexto, esc } from './grafoSvg'

export interface PuntoTrayectoria {
  fecha: string
  titulo: string
  recibidas: number
  reciprocidad: number
}

const INTERLINEA = 13

/**
 * Parte un texto en líneas que quepan en `ancho`. Devuelve null si hacen
 * falta más de `max` líneas o si una palabra sola no cabe; con `forzar`
 * nunca devuelve null: trocea la palabra larga y usa las líneas que haga falta.
 */
function partir(texto: string, ancho: number, cuerpo: number, max: number, forzar = false): string[] | null {
  const lineas: string[] = []
  let actual = ''
  for (let palabra of texto.trim().split(/\s+/)) {
    while (anchoTexto(palabra, cuerpo) > ancho) {
      if (!forzar) return null
      // palabra más ancha que la línea: se corta por donde quepa
      if (actual) { lineas.push(actual); actual = '' }
      let corte = palabra.length - 1
      while (corte > 1 && anchoTexto(palabra.slice(0, corte), cuerpo) > ancho) corte--
      lineas.push(palabra.slice(0, corte))
      palabra = palabra.slice(corte)
    }
    const junta = actual ? `${actual} ${palabra}` : palabra
    if (anchoTexto(junta, cuerpo) <= ancho) actual = junta
    else { if (actual) lineas.push(actual); actual = palabra }
  }
  if (actual) lineas.push(actual)
  return forzar || lineas.length <= max ? lineas : null
}

interface Rotulo { x: number; texto: string }

/**
 * Decide cómo rotular una fila de marcas (las tomas o los eventos). A cada
 * marca le toca el hueco que va hasta medio camino de sus vecinas; si todos
 * los nombres caben en su hueco con `max` líneas como mucho, se escriben
 * enteros; si alguno no cabe, toda la fila pasa a claves y leyenda.
 */
function rotular(marcas: Rotulo[], ancho: number, cuerpo: number, max: number, clave: (i: number) => string): { lineas: string[][]; centros: number[]; leyenda: boolean } {
  const orden = marcas.map((m, i) => ({ ...m, i })).sort((a, b) => a.x - b.x)
  const lineas: string[][] = marcas.map(() => [])
  const centros: number[] = marcas.map(m => m.x)
  let caben = true
  orden.forEach((m, k) => {
    const izq = k === 0 ? 4 : (orden[k - 1]!.x + m.x) / 2 + 3
    const der = k === orden.length - 1 ? ancho - 4 : (m.x + orden[k + 1]!.x) / 2 - 3
    const trozos = partir(m.texto, der - izq, cuerpo, max)
    if (!trozos) { caben = false; return }
    lineas[m.i] = trozos
    // centrado en su marca salvo que se salga del hueco: entonces se arrima al borde del hueco
    const medio = Math.max(...trozos.map(t => anchoTexto(t, cuerpo))) / 2
    centros[m.i] = Math.min(der - medio, Math.max(izq + medio, m.x))
  })
  if (caben) return { lineas, centros, leyenda: false }
  return { lineas: marcas.map((_, i) => [clave(i)]), centros: marcas.map(m => m.x), leyenda: true }
}

const letra = (i: number) => (i < 26 ? String.fromCharCode(97 + i) : `e${i + 1}`)
const textoEn = (x: number, y: number, lineas: string[], cuerpo: number, color: string, ancla = 'middle') =>
  lineas.map((l, k) => `<text x="${x.toFixed(1)}" y="${(y + k * INTERLINEA).toFixed(1)}" text-anchor="${ancla}" font-size="${cuerpo}" fill="${color}">${esc(l)}</text>`).join('')

export function trayectoriaSvg(d: { puntos: PuntoTrayectoria[]; eventos: { fecha: string; texto: string }[]; ancho?: number; alto?: number }): string {
  const ancho = d.ancho ?? 760
  const altoGrafica = d.alto ?? 260
  const ml = 44
  const mr = 20
  const mt = 24
  const mb = 60
  const puntos = [...d.puntos].sort((a, b) => a.fecha.localeCompare(b.fecha))
  if (puntos.length < 2) return ''
  const t0 = new Date(puntos[0]!.fecha).getTime()
  const t1 = new Date(puntos.at(-1)!.fecha).getTime()
  const sx = (iso: string) => ml + ((new Date(iso).getTime() - t0) / Math.max(1, t1 - t0)) * (ancho - ml - mr)
  const maxR = Math.max(1, ...puntos.map(p => p.recibidas))
  const base = altoGrafica - mb // línea del cero; debajo van los rótulos
  const sy = (v: number) => mt + (1 - v / maxR) * (base - mt)
  const sy2 = (v: number) => mt + (1 - v) * (base - mt)
  const linea = puntos.map((p, i) => `${i ? 'L' : 'M'}${sx(p.fecha).toFixed(1)},${sy(p.recibidas).toFixed(1)}`).join(' ')
  const linea2 = puntos.map((p, i) => `${i ? 'L' : 'M'}${sx(p.fecha).toFixed(1)},${sy2(p.reciprocidad).toFixed(1)}`).join(' ')
  const ticks = Array.from({ length: maxR + 1 }, (_, v) => v).filter(v => maxR <= 8 || v % Math.ceil(maxR / 6) === 0)
  const rejilla = ticks.map(v => `<line x1="${ml}" x2="${ancho - mr}" y1="${sy(v).toFixed(1)}" y2="${sy(v).toFixed(1)}" stroke="#c9c4b8" stroke-width="1"/><text x="${ml - 8}" y="${(sy(v) + 4).toFixed(1)}" text-anchor="end" font-size="11" fill="#7c7a74">${v}</text>`).join('')
  const eventos = d.eventos.filter(e => { const t = new Date(e.fecha).getTime(); return t >= t0 && t <= t1 }).sort((a, b) => a.fecha.localeCompare(b.fecha))
  const rEv = rotular(eventos.map(e => ({ x: sx(e.fecha), texto: e.texto })), ancho, 10, 2, letra)
  const rTo = rotular(puntos.map(p => ({ x: sx(p.fecha), texto: p.titulo })), ancho, 11, 3, i => String(i + 1))
  // filas de rótulos: eventos pegados al eje y tomas debajo; con una línea cada una quedan donde siempre
  const yEv = base + 18
  const yTo = base + 46 + (Math.max(1, ...rEv.lineas.map(l => l.length)) - 1) * INTERLINEA
  let alto = yTo + (Math.max(1, ...rTo.lineas.map(l => l.length)) - 1) * INTERLINEA + 14
  const ev = eventos.map((e, i) => {
    const x = sx(e.fecha).toFixed(1)
    return `<g><title>${esc(e.texto)}</title><line x1="${x}" x2="${x}" y1="${mt}" y2="${base + 6}" stroke="#c05f3c" stroke-width="1" stroke-dasharray="3 3"/>${textoEn(rEv.centros[i]!, yEv, rEv.lineas[i]!, 10, '#c05f3c')}</g>`
  }).join('')
  const marcas = puntos.map((p, i) => `<g><title>${esc(p.titulo)}</title><circle cx="${sx(p.fecha).toFixed(1)}" cy="${sy(p.recibidas).toFixed(1)}" r="5" fill="#17181a"/><circle cx="${sx(p.fecha).toFixed(1)}" cy="${sy2(p.reciprocidad).toFixed(1)}" r="4" fill="#ece9e1" stroke="#c19a2e" stroke-width="2"/>${textoEn(rTo.centros[i]!, yTo, rTo.lineas[i]!, 11, '#3d3f42')}</g>`).join('')
  // leyenda con los nombres completos de las filas que no cabían: tomas a la izquierda, eventos a la derecha
  let leyenda = ''
  const columnas = [rTo.leyenda ? { cuerpo: 11, color: '#3d3f42', filas: puntos.map((p, i) => ({ clave: String(i + 1), texto: p.titulo })) } : null, rEv.leyenda ? { cuerpo: 10, color: '#c05f3c', filas: eventos.map((e, i) => ({ clave: letra(i), texto: e.texto })) } : null].filter(c => c !== null)
  if (columnas.length) {
    const hueco = 24
    const anchoCol = (ancho - ml - mr - hueco * (columnas.length - 1)) / columnas.length
    const y0 = alto + 6
    let fondo = y0
    columnas.forEach((col, c) => {
      const x = ml + c * (anchoCol + hueco)
      let y = y0
      for (const f of col.filas) {
        const trozos = partir(f.texto, anchoCol - 26, col.cuerpo, 0, true) ?? []
        leyenda += `<text x="${(x + 16).toFixed(1)}" y="${y}" text-anchor="end" font-size="${col.cuerpo}" font-weight="700" fill="${col.color}">${esc(f.clave)}</text>` + textoEn(x + 26, y, trozos, col.cuerpo, col.color, 'start')
        y += Math.max(1, trozos.length) * INTERLINEA + 3
      }
      fondo = Math.max(fondo, y)
    })
    leyenda = `<line x1="${ml}" x2="${ancho - mr}" y1="${alto - 8}" y2="${alto - 8}" stroke="#c9c4b8" stroke-width="1"/>` + leyenda
    alto = fondo + 4
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${ancho} ${alto}" role="img" aria-label="Trayectoria: elecciones recibidas y reciprocidad por toma" font-family="Archivo, Helvetica, Arial, sans-serif"><rect width="${ancho}" height="${alto}" fill="#f4f2ec"/>${rejilla}${ev}<path d="${linea}" fill="none" stroke="#17181a" stroke-width="2"/><path d="${linea2}" fill="none" stroke="#c19a2e" stroke-width="1.5"/>${marcas}${leyenda}<text x="${ancho - mr}" y="${mt - 8}" text-anchor="end" font-size="11" fill="#3d3f42">● recibidas · <tspan fill="#c19a2e">○ reciprocidad</tspan></text></svg>`
}
