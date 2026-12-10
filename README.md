# yConFi

Web personal de ciberseguridad de Ricardo Hidalgo Bejarano: portfolio y walkthroughs interactivos
en los que **cada parte de cada comando tiene un tooltip** con lo que hace.

- Publicada en: <https://yconfi.github.io>
- Hecha con [Astro](https://docs.astro.build) 7 y MDX, sin frameworks de CSS.

> Solo se publican soluciones de máquinas y retos **retirados**, según las normas de cada plataforma.

## Requisitos

- Node.js **22.12 o superior** (lo exige Astro 7).
- npm.

## Comandos

| Comando           | Qué hace                                                                      |
| ----------------- | ----------------------------------------------------------------------------- |
| `npm install`     | Instala las dependencias (solo la primera vez o al cambiar `package.json`).   |
| `npm run dev`     | Servidor local en <http://localhost:4321>. **Muestra los borradores.**        |
| `npm run build`   | Genera la web publicable en `dist/`. **Nunca incluye borradores.**            |
| `npm run preview` | Sirve `dist/` para revisar exactamente lo que se publicará.                   |
| `npm test`        | Ejecuta todos los tests (incluye compilaciones reales, tarda unos segundos).  |

## Estructura

```text
public/
└─ fuentes/                 # IBM Plex en .woff2 y su licencia (no se pide nada a terceros)
src/
├─ content/
│  ├─ walkthroughs/         # un .mdx por máquina (plantilla.mdx = plantilla, siempre borrador)
│  ├─ proyectos/            # un .mdx por proyecto
│  └─ certificaciones/      # un .yml por certificación (plantilla.yml = plantilla, siempre borrador)
├─ content.config.ts        # esquema del frontmatter (usa las listas de data/valores.ts)
├─ data/
│  ├─ comandos.ts           # diccionario de herramientas, opciones y operadores
│  ├─ valores.ts            # plataformas, dificultades, sistemas, series y estados
│  └─ site.ts               # nombre, enlaces y perfiles de plataformas
├─ i18n/                    # idiomas, rutas, etiquetas y textos de la interfaz
│  └─ textos/               # es.ts (original) y en.ts (misma forma)
├─ components/              # Cmd, Pista, Ruta, Avatar, tarjetas, cabecera, pie…
│  └─ paginas/              # el contenido de cada página, una sola vez para los dos idiomas
├─ lib/comando/             # tokenizador, analizador y validación de <Cmd>
├─ lib/diccionario.ts       # cuentas del diccionario (se usan en /diccionario/ y en la portada)
├─ pages/                   # rutas: las de la raíz en castellano y las de en/ en inglés
└─ styles/global.css        # tokens de color, tipografía y estilos base
tests/                      # tests con Vitest
```

---

## Idiomas

La web está en castellano y en inglés. El castellano va en la raíz (`/walkthroughs/`) y el inglés con
prefijo y los segmentos traducidos (`/en/walkthroughs/`, `/en/techniques/`). Ninguna URL en castellano
cambió al añadir el inglés.

**Una página, dos idiomas.** El contenido de cada página está una sola vez, en
`src/components/paginas/`, y recibe `idioma`. Lo de `src/pages/` son envoltorios de tres líneas que
solo eligen el idioma. Si añades una página, añade su componente y sus dos envoltorios.

**Dónde va cada cosa:**

| Qué | Dónde |
| --- | --- |
| Textos de la interfaz | `src/i18n/textos/es.ts` y `en.ts` |
| Rutas de cada sección | `src/i18n/rutas.ts` |
| Dificultades, sistemas, estados, categorías y técnicas | `src/i18n/etiquetas.ts` |
| Idiomas, `lang`, `og:locale` | `src/i18n/idiomas.ts` |

**Reglas:**

- `es.ts` es el original: define qué claves hay. `en.ts` tiene que tener **exactamente las mismas**
  (`tests/i18n.test.ts` falla si no).
- Las claves que acaban en `Html` se pintan con `set:html`; las que acaban en `Plantilla` llevan huecos
  `{asi}` y se rellenan con `rellenar()`, que falla si sobra o falta alguno.
- Lo **canónico es el castellano**: es lo que se escribe en el frontmatter, lo que viaja en los `data-*`
  y en la URL de los filtros, y la clave de las tablas de traducción. Solo se traduce lo que se ve.
- Si falta una traducción de una etiqueta, **`npm run build` falla** a propósito: vale más que no
  compile a publicar media página en el otro idioma.
- Los scripts del navegador (`cmd.ts`, `filtros.ts`) son comunes a los dos idiomas: reciben sus textos
  en `data-*` desde la página, no importan `src/i18n/`.
- **El diccionario está entero en los dos idiomas.** Cada texto es `{ es, en }` (tipo `Texto` en
  `src/lib/comando/tipos.ts`) y `enIdioma()` elige el del idioma de la página. Un texto que sea una
  cadena a secas se sigue mostrando en castellano y la página en inglés avisa de cuántas entradas
  faltan, con la cuenta sacada del propio diccionario: así se puede traducir poco a poco sin publicar
  nunca un número falso.
- Los walkthroughs y los proyectos **todavía están solo en castellano**: las páginas en inglés lo
  avisan con `.aviso-idioma` en lugar de disimularlo.

---

## Diseño

Todo el diseño sale de `src/styles/global.css`; las páginas y los componentes solo usan sus variables.

### Colores y tema

Cada color se escribe **una sola vez**, con los dos valores juntos:

```css
--bg: light-dark(#ffffff, #0c1116);
```

Cuál de los dos se usa lo decide `color-scheme`, no una media query:

| `<html>`             | `color-scheme` | Resultado                 |
| -------------------- | -------------- | ------------------------- |
| sin `data-theme`     | `light dark`   | **el tema del sistema**   |
| `data-theme="light"` | `light`        | siempre claro             |
| `data-theme="dark"`  | `dark`         | siempre oscuro            |

El botón de la cabecera (`ThemeToggle.astro`) escribe `data-theme` y lo guarda en `localStorage`;
`BaseLayout.astro` lo aplica con un script en línea **antes de pintar**, para que no haya parpadeo.
Quien no toque el botón sigue viendo lo que tenga configurado en su sistema.

Para añadir un color, añade la variable al bloque `:root` con `light-dark(claro, oscuro)` y comprueba
que el contraste llega a 4,5:1 en los dos temas.

### Tipografía

**IBM Plex Sans** para el texto e **IBM Plex Mono** para comandos, datos y etiquetas. Los archivos
están en `public/fuentes/` (unos 145 KB en total), así que la web no pide nada a Google ni a ningún
otro servidor. La licencia (SIL OFL 1.1) va al lado, en `LICENCIA-IBM-Plex.txt`.

Sans es una fuente **variable**: un solo archivo por subconjunto cubre de 100 a 700. De Mono se
guardan dos pesos, 400 y 600. De cada familia hay dos archivos, `latin` y `latin-ext`: el navegador
solo descarga el que necesite según los caracteres de la página.

### Marca: logo, avatar y estilo

- **Logo** (el escudo con pistas de circuito): `src/components/Logo.astro`, en SVG y del color del texto.
  Es una recreación a mano del logo de la bandana y del banner de LinkedIn. El mismo dibujo, sobre fondo
  marino, es el favicon (`public/favicon.svg`, `favicon-32.png` y `apple-touch-icon.png`).
- **Avatar**: `src/assets/avatar/ricardo.webp`. Lo usan la portada y `Avatar.astro`; para cambiarlo basta con
  sustituir ese archivo.
- **Estilo «Circuito»**: los colores (marino, acero y lima) y los radios están en los tokens de
  `src/styles/global.css`. Los títulos van en IBM Plex Mono y el fondo lleva unas pistas de circuito muy
  tenues (`body::before`).
- **Vista previa al compartir**: `public/og/yconfi-es.png` y `yconfi-en.png` (1200×630). Si cambia la marca,
  hay que regenerarlas.

---

## Crear un walkthrough nuevo

1. **Copia la plantilla** con el nombre de la máquina en minúsculas. El nombre del archivo será la URL
   (`lame.mdx` → `/walkthroughs/lame/`):

   ```bash
   cp src/content/walkthroughs/plantilla.mdx src/content/walkthroughs/lame.mdx
   ```

2. **Rellena el frontmatter** (la cabecera entre `---`). Si falta un campo o tiene un valor no permitido,
   la compilación falla y te dice cuál:

   | Campo        | Valores                                                              |
   | ------------ | -------------------------------------------------------------------- |
   | `titulo`     | Texto.                                                               |
   | `plataforma` | `HackTheBox` o `TryHackMe`.                                          |
   | `dificultad` | `Muy fácil`, `Fácil`, `Media`, `Difícil` o `Insana`.                 |
   | `so`         | `Linux`, `Windows`, `FreeBSD`, `OpenBSD`, `Android` u `Otro`.        |
   | `fecha`      | `AAAA-MM-DD`.                                                        |
   | `tecnicas`   | Lista. Escribe cada técnica **siempre igual** en todos los walkthroughs. |
   | `resumen`    | Una o dos frases (se usa también como descripción para buscadores).  |
   | `serie`      | Opcional. Solo si la máquina es de una serie: `nombre` (`Starting Point`) y `tier` (0, 1, 2…). |
   | `borrador`   | `true` mientras lo escribes; `false` para publicarlo.                |

   Ejemplo de `serie`:

   ```yaml
   serie:
     nombre: Starting Point
     tier: 0
   ```

   Si algún walkthrough tiene serie, el índice muestra un filtro **Serie** (la serie entera o un tier concreto).

   Para añadir otra plataforma, dificultad, sistema o serie, amplía la lista en `src/content.config.ts`.

3. **Respeta las cinco secciones**, como títulos `##` y en este orden (la compilación falla si no):

   ```md
   ## Reconocimiento
   ## Enumeración
   ## Acceso inicial
   ## Escalada de privilegios
   ## Lecciones aprendidas
   ```

   Para subapartados usa `###`. Si la máquina se termina sin escalar privilegios, deja igualmente
   `## Escalada de privilegios` y explica en una o dos frases por qué no hace falta.

4. **Escribe los comandos con `<Cmd>`** (no hace falta importarlo):

   ```mdx
   <Cmd
     c="nmap -sC -sV -p- --min-rate 5000 -oN nmap.txt 10.10.10.10"
     notas={{ "10.10.10.10": "IP de la máquina objetivo" }}
   />
   ```

   - `c`: el comando tal cual.
   - `notas` (opcional): explicación concreta de argumentos o valores (IPs, rutas, puertos…). Si no
     pones nota, se usa la explicación genérica del diccionario. Una nota que no coincide con ningún
     token hace fallar la compilación (así se detectan erratas).
   - Si el comando lleva comillas dobles dentro, usa llaves y comillas invertidas:
     ``<Cmd c={`python3 -c 'import pty;pty.spawn("/bin/bash")'`} />``

5. **Añade pistas con `<Pista>`**, que aparecen plegadas:

   ```mdx
   <Pista>Fíjate en la versión del servicio FTP.</Pista>
   <Pista titulo="Solución">…</Pista>
   ```

6. **Preguntas guiadas (tasks)**: cada una es una `<Pista>` con la pregunta como título y la respuesta
   dentro, en la sección donde se responde. **Nunca publiques una flag**, tampoco en la respuesta:

   ```mdx
   <Pista titulo="Tarea 1 · ¿Qué puerto TCP está abierto?">El 23, según nmap.</Pista>
   ```

7. **Capturas** (opcional): guárdalas en `src/assets/walkthroughs/<maquina>/` y enlázalas con una ruta
   relativa; Astro las optimiza al compilar:

   ```md
   ![Descripción de la captura](../../assets/walkthroughs/<maquina>/captura.png)
   ```

8. **Esquema del camino** (opcional): `<Ruta>` dibuja los pasos clave, de la enumeración a root. Va
   antes de `## Reconocimiento`, se adapta al tema claro/oscuro y en móvil se apila en vertical:

   ```mdx
   <Ruta
     titulo="Camino seguido en Lame, de la conexión a root"
     pasos={[
       { titulo: 'nmap', detalle: 'Puertos abiertos' },
       { titulo: 'root', detalle: 'Acceso completo', meta: true },
     ]}
   />
   ```

   `meta: true` resalta el paso final.

9. **Revísalo** con `npm run dev` (verás la franja roja de BORRADOR). Cuando esté listo, pon
   `borrador: false` y [publica](#publicar).

Si un `<Cmd>` usa algo que no está en el diccionario, la compilación se detiene con un mensaje así:

```text
[Cmd] Opción "--inventada" no está en el diccionario de nmap.
  Comando:  nmap -sC --inventada 10.10.10.10
  Token:    --inventada
  Archivo:  src/content/walkthroughs/lame.mdx:18
  Solución: Añade la opción a src/data/comandos.ts o corrige el comando.
```

## Añadir comandos al diccionario

Todo está en `src/data/comandos.ts`. **Cada explicación debe poder comprobarse** en la página man o en
la documentación oficial enlazada en `docs`, y si cambia según la variante o la versión, hay que decirlo
(mira `nc` como ejemplo).

Cada texto va en los dos idiomas:

```ts
descripcion: {
  es: 'Escaneo de puertos UDP.',
  en: 'UDP port scan.',
},
```

El inglés **se escribe desde la documentación original**, que ya está en inglés; no se traduce desde el
castellano, que es la traducción. Si dejas una entrada como cadena a secas (`descripcion: '…'`), la web
sigue funcionando: se muestra en castellano y la página en inglés lo avisa. `tests/diccionario-idiomas.test.ts`
falla para que no se te olvide.

### Una opción en una herramienta existente

Busca la herramienta y añade un objeto a su lista `opciones`:

```ts
{
  nombres: ['-u', '--udp'],                 // todas las formas de escribirla
  descripcion: 'Usa UDP en lugar de TCP.',
},
{
  nombres: ['-w'],
  descripcion: 'Tiempo de espera en segundos.',
  valor: { nombre: 'segundos', descripcion: 'Segundos de espera.' }, // solo si lleva valor
},
```

Campos opcionales de una opción:

- `valor.soloConIgual: true`: el valor solo puede ir con `=` y es opcional (`grep --color=always`).
- `terminaOpciones: true`: lo que sigue ya no son opciones del programa (`python3 -c`).
- `ejecutaComandoHasta: [';', '+']`: ejecuta un comando anidado (`find -exec … \;`).

### Una herramienta nueva

Crea una constante `Herramienta` y añádela a `HERRAMIENTAS` al final del archivo:

```ts
const whoami: Herramienta = {
  nombre: 'whoami',
  descripcion: 'Muestra el nombre del usuario efectivo actual.',
  categoria: 'Información del sistema',
  docs: 'https://man7.org/linux/man-pages/man1/whoami.1.html',
  estilo: 'posix',
  argumentos: null,          // texto que explica los argumentos, o null si no admite
  opciones: [],
};
```

El campo **`estilo`** indica cómo lee las opciones el programa, porque no todos siguen las mismas reglas:

| `estilo`  | Programas              | Reglas                                                                                   |
| --------- | ---------------------- | ---------------------------------------------------------------------------------------- |
| `posix`   | nmap, curl, grep, ls…  | `--larga=valor`, valor pegado (`-p80`) y, con `combinables: true`, agrupadas (`-la`).    |
| `go`      | gobuster, ffuf         | `-x` y `--x` son lo mismo; valor separado o con `=`; nada de agrupar ni pegar.           |
| `exacto`  | find                   | Cada opción se escribe tal cual, con su valor separado.                                   |
| `freerdp` | xfreerdp               | Opciones con `/`, `+` o `-`; el valor va pegado tras dos puntos (`/v:10.10.10.10`).      |

Otros campos útiles: `subcomandos` (p. ej. `gobuster dir`), `ejecutaComando: true` (el primer argumento
es otro comando, como en `sudo`), `opcionesHastaArgumento` (las opciones terminan tras N argumentos),
`variantes` y `docsVariantes` (diferencias entre versiones).

### Un operador de shell

Añádelo a `OPERADORES`. Si el tokenizador aún no lo reconoce, añádelo también a `OPERADORES_SHELL` en
`src/lib/comando/tokenizar.ts`.

Después de cambiar el diccionario, ejecuta `npm test`.

## Añadir un proyecto

Crea `src/content/proyectos/<nombre>.mdx`:

```mdx
---
titulo: "Nombre del proyecto"
resumen: "Una o dos frases."
tecnologias: [Python, Flask]
estado: En producción        # En producción | En desarrollo | Terminado | Archivado
fecha: 2026-01-01            # opcional
repositorio: https://github.com/yConFi/...   # opcional
demo: https://...            # opcional: web pública donde probarlo
borrador: false
---

## Qué hace
…
```

Para añadir capturas, guárdalas en `src/assets/proyectos/<nombre>/` y enlázalas con una ruta relativa;
Astro las optimiza al compilar:

```md
![Descripción de la captura](../../assets/proyectos/<nombre>/captura.png)
```

## Añadir una certificación

Se muestran en **Logros** (`/logros/`), de la más reciente a la más antigua. Copia la plantilla con el
nombre de la certificación:

```bash
cp src/content/certificaciones/plantilla.yml src/content/certificaciones/ejpt.yml
```

Y rellénala:

```yaml
titulo: eJPT
emisor: INE Security
fecha: 2027-01-15            # fecha de obtención
credencial: https://…        # opcional: enlace para verificarla
borrador: false
```

## Actualizar el rango en una plataforma

Los perfiles de **Logros** están en `PERFILES`, en `src/data/site.ts`. El rango se escribe a mano, junto
con la fecha en que lo miraste:

```ts
{
  nombre: 'HackTheBox',
  url: 'https://profile.hackthebox.com/profile/019ddedf-fe2d-70cf-93a9-c866d6fdb45c',
  rango: { nombre: 'Hacker', actualizado: '2026-10-01' },   // opcional
},
```

---

## Publicar

La web se publica sola en **GitHub Pages** cada vez que haces `push` a la rama `main`:

```bash
git add .
git commit -m "Añade walkthrough de Lame"
git push
```

El workflow `.github/workflows/deploy.yml` hace tres pasos, y si uno falla no se publica nada:

1. **test**: `npm test`.
2. **build**: `npm run build` (falla si hay un comando sin explicar o un frontmatter incorrecto).
3. **deploy**: sube `dist/` a GitHub Pages.

Puedes seguir el progreso en la pestaña **Actions** del repositorio.

### Antes de publicar un walkthrough

- [ ] La máquina o el reto está **retirado**.
- [ ] `borrador: false`.
- [ ] No quedan `TODO` (búscalos con `Ctrl+Shift+F` en VS Code).
- [ ] `npm test` y `npm run build` terminan sin errores.
- [ ] Lo has revisado con `npm run preview`.

### Dominio propio (opcional)

1. Cambia `site` en `astro.config.mjs` por tu dominio.
2. Crea `public/CNAME` con el dominio en una línea.
3. Configura el DNS y el dominio en **Settings → Pages** del repositorio, siguiendo la
   [documentación de GitHub Pages](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site).
