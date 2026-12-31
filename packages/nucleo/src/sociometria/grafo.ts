/**
 * Disposición de fuerzas para el grafo del grupo. Puro y determinista: la
 * misma semilla da la misma figura, así el informe impreso y la pantalla
 * coinciden. Fruchterman-Reingold simplificado con enfriamiento lineal y
 * gravedad hacia el centro.
 *
 * Tres cuidados para que la figura se lea:
 * - La repulsión solo actúa entre nodos cercanos (variante de rejilla del
 *   propio algoritmo). Sin ese tope, las pandillas sin vínculos entre sí se
 *   empujaban hasta el límite del lienzo y quedaban aplastadas contra él.
 * - El límite es blando: cerca del margen el borde empuja hacia dentro. El
 *   recorte duro sigue debajo, solo como garantía de no salir del lienzo.
 * - Al final se separan las cajas (círculo más nombre) que se pisan, si el
 *   llamante dice cuánto ocupa cada nodo. Sin tamaños, no se toca nada.
 */
export interface NodoGrafo {
  id: string
  /** Peso para el tamaño: elecciones recibidas. */
  peso: number
  /** Radio con el que se dibuja el círculo, en unidades del lienzo. */
  radio?: number
  /** Ancho del nombre que se escribe centrado bajo el círculo. */
  anchoEtiqueta?: number
}
export interface AristaGrafo {
  de: string
  a: string
  reciproca: boolean
}
export interface Posicion {
  id: string
  x: number
  y: number
}

/** Generador pseudoaleatorio determinista (mulberry32). */
export function azarSemilla(semilla: number): () => number {
  let a = semilla >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Alcance de la repulsión, en veces la distancia ideal entre nodos. */
const ALCANCE_REPULSION = 2.5
/** Anchura de la banda en la que el borde empuja, en veces la distancia ideal. */
const BANDA_PARED = 0.5
/**
 * Al separar dos cajas se prefiere moverlas en horizontal: el lienzo es
 * apaisado y los nombres son anchos y bajos, así que en vertical se acaba
 * antes el sitio.
 */
const SESGO_HORIZONTAL = 2

export interface OpcionesGrafo {
  ancho: number
  alto: number
  iteraciones?: number
  semilla?: number
  margen?: number
  /** Alto de la línea del nombre bajo el círculo. Si es 0 o falta, no hay nombre que proteger. */
  altoEtiqueta?: number
  /** Aire mínimo entre dos cajas (círculo más nombre). */
  holgura?: number
}

export function disponerGrafo(nodos: NodoGrafo[], aristas: AristaGrafo[], opciones: OpcionesGrafo): Posicion[] {
  const n = nodos.length
  if (n === 0) return []
  const { ancho, alto } = opciones
  const margen = opciones.margen ?? 40
  const iteraciones = opciones.iteraciones ?? 300
  const azar = azarSemilla(opciones.semilla ?? 7)
  const indice = new Map(nodos.map((nd, i) => [nd.id, i]))
  const x = new Float64Array(n)
  const y = new Float64Array(n)
  for (let i = 0; i < n; i++) {
    x[i] = margen + azar() * (ancho - 2 * margen)
    y[i] = margen + azar() * (alto - 2 * margen)
  }
  const area = (ancho - 2 * margen) * (alto - 2 * margen)
  const k = Math.sqrt(area / n) * 0.8
  const enlaces: [number, number, number][] = []
  for (const ar of aristas) {
    const i = indice.get(ar.de)
    const j = indice.get(ar.a)
    if (i === undefined || j === undefined || i === j) continue
    enlaces.push([i, j, ar.reciproca ? 1.6 : 1])
  }
  const dx = new Float64Array(n)
  const dy = new Float64Array(n)
  const calor = Math.max(ancho, alto) / 8
  let temperatura = calor
  const cx = ancho / 2
  const cy = alto / 2
  // más allá de este alcance dos nodos no se repelen: los grupos sueltos se
  // quedan a una distancia legible en vez de huir hacia los bordes
  const alcance = ALCANCE_REPULSION * k
  for (let it = 0; it < iteraciones; it++) {
    dx.fill(0)
    dy.fill(0)
    // repulsión entre todos
    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        let ex = x[i]! - x[j]!
        let ey = y[i]! - y[j]!
        let d = Math.hypot(ex, ey)
        if (d < 0.01) {
          ex = azar() - 0.5
          ey = azar() - 0.5
          d = 0.01
        }
        if (d > alcance) continue
        const f = (k * k) / d
        dx[i]! += (ex / d) * f
        dy[i]! += (ey / d) * f
        dx[j]! -= (ex / d) * f
        dy[j]! -= (ey / d) * f
      }
    }
    // atracción por arista
    for (const [i, j, peso] of enlaces) {
      const ex = x[i]! - x[j]!
      const ey = y[i]! - y[j]!
      const d = Math.hypot(ex, ey) || 0.01
      const f = ((d * d) / k) * peso
      dx[i]! -= (ex / d) * f
      dy[i]! -= (ey / d) * f
      dx[j]! += (ex / d) * f
      dy[j]! += (ey / d) * f
    }
    // gravedad
    for (let i = 0; i < n; i++) {
      dx[i]! += (cx - x[i]!) * 0.05
      dy[i]! += (cy - y[i]!) * 0.05
    }
    // límite blando: cerca del margen el borde empuja hacia dentro como si
    // fuera otro nodo, así nadie se queda clavado en el recorte duro
    for (let i = 0; i < n; i++) {
      dx[i]! += pared(x[i]! - margen, k) - pared(ancho - margen - x[i]!, k)
      dy[i]! += pared(y[i]! - margen, k) - pared(alto - margen - y[i]!, k)
    }
    for (let i = 0; i < n; i++) {
      const d = Math.hypot(dx[i]!, dy[i]!) || 0.01
      const paso = Math.min(d, temperatura)
      x[i] = Math.min(ancho - margen, Math.max(margen, x[i]! + (dx[i]! / d) * paso))
      y[i] = Math.min(alto - margen, Math.max(margen, y[i]! + (dy[i]! / d) * paso))
    }
    // enfriamiento lineal hasta cero: al acabar, los nodos ya no se mueven.
    // (Antes se multiplicaba por 1 - 1/iteraciones, que se queda en calor/e:
    // la figura final era una foto de nodos que aún saltaban 35 unidades.)
    temperatura = calor * (1 - (it + 1) / iteraciones)
  }
  separarCajas(nodos, x, y, opciones)
  return nodos.map((nd, i) => ({ id: nd.id, x: Math.round(x[i]! * 10) / 10, y: Math.round(y[i]! * 10) / 10 }))
}

