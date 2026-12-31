import { describe, expect, it } from 'vitest'
import { trayectoriaSvg } from './trayectoriaSvg'

/** Lo que se lee a la vista: el contenido de los <text>, sin los <title> del ratón. */
function visible(svg: string): string {
  return [...svg.matchAll(/<text[^>]*>([^<]*)<\/text>/g)].map(m => m[1]).join(' ')
}
const tomas = (n: number, titulo: (i: number) => string) =>
  Array.from({ length: n }, (_, i) => ({ fecha: `2026-${String(9 + Math.floor(i / 2)).padStart(2, '0')}-${i % 2 ? '20' : '05'}T10:00:00.000Z`, titulo: titulo(i), recibidas: i % 4, reciprocidad: 0.5 }))

describe('gráfica de trayectoria', () => {
  it('con nombres cortos queda como siempre: rótulo bajo cada punto y sin leyenda', () => {
    const svg = trayectoriaSvg({ puntos: tomas(2, i => `Toma ${i + 1}`), eventos: [{ fecha: '2026-09-12', texto: 'Nuevos sitios' }] })
    expect(svg).toContain('viewBox="0 0 760 260"')
    expect(visible(svg)).toContain('Toma 1')
    expect(visible(svg)).toContain('Nuevos sitios')
    expect(svg).not.toContain('font-weight="700"')
  })
  it('un nombre largo con sitio se parte en líneas y se lee entero', () => {
    const largo = 'Toma de diciembre con el grupo entero en el patio'
    const svg = trayectoriaSvg({ puntos: tomas(4, i => `${largo} ${i + 1}`), eventos: [] })
    for (let i = 1; i <= 4; i++) expect(visible(svg)).toContain(`${largo} ${i}`)
    expect(svg).not.toContain('font-weight="700"')
  })
  it('si no caben, pasan enteros a la leyenda con su clave, y la gráfica crece', () => {
    const titulo = (i: number) => `Toma de diciembre con el grupo entero en ${i + 1}`
    const eventos = Array.from({ length: 7 }, (_, i) => ({ fecha: `2026-${String(9 + Math.floor(i / 2)).padStart(2, '0')}-${i % 2 ? 25 : 12}`, texto: `Cambio de sitios de diciembre con el gru ${i + 1}` }))
    const svg = trayectoriaSvg({ puntos: tomas(8, titulo), eventos })
    const alto = Number(/viewBox="0 0 760 (\d+(?:\.\d+)?)"/.exec(svg)?.[1])
    expect(alto).toBeGreaterThan(260)
    for (let i = 0; i < 8; i++) expect(visible(svg)).toContain(titulo(i))
    for (const e of eventos) expect(visible(svg)).toContain(e.texto)
    // la clave de la leyenda va en negrita: 8 tomas (1-8) y 7 eventos (a-g)
    expect(svg.match(/font-weight="700"/g)).toHaveLength(15)
    // y el nombre completo sigue en <title> para el ratón
    expect(svg).toContain(`<title>${titulo(0)}</title>`)
  })
  it('una palabra interminable no rompe nada: se trocea en la leyenda', () => {
    const svg = trayectoriaSvg({ puntos: tomas(8, i => `${'Supercalifragilisticoespialidoso'.repeat(4)}${i}`), eventos: [] })
    expect(visible(svg).replace(/ /g, '')).toContain('Supercalifragilisticoespialidoso'.repeat(4) + '7')
  })
  it('sigue sin dibujar nada con menos de dos tomas y escapa el texto', () => {
    expect(trayectoriaSvg({ puntos: tomas(1, () => 'Sola'), eventos: [] })).toBe('')
    expect(trayectoriaSvg({ puntos: tomas(2, () => 'A <b> & "c"'), eventos: [] })).toContain('A &lt;b&gt; &amp; &quot;c&quot;')
  })
})
