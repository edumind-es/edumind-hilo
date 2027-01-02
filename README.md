# Hilo

[![Hilo. ¿Quién queda fuera? Míralo antes de agrupar.](docs/capturas/portada.jpg)](https://hilos.edumind.es)

Un sociograma de aula: cada alumno dice con quién quiere trabajar o jugar, y tú ves el mapa del grupo.
Se abre en el navegador, es gratis y no pide cuenta.

**[Abrir Hilo](https://hilos.edumind.es)** · [Tus datos](#dónde-están-los-datos) · [Escribir a Luis](mailto:contacto@edumind.es)

## Preguntar y ver el mapa

![Una alumna elige a sus compañeros en cuatro preguntas y después aparece el mapa del grupo](docs/capturas/responder-y-ver.gif)

Cada alumno responde en un par de toques. Cuando acaban, ves quién elige a quién y a quién no ha elegido nadie.
En la imagen va acelerado.

## Así es por dentro

| | |
|---|---|
| [![Pregunta con quince nombres y dos elegidos](docs/capturas/pregunta.png)](docs/capturas/pregunta.png)<br>**Lo que ve el alumnado**<br>Una pregunta y una lista. Nunca los resultados. | [![Mapa de elecciones con tres subgrupos](docs/capturas/grafo.png)](docs/capturas/grafo.png)<br>**El mapa**<br>Línea gruesa: se eligen los dos. Borde rojo: nadie le ha elegido. |
| [![Cifras del grupo y lista de atención con dos nombres](docs/capturas/cifras.png)](docs/capturas/cifras.png)<br>**A quién mirar primero**<br>Los nombres que no ha elegido nadie. | [![Comparación de dos tomas del mismo grupo](docs/capturas/comparar.png)](docs/capturas/comparar.png)<br>**Antes y después**<br>Repites las preguntas y ves qué ha cambiado. |
| [![Ficha de un alumno, de cero a dos elecciones](docs/capturas/ficha.png)](docs/capturas/ficha.png)<br>**Cada alumno en el tiempo**<br>Con tus notas y lo que ha pasado en el grupo. | [![Hoja impresa con una cuadrícula de nombres](docs/capturas/hoja.png)](docs/capturas/hoja.png)<br>**También en papel**<br>Imprimes la hoja, la marcan y la lees con la cámara. |

Los nombres y los datos de las capturas son inventados.

## Qué más hace

- **Recoge las respuestas de seis formas**: pasando tu dispositivo, con tablets, en papel, tecleándolas, por el aula virtual o desde una hoja de cálculo.
- **Pregunta en castellano, gallego o inglés**, con palabras distintas según la edad.
- **No deja preguntar «con quién no quieres estar» en Primaria.** En Secundaria hay que activarlo a propósito.
- **Prepara un informe del grupo** para tutoría u orientación.
- **Funciona sin conexión** después de abrirlo una vez.

## Antes de usarlo en clase

El mapa enseña cómo está el grupo ese día. No dice por qué, ni es un diagnóstico, ni detecta el acoso. Contrástalo con lo que ves en clase y, si te preocupa algo, con orientación.

- Habla antes con tu centro e informa a las familias: son datos delicados de menores.
- No enseñes los resultados al alumnado ni proyectes el mapa.
- Usa solo nombres de pila.

Todavía falta por comprobar la lectura de hojas en papel con fotos hechas en un aula y la entrega por un aula virtual real. El gallego no lo ha revisado un hablante nativo.

## Dónde están los datos

Se guardan en tu navegador, en tu dispositivo. La aplicación no los envía a ningún servidor.

Hay dos riesgos que debes conocer:

- **Si borras los datos del navegador o pierdes el dispositivo, los pierdes.** Haz copias desde Ajustes y ponles contraseña: así van cifradas.
- **Lo que sacas tú puede llevar nombres a la vista.** El código que proyectas para las tablets y el enlace para el aula virtual llevan la lista del grupo, con los códigos de cada uno, sin cifrar. También se leen los nombres en el informe, en las hojas impresas y en una copia sin contraseña. Compártelos solo con quien deba verlos.

El detalle está en [Privacidad](PRIVACIDAD.md).

## ¿Qué necesitas?

| Tu caso | Ve aquí |
|---|---|
| Quiero verlo antes de usarlo | [Abre Hilo](https://hilos.edumind.es) y crea un grupo con nombres inventados |
| Solo tengo un dispositivo | «Responder en este dispositivo»: se lo van pasando |
| No tengo tablets | Imprime la hoja de grupo, o anota y usa «Transcribir» |
| Ya tengo la lista en MiClase | Hilo importa los grupos desde su copia |
| Tengo que explicarlo en el centro | [Privacidad](PRIVACIDAD.md), con lo que guarda y lo que sale |
| Algo falla o no se entiende | [Cuéntalo aquí](https://github.com/edumind-es/edumind-hilo/issues), sin datos de alumnado |

## ¿Puedo usarla en mi clase?

Sí. Es gratis y no tienes que pedir permiso. Úsala con tu alumnado y compártela con tu claustro y con quien quieras.

**¿Puedo adaptarla?** También. Si publicas tu versión, mantén la misma licencia libre y cita el original.

**¿Y el logo de EDUmind?** Déjalo tal cual. Puedes usar la app y compartirla gratis con su nombre y su logo, sin pedir permiso ni deber nada. Si la modificas y publicas tu versión, ponle [otro nombre y otro logo](TRADEMARKS.md), para que se sepa que es tuya. Si quieres vender algo con la marca EDUmind, escríbeme antes.

Hilo es un proyecto personal, no un producto oficial de ninguna administración.

**EDUmind® · Luis Vilela Acuña**

<sub>[Software libre](LICENSE): AGPL-3.0 o posterior, o EUPL-1.2, a tu elección. EDUmind® es marca registrada; puedes compartir gratis la app original con su nombre y su logo.</sub>

<details>
<summary><b>Para quien programa</b></summary>

### Qué hace

- **Grupos** creados pegando una lista de nombres. Cada alumno recibe un código
  de cinco caracteres, que lo identifica en las respuestas que vuelven al
  docente (QR de vuelta, hoja de marcas, entrega de la prueba).
- **Cuestionario aséptico** por situaciones (equipo, recreo, ayuda, espejo,
  viaje), en tres registros por edad y en castellano, gallego e inglés. Sin
  motivo, sin ranking, sin resultados para el alumnado. Nominaciones negativas
  bloqueadas en Primaria por diseño; en Secundaria solo por activación expresa.
- **Preguntas propias y catálogo.** El docente añade sus preguntas
  (preferencia o percepción), las guarda como cuestionario reutilizable, o parte
  de un instrumento del catálogo con referencia científica: Moreno, Coie y
  Dodge, percepción sociométrica, amistad recíproca, Bull-S (bloque
  sociométrico), equipos cooperativos.
- **Seis formas de recoger, ninguna necesita servidor**: en el dispositivo del
  docente pasándolo de mano en mano; con tablets, proyectando un QR que lleva
  la lista y leyendo con la cámara el QR de respuesta de cada tablet; con
  hojas de marcas impresas que la cámara lee; transcribiendo del papel con un
  teclado rápido; con una prueba por el aula virtual cuyas entregas vienen
  cifradas con la clave pública del docente; o importando una matriz CSV de
  otra herramienta.
- **Análisis en el navegador**: matriz sociométrica, elecciones recibidas,
  reciprocidad, cohesión, ajuste perceptivo, subgrupos, puentes y lista de
  atención. Con negativas, los tipos de Coie y Dodge.
- **Lectura en el tiempo**: comparador de dos tomas y trayectoria de cada
  alumno con los eventos del grupo sobre la misma línea. Informe de grupo
  autocontenido en HTML.
- **Copia de seguridad** cifrada con contraseña (AES-256), importable en otro
  dispositivo con fusión por fecha de modificación. Importa grupos desde
  MiClase y listas desde CSV.
- **Cuestionario en castellano, gallego e inglés**, en tres registros por edad.
- **Funciona sin conexión**: aplicación web instalable (PWA). No carga nada de ningún origen
  externo; el CI lo comprueba.

Lo que queda (compilar la app nativa, validar la hoja de marcas en aula) está en [ROADMAP.md](ROADMAP.md). El diseño completo, con la
justificación pedagógica y la arquitectura, está en
[docs/lamina-diseno.html](docs/lamina-diseno.html).

### Arquitectura en tres líneas

```
packages/nucleo/   Modelo, esquemas Zod, cuestionario es/gl, códigos, motor
                   sociométrico, codificación compacta. Puro. Sin navegador.
apps/web/          PWA React + Vite. Portal del docente (EDUmind-Lámina) y
                   pantalla del alumnado (EDUmind-Alumno). IndexedDB vía Dexie.
```

No hay tercera línea: no existe backend. Hasta la 1.6 hubo un buzón ciego
opcional (`apps/api`); se retiró en la 1.7 porque el QR de vuelta por cámara y
la copia de seguridad cifrada cubren lo mismo sin ningún servidor. Ver
[ARQUITECTURA.md](ARQUITECTURA.md).

### Arrancar en local

Requiere **Node 22** o superior.

```bash
git clone https://github.com/edumind-es/edumind-hilo.git
cd edumind-hilo
npm install
git config core.hooksPath .githooks   # ganchos: pruebas rápidas y guardián de secretos
npm run dev                            # http://localhost:5190
```

```bash
npm test          # cadenas prohibidas + núcleo + web
npm run typecheck
npm run build     # apps/web/dist
```

### Cómo modificarlo

Todo el código está en español y cada módulo explica en su cabecera qué hace
y por qué. El detalle está en [ARQUITECTURA.md](ARQUITECTURA.md) §«Cómo
ampliar»; en corto:

- **Una situación nueva del cuestionario**: añadirla a `SITUACIONES`
  (`packages/nucleo/src/tipos.ts`) y escribir sus textos en
  `packages/nucleo/src/cuestionario/textos.ts`, en los tres idiomas y tres
  registros; la prueba falla hasta que estén todos. Las preguntas propias del docente no necesitan
  código: se crean en la propia toma.
- **Un instrumento nuevo en el catálogo**: una entrada más en
  `packages/nucleo/src/catalogo/index.ts`, con su referencia.
- **Un idioma nuevo**: en el núcleo, añadirlo a `IDIOMAS` y a `CUESTIONARIOS`
  y `TEXTOS_ALUMNO`; en el portal, un diccionario más en
  `apps/web/src/i18n/` (patrón gettext: la clave es el castellano; lo que
  falte sale en castellano, así nada se rompe).
- **Un índice sociométrico nuevo**: función pura en
  `packages/nucleo/src/sociometria/` con su prueba.
- **Una forma nueva de recoger respuestas**: produce elecciones por código de
  alumno y llama a `registrarDesdeCodigos` (`apps/web/src/db/recoger.ts`).
- **Tipografías y colores**: `apps/web/public/fonts/` (con su `OFL.txt`) y los
  tokens de `apps/web/src/estilos/base.css` (portal) y `alumno.css` (alumnado).
  Los tokens «-tinta» cumplen contraste AA para texto; no los cambies por los
  colores de las franjas.
- **Compilar y publicar**: `npm ci && npm run build` deja `apps/web/dist`, que
  se sirve desde cualquier servidor web estático con HTTPS (ver
  [DESPLIEGUE.md](DESPLIEGUE.md)). La PWA funciona sin conexión tras la
  primera visita.
- **Añadir algo con servidor**: no lo hagas en este repositorio. La prueba
  `pruebas/sin-servidor.mjs` corta cualquier ruta `/api/` en la compilación, a
  propósito: la garantía de privacidad de Hilo es que no hay servidor.

### Documentación

| Documento | Para qué |
|---|---|
| [PRIVACIDAD.md](PRIVACIDAD.md) | Qué datos se tratan, dónde viven y quién puede leerlos |
| [ARQUITECTURA.md](ARQUITECTURA.md) | Decisiones técnicas, invariantes y cómo ampliar |
| [ROADMAP.md](ROADMAP.md) | Qué está hecho y qué viene, por fases |
| [DESPLIEGUE.md](DESPLIEGUE.md) | Puesta en producción como sitio estático |
| [CONTRIBUTING.md](CONTRIBUTING.md) | Cómo colaborar |
| [CREDITS.md](CREDITS.md) | Material ajeno: tipografías (OFL), bibliotecas y sus licencias |
| [docs/lamina-diseno.html](docs/lamina-diseno.html) | Lámina de aplicación FIG. 13: el diseño completo |
| [docs/EVALUACION.md](docs/EVALUACION.md) | Qué se comprobó al cerrar cada fase y qué queda sin comprobar |

### Hecho con IA

Este recurso se ha desarrollado con *vibe coding* con asistencia de IA (Claude
Code y ChatGPT). Lo que ha comprobado el autor:

- **Pruebas automáticas**: 85 (58 del núcleo y 27 de la web), que corren en local (`npm test`) y en el CI de GitHub Actions en cada cambio,
  junto con los tipos estrictos y la compilación.
- **Dos guardias del repositorio**: ninguna cadena prohibida en la firma
  (`pruebas/cadenas-prohibidas.mjs`) y ningún origen externo en la app
  compilada (`pruebas/sin-origenes-externos.mjs`).
- **Textos que ve el alumnado**: revisados por el autor y protegidos por una
  prueba (sin motivo, sin ranking, sin la palabra «sociograma»).
- **Referencias del catálogo**: contrastadas una a una contra fichas
  editoriales y bibliográficas ([docs/EVALUACION.md](docs/EVALUACION.md) §1.5.1).
- **Licencias del material ajeno**: revisadas y acreditadas en
  [CREDITS.md](CREDITS.md).
- **Ejecución en navegador**, fase a fase, y uso real de la fase 0 por el
  autor, con lo que quedó sin comprobar escrito en
  [docs/EVALUACION.md](docs/EVALUACION.md) (la traducción al gallego no la ha
  revisado un hablante nativo; la hoja de marcas, solo con hojas sintéticas).
- **Accesibilidad**: axe-core (WCAG 2.x A/AA) sobre 19 pantallas de la app
  compilada, 0 violaciones, y recorrido completo con teclado (2026-09-26).

Política de uso de IA de EDUmind: https://edumind.es/es/legal/ia

### Colaborar

Se agradece especialmente la ayuda del profesorado y de orientación en:

- **Probar en aula real** y contar qué falla, en
  [Issues](https://github.com/edumind-es/edumind-hilo/issues).
- **Revisar la redacción de las situaciones**: son el corazón del instrumento.
- **Traducción** (catalán, euskera, valenciano, inglés).
- Código: ver [CONTRIBUTING.md](CONTRIBUTING.md).

### Licencia

Licencia doble **AGPL-3.0-or-later** *o* **EUPL-1.2**. Ver [LICENSE](LICENSE) y [NOTICE](NOTICE). El material ajeno (tipografías OFL y bibliotecas) está acreditado en [CREDITS.md](CREDITS.md).

</details>