/** Empuje del borde sobre un nodo que está a `d` del límite; nulo fuera de la banda. */
function pared(d: number, k: number): number {
  return d < BANDA_PARED * k ? (k * k) / Math.max(1, d) : 0
}

/**
 * Aparta lo justo las cajas que se pisan. La caja de un nodo es el círculo
 * más el nombre que lleva debajo. Cada pareja se separa por el eje en el que
 * menos hay que moverla, mitad cada uno, y nadie sale del lienzo: ni el
 * círculo ni el nombre. Determinista y sin azar: mismo resultado siempre.
 */
function separarCajas(nodos: NodoGrafo[], x: Float64Array, y: Float64Array, o: OpcionesGrafo): void {
  const n = nodos.length
  const altoEtiqueta = o.altoEtiqueta ?? 0
  if (!nodos.some(nd => (nd.radio ?? 0) > 0 || (nd.anchoEtiqueta ?? 0) > 0)) return
  const margen = o.margen ?? 40
  const holgura = o.holgura ?? 4
  // media caja a cada lado, y cuánto ocupa por encima y por debajo del centro
  const medio = nodos.map(nd => Math.max(nd.radio ?? 0, altoEtiqueta > 0 ? (nd.anchoEtiqueta ?? 0) / 2 : 0))
  const arriba = nodos.map(nd => nd.radio ?? 0)
  const abajo = nodos.map(nd => (nd.radio ?? 0) + altoEtiqueta)
  const dentro = (i: number) => {
    // el margen manda; si el nombre es más ancho que el margen, manda el nombre
    const mx = Math.min(o.ancho / 2, Math.max(margen, medio[i]! + holgura))
    x[i] = Math.min(o.ancho - mx, Math.max(mx, x[i]!))
    const arr = Math.min(o.alto / 2, Math.max(margen, arriba[i]! + holgura))
    const aba = Math.min(o.alto / 2, Math.max(margen, abajo[i]! + holgura))
    y[i] = Math.min(o.alto - aba, Math.max(arr, y[i]!))
  }
  for (let i = 0; i < n; i++) dentro(i)
  for (let vuelta = 0; vuelta < 400; vuelta++) {
    let movido = false
    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        const ex = x[j]! - x[i]!
        const sx = medio[i]! + medio[j]! + holgura - Math.abs(ex)
        if (sx <= 0) continue
        // en vertical la caja no es simétrica: el nombre cuelga por debajo
        const ey = y[j]! - y[i]!
        const sy = (ey >= 0 ? abajo[i]! + arriba[j]! : arriba[i]! + abajo[j]!) + holgura - Math.abs(ey)
        if (sy <= 0) continue
        movido = true
        if (sx < sy * SESGO_HORIZONTAL) {
          const s = (ex >= 0 ? 1 : -1) * (sx / 2 + 0.05)
          x[i] = x[i]! - s
          x[j] = x[j]! + s
        } else {
          const s = (ey >= 0 ? 1 : -1) * (sy / 2 + 0.05)
          y[i] = y[i]! - s
          y[j] = y[j]! + s
        }
        dentro(i)
        dentro(j)
      }
    }
    if (!movido) break
  }
}
