import { azarSemilla, disponerGrafo } from './grafo'

describe('disposición del grafo', () => {
  const nodos = Array.from({ length: 12 }, (_, i) => ({ id: `n${i}`, peso: i % 4 }))
  const aristas = [
    { de: 'n0', a: 'n1', reciproca: true }, { de: 'n1', a: 'n2', reciproca: true }, { de: 'n0', a: 'n2', reciproca: true },
    { de: 'n5', a: 'n6', reciproca: true }, { de: 'n6', a: 'n7', reciproca: false },
  ]
  it('es determinista y queda dentro del lienzo', () => {
    const a = disponerGrafo(nodos, aristas, { ancho: 600, alto: 400, semilla: 3 })
    const b = disponerGrafo(nodos, aristas, { ancho: 600, alto: 400, semilla: 3 })
    expect(a).toEqual(b)
    for (const p of a) {
      expect(p.x).toBeGreaterThanOrEqual(40)
      expect(p.x).toBeLessThanOrEqual(560)
      expect(p.y).toBeGreaterThanOrEqual(40)
      expect(p.y).toBeLessThanOrEqual(360)
    }
  })
  it('los unidos acaban más cerca que los sueltos', () => {
    const pos = new Map(disponerGrafo(nodos, aristas, { ancho: 600, alto: 400 }).map(p => [p.id, p]))
    const d = (a: string, b: string) => Math.hypot(pos.get(a)!.x - pos.get(b)!.x, pos.get(a)!.y - pos.get(b)!.y)
    const unidos = (d('n0', 'n1') + d('n1', 'n2') + d('n5', 'n6')) / 3
    const sueltos = (d('n3', 'n9') + d('n4', 'n10') + d('n8', 'n11')) / 3
    expect(unidos).toBeLessThan(sueltos)
  })
  it('las pandillas sin vínculos entre sí no acaban pegadas al borde', () => {
    // cuatro pandillas cerradas de cuatro: antes se repelían hasta el recorte del lienzo
    const islas = Array.from({ length: 16 }, (_, i) => ({ id: `p${i}`, peso: 2 }))
    const lazos = islas.flatMap((_, i) => islas.slice(i + 1).filter((_, j) => Math.floor(i / 4) === Math.floor((i + 1 + j) / 4)).map(o => ({ de: `p${i}`, a: o.id, reciproca: true })))
    expect(lazos).toHaveLength(24)
    let pegados = 0
    for (let semilla = 1; semilla <= 20; semilla++) {
      for (const p of disponerGrafo(islas, lazos, { ancho: 760, alto: 520, margen: 46, semilla })) {
        if (p.x <= 48 || p.x >= 712 || p.y <= 48 || p.y >= 472) pegados++
      }
    }
    expect(pegados).toBe(0)
  })
  it('con tamaños, ni los círculos ni los nombres se pisan ni se salen del lienzo', () => {
    // 28 nodos con nombres cortos y largos (de 20 a 150 de ancho) y un grafo denso
    const clase = Array.from({ length: 28 }, (_, i) => ({ id: `c${i}`, peso: i % 5, radio: 9 + (i % 5) * 3, anchoEtiqueta: i % 4 === 0 ? 150 - i : 20 + i }))
    const elecciones = clase.flatMap((_, i) => [1, 3, 8].map(salto => ({ de: `c${i}`, a: `c${(i + salto) % 28}`, reciproca: salto === 1 && i % 2 === 0 })))
    const alto = 16
    for (let semilla = 1; semilla <= 20; semilla++) {
      const pos = disponerGrafo(clase, elecciones, { ancho: 760, alto: 520, margen: 46, semilla, altoEtiqueta: alto })
      const cajas = pos.map((p, i) => ({ x0: p.x - Math.max(clase[i]!.radio, clase[i]!.anchoEtiqueta / 2), x1: p.x + Math.max(clase[i]!.radio, clase[i]!.anchoEtiqueta / 2), y0: p.y - clase[i]!.radio, y1: p.y + clase[i]!.radio + alto }))
      for (const c of cajas) {
        expect(c.x0).toBeGreaterThanOrEqual(0)
        expect(c.x1).toBeLessThanOrEqual(760)
        expect(c.y0).toBeGreaterThanOrEqual(0)
        expect(c.y1).toBeLessThanOrEqual(520)
      }
      let pisadas = 0
      for (let i = 0; i < cajas.length; i++) {
        for (let j = i + 1; j < cajas.length; j++) {
          const a = cajas[i]!
          const b = cajas[j]!
          if (a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1) pisadas++
        }
      }
      expect(pisadas).toBe(0)
    }
  })
  it('con tamaños sigue siendo determinista', () => {
    const con = nodos.map((nd, i) => ({ ...nd, radio: 10 + nd.peso * 2, anchoEtiqueta: 30 + i * 9 }))
    const a = disponerGrafo(con, aristas, { ancho: 600, alto: 400, semilla: 5, altoEtiqueta: 16 })
    const b = disponerGrafo(con, aristas, { ancho: 600, alto: 400, semilla: 5, altoEtiqueta: 16 })
    expect(a).toEqual(b)
  })
  it('el azar con semilla se repite', () => {
    const a = azarSemilla(42)
    const b = azarSemilla(42)
    expect([a(), a(), a()]).toEqual([b(), b(), b()])
  })
  it('acepta un grafo vacío y uno de un nodo', () => {
    expect(disponerGrafo([], [], { ancho: 100, alto: 100 })).toEqual([])
    expect(disponerGrafo([{ id: 'a', peso: 0 }], [], { ancho: 100, alto: 100 })).toHaveLength(1)
  })
})
