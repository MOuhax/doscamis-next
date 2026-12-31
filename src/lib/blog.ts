import { SITE_LOGO_URL, SITE_URL } from "./constants";

export type BlogPost = {
  slug: string;
  title: string;
  description: string;
  content: string;
  image: string;
  imageAlt: string;
  author: string;
  publishedAt: string;
  updatedAt: string;
  category: "guide" | "news" | "team" | "comparison" | "seasonal";
  tags: string[];
  readingTime: number;
};

// Blog posts data - in production, this could come from a CMS or database
export const blogPosts: BlogPost[] = [
  {
    slug: "guida-taglie-maglie-calcio",
    title: "Cómo elegir la talla de tu camiseta de fútbol",
    description:
      "Consulta la tabla de tallas, aprende a tomarte las medidas y compara el ajuste de la versión jugador y la versión aficionado.",
    content: `
## ¿Qué talla de camiseta de fútbol necesitas?

La talla que te va bien depende de tus medidas y del corte de la camiseta. Coge una cinta métrica y compara tus medidas con la tabla. Después, piensa en cómo la vas a llevar.

### Tabla de tallas orientativa

| Talla | Contorno de pecho (cm) | Largo (cm) | Complexión |
|--------|------------|----------------|-----------------|
| S | 96-104 | 71 | Delgada |
| M | 104-112 | 74 | Media |
| L | 112-120 | 77 | Robusta |
| XL | 120-128 | 80 | Grande |
| XXL | 128-136 | 83 | Muy grande |

### Diferencias entre la versión jugador y la versión aficionado

**Versión jugador (Player Version)**

- Corte deportivo y ceñido.
- Tejido técnico más ligero.
- Costuras termoselladas.
- Te recomendamos una talla más de la habitual.

**Versión aficionado (Fan Version)**

- Corte cómodo y holgado.
- Tejido más resistente para el día a día.
- Costuras tradicionales.
- Te recomendamos tu talla habitual.

### Cómo tomarte las medidas

- **Pecho.** Pasa la cinta alrededor de la parte más ancha del pecho.
- **Largo.** Mide desde el hombro hasta el bajo de la camiseta.
- **Hombros.** Mide de una costura del hombro a la otra.

### Consejos para elegir bien

- Si vas a llevar otra camiseta debajo, elige una talla más.
- Para hacer deporte, elige la que mejor se ajuste a tus medidas.
- Si dudas entre dos tallas, quédate con la más grande.
- Si compras para un niño, considera una talla más para que tenga margen al crecer.

### Preguntas frecuentes sobre las tallas

**¿Puedo cambiar de talla después de comprar?**
Dispones de 14 días desde que recibes tu pedido. Consulta las condiciones de devolución, sobre todo si has personalizado la camiseta.

**¿Todos los equipos utilizan las mismas tallas?**
Nuestras camisetas siguen una tabla estándar, pero te recomendamos consultar la guía de cada producto.

**¿Cómo tallan las camisetas retro?**
Las [camisetas retro](/categories/retro) suelen quedar algo más holgadas que las actuales.

### Elige tu camiseta

Explora la [colección completa de camisetas de fútbol](/shop) o elige una categoría.

- [Camisetas de la Serie A](/categories/serie-a)
- [Camisetas de la Premier League](/categories/premier-league)
- [Selecciones](/categories/nazionali)
- [Equipaciones infantiles](/categories/completini-bambino)
    `.trim(),
    image: "https://res.cloudinary.com/vanqokpl/image/upload/v1790295978/2tskits/blog/guida-taglie.jpg",
    imageAlt: "Guía de tallas de camisetas de fútbol",
    author: "DosCamis",
    publishedAt: "2026-09-20",
    updatedAt: "2026-09-24",
    category: "guide",
    tags: ["tallas", "guía", "ajuste", "versión jugador", "versión aficionado"],
    readingTime: 5,
  },
  {
    slug: "migliori-maglie-serie-a-2026-27",
    title: "Las 10 mejores camisetas de la Serie A 2026/27",
    description:
      "Del Nápoles a la Juventus, repasamos los diseños que más nos gustan de la Serie A 2026/27 y te contamos dónde encontrar cada camiseta.",
    content: `
## Nuestras camisetas favoritas de la Serie A 2026/27

La temporada 2026/27 trae algunas de las camisetas más bonitas que hemos visto en la Serie A. Estas son las diez que más nos gustan.

### 1. Nápoles, la camiseta del centenario

El Nápoles celebra sus cien años con una primera equipación que recuerda a la de 1987, cuando ganó su primer Scudetto con Maradona. Los detalles dorados destacan sobre el azul intenso y rinden homenaje a la historia del club.

**Lo que más nos gusta**

- La elegancia del diseño conmemorativo.
- El guiño al primer Scudetto.
- La calidad de los materiales.

### 2. El Milan vuelve a sus orígenes

Puma recupera las clásicas franjas anchas y bien definidas del Milan y las combina con un tejido técnico de última generación.

**Lo que más nos gusta**

- Las franjas rojas y negras de siempre.
- La sencillez del diseño.
- El escudo bordado.

### 3. El estadio del Atalanta, fuente de inspiración

New Balance se ha inspirado en el New Balance Arena. Los detalles metálicos que acompañan a las franjas negras y azules evocan la arquitectura del estadio.

**Lo que más nos gusta**

- La originalidad del diseño.
- El vínculo con el estadio.
- El lema «La Maglia Sudata Sempre».

### 4. La Lazio y la elegancia de Mizuno

Mizuno lleva el estilo japonés a la capital italiana. El cuello de polo con dos botones y la textura SSL900 dan personalidad a esta camiseta.

**Lo que más nos gusta**

- El cuello de polo.
- La textura del tejido.
- El tono azul celeste.

### 5. El Inter sigue fiel a su tradición

Nike mantiene las franjas verticales de siempre y añade pequeños detalles que recuerdan la historia del club. Destaca la silueta de la serpiente en la espalda.

**Lo que más nos gusta**

- El respeto por los colores del Inter.
- Los acabados cuidados.
- La calidad de Nike.

### 6. El blanco y negro de la Juventus

Después de varios años de experimentos, Adidas recupera las clásicas franjas verticales que han marcado la identidad de la Juventus.

### 7. Los colores de la Roma

El rojo y el amarillo vuelven a protagonizar una camiseta que celebra los colores de la capital. Fíjate en el relieve de la loba capitolina sobre el tejido.

### 8. Cien años de violeta para la Fiorentina

Joma celebra el centenario con un violeta intenso y detalles dorados. Una versión especial de la flor de lis de Florencia conmemora la historia del club.

### 9. El Genoa recuerda Anfield 35 años después

Kappa celebra los 35 años de la histórica victoria ante el Liverpool. El cuello de jacquard y el escudo completo rinden homenaje a aquella noche.

### 10. El Como, la sorpresa de la temporada

El diseño sencillo y moderno respeta los colores tradicionales del club y ha conquistado a los aficionados. Su valoración de 4,39 sobre 5 es la más alta de la Serie A.

### Dónde comprar las camisetas

Encontrarás estos modelos a precios asequibles en nuestra [colección de la Serie A](/categories/serie-a).

- [Camiseta del Nápoles 2026/27](/categories/napoli)
- [Camiseta del Milan 2026/27](/categories/milan)
- [Camiseta del Inter 2026/27](/categories/inter)
- [Camiseta de la Juventus 2026/27](/categories/juventus)
- [Camiseta de la Roma 2026/27](/categories/roma)

[Ver todas las camisetas de la Serie A →](/categories/serie-a)
    `.trim(),
    image: "https://res.cloudinary.com/vanqokpl/image/upload/v1790295981/2tskits/blog/serie-a-2026-27.jpg",
    imageAlt: "Clasificación de las camisetas de la Serie A 2026/27",
    author: "DosCamis",
    publishedAt: "2026-09-18",
    updatedAt: "2026-09-24",
    category: "seasonal",
    tags: ["serie a", "2026/27", "camisetas", "nápoles", "milan", "inter", "juventus", "clasificación"],
    readingTime: 8,
  },
  {
    slug: "maglia-italia-2026-mondiali",
    title: "Camiseta de Italia 2026 para el Mundial",
    description:
      "Descubre los detalles dorados de la camiseta de Italia para 2026, su inspiración en el Mundial de 2006 y el tejido Adidas Climacool+.",
    content: `
## La camiseta de Italia para el Mundial 2026

La camiseta de la selección italiana conmemora los veinte años de su victoria en 2006. Adidas combina detalles de aquella época con los últimos avances en tejidos.

### Un homenaje a 2006

La primera camiseta se inspira directamente en la que llevaron Cannavaro y sus compañeros durante el Mundial de Alemania. Por primera vez desde 2006, vuelven los logotipos dorados.

**Detalles del diseño**

- El clásico azul de Italia.
- Logotipo de Adidas en dorado metalizado.
- Escudo de la FIGC en dorado.
- Cuello de pico.

### Tecnología Adidas Climacool+ 2026

La camiseta incorpora el tejido Climacool+ 2026.

- **Transpirabilidad.** La malla facilita la ventilación en las zonas donde más sudas.
- **Regulación térmica.** El tejido ayuda a mantener una temperatura corporal adecuada.
- **Ligereza.** Pesa un 15 % menos que la versión anterior.
- **Materiales.** Está confeccionada con materiales reciclados.

### Tres versiones disponibles

**Versión jugador (Authentic)**

- El modelo que llevan los jugadores.
- Corte ceñido.
- Todas las prestaciones técnicas.
- Precio más alto.

**Versión aficionado (Fan Version)**

- Pensada para el día a día.
- Corte cómodo.
- Los mismos gráficos que la versión jugador.
- Precio más asequible.

**Versión infantil**

- Para los aficionados más pequeños.
- Tallas de 4 a 14 años.
- El mismo diseño que la de adulto.

### Las camisetas de Italia en los Mundiales

| Año | Resultado | Camiseta |
|------|-----------|----------------|
| 2006 | Campeona | Azul y dorado |
| 2010 | Fase de grupos | Azul oscuro |
| 2014 | Fase de grupos | Azul y blanco |
| 2018 | No se clasificó | — |
| 2022 | No se clasificó | — |
| 2026 | — | Azul y dorado en homenaje a 2006 |

### Qué hace especial a esta camiseta

- Conmemora los veinte años de la victoria en Berlín.
- Recuerda la ilusión por volver al Mundial después de dos ediciones de ausencia.
- Rinde homenaje a los campeones de 2006.
- Incorpora los últimos avances de Adidas.

### Dónde comprar la camiseta de Italia 2026

En DosCamis encontrarás las distintas versiones de la [camiseta de Italia 2026](/categories/italia). Puedes personalizarla con el nombre y el dorsal que elijas. Revisa las condiciones de envío y devolución antes de encargar una camiseta personalizada.

También puedes explorar las [camisetas de otras selecciones para el Mundial 2026](/categories/world-cup-2026).

### Preguntas frecuentes sobre la camiseta de Italia 2026

**¿Cuándo se presentó?**
En septiembre de 2025, de cara a la fase de clasificación para el Mundial.

**¿Qué marca viste a Italia?**
Adidas, que sustituyó a Puma en 2023.

**¿Cómo es la segunda camiseta?**
Blanca con detalles azules y dorados, al estilo de los años noventa.

**¿Puedo personalizarla?**
Sí, con el nombre y el dorsal de tu jugador favorito.
    `.trim(),
    image: "https://res.cloudinary.com/vanqokpl/image/upload/v1790296003/2tskits/blog/maglia-italia-2026.jpg",
    imageAlt: "Camiseta de Italia para el Mundial 2026",
    author: "DosCamis",
    publishedAt: "2026-09-15",
    updatedAt: "2026-09-24",
    category: "team",
    tags: ["italia", "mundial 2026", "selección", "adidas", "azzurri", "camiseta"],
    readingTime: 7,
  },
  {
    slug: "player-version-vs-fan-version-differenze",
    title: "Versión jugador o aficionado, ¿qué camiseta te conviene?",
    description:
      "Comparamos los materiales, el corte y el precio de las camisetas Player Version y Fan Version para ayudarte a elegir.",
    content: `
## ¿Qué diferencia hay entre la versión jugador y la versión aficionado?

Al comprar una camiseta de fútbol, es habitual encontrarse con dos versiones que parecen iguales a primera vista. El tejido y el corte cambian bastante la sensación al llevarlas. Aquí te contamos cómo distinguirlas.

### Qué es la versión jugador (Player Version)

También conocida como Authentic, la versión jugador corresponde al modelo que llevan los futbolistas profesionales en el campo.

- Tejido técnico ultraligero.
- Corte deportivo y ceñido.
- Costuras termoselladas.
- Ventilación avanzada.
- Distintivos especiales, como los parches de la Champions League.

### Qué es la versión aficionado (Fan Version)

La versión aficionado está pensada para llevarla a diario.

- Tejido más resistente y duradero.
- Corte cómodo y holgado.
- Costuras tradicionales.
- Los mismos gráficos que la versión jugador.
- Distintivos estampados.

### Comparativa de las dos versiones

| Característica | Versión jugador | Versión aficionado |
|---------|---------------|---------|
| Tejido | Ultraligero | Resistente |
| Corte | Ceñido | Holgado |
| Costuras | Termoselladas | Tradicionales |
| Peso aproximado | 130 g | 180 g |
| Transpirabilidad | Máxima | Buena |
| Durabilidad | Media | Alta |
| Precio | Alto | Asequible |
| Uso ideal | Deportivo | Diario |

### Cuándo elegir la versión jugador

- La quieres para jugar al fútbol.
- Te interesa llevar el modelo que usan los jugadores.
- Prefieres que te quede ceñida.
- Te compensa pagar algo más por las prestaciones técnicas.
- Vas a utilizarla sobre todo para hacer deporte.

### Cuándo elegir la versión aficionado

- Te la pones sobre todo para ir al estadio.
- Te gusta llevar la ropa holgada.
- Buscas una buena relación calidad-precio.
- Vas a lavarla con frecuencia.
- La quieres para el día a día.

### Consejos para elegir talla

**Versión jugador**

El corte es muy ceñido. Te recomendamos una talla más de la habitual. Si sueles usar una M, prueba con la L.

**Versión aficionado**

El corte ya es holgado. Si sueles usar una M, elige esa misma talla.

### Cómo distinguirlas a simple vista

Las dos versiones se parecen mucho. Fíjate en estos cuatro detalles.

- **Etiqueta interior.** Suele indicar «Authentic» o «Fan».
- **Distintivos.** Pueden ir bordados en la versión jugador y estampados en la de aficionado.
- **Acabado del tejido.** La versión jugador suele tener más brillo y la de aficionado es más mate.
- **Cuello.** A menudo cambia algún detalle del acabado.

### Nuestra recomendación

Para la mayoría de los aficionados, **la versión aficionado es la más práctica**. Conserva el diseño de la versión jugador, resulta cómoda para el día a día, resiste mejor los lavados y cuesta menos.

Si te interesa llevar el modelo de los futbolistas, vas a usarlo para jugar y estás dispuesto a pagar algo más, elige la versión jugador.

### Preguntas frecuentes

**¿La versión aficionado es de menor calidad?**
Cada una tiene su función. La versión aficionado está pensada para resistir el uso diario.

**¿Los colores son iguales?**
Sí, coinciden tanto los colores como los gráficos.

**¿Qué versión compro para regalar?**
Para la mayoría de las personas recomendamos la versión aficionado.

### Explora nuestra colección

- [Camisetas de la Serie A](/categories/serie-a) del Milan, el Inter, la Juventus, el Nápoles y otros equipos italianos.
- [Premier League](/categories/premier-league) con el Liverpool, el Manchester City, el Chelsea y muchos más.
- [Camisetas de selecciones](/categories/nazionali) como Italia, Argentina y Brasil.

[Ir a la tienda →](/shop)
    `.trim(),
    image: "https://res.cloudinary.com/vanqokpl/image/upload/v1790295986/2tskits/blog/player-vs-replica.jpg",
    imageAlt: "Comparativa de la versión jugador y la versión aficionado",
    author: "DosCamis",
    publishedAt: "2026-09-10",
    updatedAt: "2026-09-24",
    category: "comparison",
    tags: ["versión jugador", "versión aficionado", "authentic", "comparativa", "guía", "diferencias"],
    readingTime: 6,
  },
  {
    slug: "maglia-juventus-2026-27-collezione",
    title: "Las tres equipaciones de la Juventus 2026/27",
    description:
      "Descubre los diseños de Adidas para la primera, segunda y tercera camiseta de la Juventus 2026/27 y dónde comprarlas a buen precio.",
    content: `
## La colección completa de la Juventus 2026/27

Adidas recupera las clásicas franjas blancas y negras de la Juventus y las combina con detalles modernos en la colección 2026/27.

### Primera equipación, el regreso de las franjas

Tras varios años de experimentos, la Juventus vuelve a las franjas verticales blancas y negras que forman parte de la historia del club.

- Franjas verticales en blanco y negro.
- Cuello de pico con ribete dorado.
- Escudo bordado con corona.
- Logotipo de Jeep en el centro.
- Tejido Adidas AEROREADY.

**Detalles que marcan la diferencia**

- El lema «Fino Alla Fine» en el interior del cuello.
- Las tres franjas negras de Adidas en los hombros.
- El acabado del logotipo.

### Segunda equipación en azul marino

El azul marino con detalles blancos de la segunda equipación es un guiño a los años noventa.

- Fondo azul marino intenso.
- Detalles blancos y dorados.
- Estampado geométrico discreto.
- Cuello de corte moderno.

### Tercera equipación inspirada en Turín

La tercera camiseta conserva la identidad de la Juventus con un diseño más atrevido.

- Fondo gris con textura.
- Toques negros y dorados.
- Motivos inspirados en la arquitectura de Turín.
- Acabados que recuerdan a una edición limitada.

### Historia de las camisetas de la Juventus

| Década | Estilo predominante |
|----------|-----------------|
| Años 80 | Franjas anchas y patrocinio de Ariston |
| Años 90 | Franjas finas y patrocinio de Sony |
| Años 2000 | Franjas modernas y patrocinio de Tamoil |
| Años 2010 | Diseños experimentales como la camiseta dividida en dos de 2019 |
| Años 2020 | Regreso al estilo clásico |

### Tallas y ajuste

La colección de la Juventus 2026/27 está disponible en las siguientes tallas.

- **Hombre.** S, M, L, XL y XXL.
- **Mujer.** XS, S, M, L y XL.
- **Infantil.** 4-6, 6-8, 8-10, 10-12 y 12-14 años.

Las camisetas de Adidas suelen tallar de forma estándar. Te recomendamos tu talla habitual.

### Los nombres más pedidos

Estos son los nombres y dorsales que más eligen los aficionados para personalizar sus camisetas.

- Vlahović, 9
- Chiesa, 7
- Yildiz, 10
- Locatelli, 5
- Bremer, 3

### Dónde comprar las camisetas

En DosCamis encontrarás la [colección de la Juventus 2026/27](/categories/juventus).

- Primera equipación desde 34,99 €.
- Segunda equipación desde 34,99 €.
- Tercera equipación desde 34,99 €.
- [Equipación infantil](/categories/completini-bambino) desde 29,99 €.
- Personalización disponible.

[Ver todas las camisetas de la Juventus →](/categories/juventus)

### Preguntas frecuentes sobre la Juventus 2026/27

**¿Cuándo salieron las nuevas camisetas?**
En julio de 2026, antes de que empezara la temporada.

**¿Puedo añadir parches de la Champions League?**
Sí, puedes añadir los parches que prefieras.
    `.trim(),
    image: "https://res.cloudinary.com/vanqokpl/image/upload/v1790295988/2tskits/blog/maglia-juventus-2026.jpg",
    imageAlt: "Colección de la Juventus 2026/27",
    author: "DosCamis",
    publishedAt: "2026-09-05",
    updatedAt: "2026-09-24",
    category: "team",
    tags: ["juventus", "juve", "2026/27", "adidas", "serie a", "bianconeri", "primera equipación", "segunda equipación"],
    readingTime: 6,
  },
  {
    slug: "maglia-croazia-2026-mondiali-adidas",
    title: "Las nuevas camisetas de Croacia para el Mundial 2026",
    description:
      "Descubre las camisetas de Adidas para Croacia, con su característico estampado de cuadros, tejidos técnicos y detalles que recuerdan la historia de la selección.",
    content: `
## Las camisetas de Adidas para Croacia en el Mundial 2026

Croacia presenta una nueva colección de Adidas para el Mundial 2026. La primera colaboración entre la marca alemana y la federación croata ha estado a la altura de las expectativas.

### Una nueva versión del clásico de cuadros

La primera camiseta conserva los cuadros rojos y blancos que hacen reconocible a Croacia en todo el mundo. Adidas introduce varios cambios en el diseño.

- Cuadros asimétricos con degradados.
- Cuello de pico con ribete rojo.
- Logotipo de Adidas y escudo de la HNS en el centro.
- Tecnología HEAT.RDY para facilitar la transpiración.
- Detalles dorados que celebran los éxitos de la selección.

### Segunda equipación en azul oscuro

La segunda camiseta combina varios tonos de azul marino. Los cuadros del tejido solo se aprecian cuando la luz incide desde ciertos ángulos.

- Fondo azul oscuro intenso.
- Cuadros en relieve con efecto de sombra.
- Toques rojos en el cuello y en los puños.
- Escudo bordado con hilo dorado.

### Las camisetas de Croacia en los Mundiales

| Año | Resultado | Equipación |
|------|-----------|----------------|
| 1998 | Tercer puesto | El inolvidable debut con Lotto |
| 2002 | Fase de grupos | El diseño innovador de Nike |
| 2018 | Finalista | Los cuadros clásicos de Nike |
| 2022 | Tercer puesto | La camiseta de Nike con la que ganó el bronce |
| 2026 | — | Una nueva etapa con Adidas |

### Por qué Croacia siempre destaca

Con apenas cuatro millones de habitantes, Croacia ha dado al fútbol jugadores de primer nivel.

- **Luka Modrić**, Balón de Oro en 2018.
- **Ivan Rakitić**, campeón de Europa con el Barcelona.
- **Mateo Kovačić**, ganador de la Champions League.
- **Joško Gvardiol**, uno de los defensas jóvenes más destacados del mundo.

### Tallas disponibles

La colección de Croacia 2026 está disponible en las siguientes tallas.

- **Hombre.** S, M, L, XL y XXL.
- **Mujer.** XS, S, M, L y XL.
- **Infantil.** De 4 a 14 años.

### Dónde comprar la camiseta

Encuentra la [camiseta de Croacia 2026](/categories/nazionali) en DosCamis. Consulta las opciones de envío y las condiciones de devolución en un plazo de 14 días.

Descubre también las [camisetas de otras selecciones para el Mundial 2026](/categories/world-cup-2026).
    `.trim(),
    image: "https://res.cloudinary.com/vanqokpl/image/upload/v1790295963/2tskits/blog/maglia-croazia-2026.jpg",
    imageAlt: "Camiseta de Adidas para Croacia en el Mundial 2026",
    author: "DosCamis",
    publishedAt: "2026-09-24",
    updatedAt: "2026-09-24",
    category: "news",
    tags: ["croacia", "mundial 2026", "adidas", "selecciones", "copa del mundo", "cuadros"],
    readingTime: 5,
  },
  {
    slug: "maglia-inter-third-kit-2026-27",
    title: "La tercera camiseta del Inter de Milán 2026/27 rinde homenaje a los años 90",
    description:
      "Nike recupera el estilo de los noventa en la tercera equipación del Inter 2026/27. Repasamos sus colores, motivos geométricos y detalles retro.",
    content: `
## La tercera equipación del Inter de Milán 2026/27 nos lleva a los noventa

Nike ha sorprendido con la tercera camiseta del Inter para la temporada 2026/27. El diseño recupera la estética de una de las épocas más recordadas del club.

### Un diseño que despierta recuerdos

La tercera camiseta se inspira en las equipaciones que lucía el Inter en la época de Ronaldo, Baggio y Zanetti. Es un homenaje a los aficionados que vivieron aquellos años.

- Fondo amarillo con motivos geométricos negros.
- Estampado inspirado en la camiseta de 1996/97.
- Cuello de polo con botones.
- Logotipo clásico «Futura» de Nike.
- Escudo del Inter bordado con ribete dorado.

### Tecnología Nike Dri-FIT ADV

Bajo su aspecto retro, la camiseta incorpora varias mejoras técnicas.

- Tejido Dri-FIT ADV de última generación.
- Zonas de ventilación en puntos clave.
- Costuras planas para evitar rozaduras.
- Materiales 100 % reciclados.

### ¿Por qué vuelven los años 90?

Muchos aficionados recuerdan los noventa como una época dorada del fútbol.

- **Estrellas mundiales en la Serie A.** Ronaldo, Zidane y Batistuta compartían campeonato.
- **Diseños atrevidos.** Triunfaban los colores vivos y los estampados geométricos.
- **Grandes rivalidades.** Los derbis se vivían con pasión y las ligas se disputaban hasta el final.
- **Nostalgia.** Toda una generación revive sus primeros recuerdos del fútbol.

### Los nombres y dorsales más pedidos

- Lautaro Martínez, 10
- Nicolò Barella, 23
- Marcus Thuram, 9
- Alessandro Bastoni, 95
- Hakan Çalhanoğlu, 20

### La colección completa del Inter 2026/27

| Equipación | Diseño | Inspiración |
|-----|--------|-------------|
| Primera | Franjas negras y azules | Tradición |
| Segunda | Fondo blanco con detalles | Elegancia |
| Tercera | Amarillo al estilo de los años 90 | Nostalgia |

### Dónde comprar las camisetas

En DosCamis encontrarás la [colección del Inter 2026/27](/categories/inter).

- Primera equipación desde 34,99 €.
- Segunda equipación desde 34,99 €.
- Tercera equipación desde 34,99 €.
- Personalización disponible.

[Ver todas las camisetas del Inter →](/categories/inter)

También puedes explorar las demás [camisetas de la Serie A](/categories/serie-a).
    `.trim(),
    image: "https://res.cloudinary.com/vanqokpl/image/upload/v1790295968/2tskits/blog/inter-third-kit-2026.jpg",
    imageAlt: "Tercera camiseta del Inter de Milán 2026/27 de Nike",
    author: "DosCamis",
    publishedAt: "2026-09-23",
    updatedAt: "2026-09-24",
    category: "news",
    tags: ["inter", "inter de milán", "nike", "tercera equipación", "serie a", "años 90", "retro"],
    readingTime: 5,
  },
  {
    slug: "maglie-calcio-retro-reissue-2026",
    title: "Camisetas retro de 2026 que merece la pena coleccionar",
    description:
      "Desde la Suecia de 1994 hasta la Alemania de 2014, repasamos las camisetas clásicas que han vuelto a las tiendas en 2026.",
    content: `
## Las mejores reediciones de camisetas retro de 2026

Las camisetas retro vuelven con fuerza en 2026. Adidas, Nike y Puma recuperan algunas de las equipaciones más recordadas de la historia del fútbol. Estas son nuestras favoritas.

### La colección de reediciones de Adidas de 2026

Adidas ha lanzado una colección especial que recuerda los Mundiales de los noventa y los primeros años del siglo XXI.

### 1. Primera camiseta de Suecia de 1994

La camiseta amarilla acompañó a Suecia hasta el tercer puesto del Mundial de Estados Unidos de 1994. Su diseño sencillo y elegante sigue vigente.

- El clásico amarillo intenso.
- Tres franjas azules en los hombros.
- Escudo bordado.
- Cuello de pico de estilo retro.

### 2. Segunda camiseta de Alemania de 2014

La camiseta roja que Alemania llevó en su camino al título en Brasil recuerda aquel Mundial y el inolvidable gol de Götze en la final.

- Rojo intenso con detalles negros.
- Diseño minimalista.
- Tejido moderno con corte clásico.

### 3. Primera camiseta de Bélgica de 1986

La equipación de los Diablos Rojos en el Mundial de México es una pieza de la historia del fútbol belga.

### 4. Primera camiseta de España de 1994

La camiseta de la selección española destaca por un diseño geométrico que marcó una época.

### Por qué coleccionar camisetas retro

- **Recuerdos.** Cada camiseta puede transportarte a un partido histórico.
- **Diseño.** La estética de los noventa resulta inconfundible.
- **Calidad.** Las reediciones incorporan materiales actuales.
- **Coleccionismo.** Algunos modelos acaban siendo piezas muy buscadas.

### Cómo reconocer una buena reedición

| Característica | Original | Reedición de calidad | Falsificación |
|---------|-----------|-------------------|------|
| Tejido | De la época | Moderno y de calidad | Económico |
| Escudos | Originales | Bordados | Mal estampados |
| Etiquetas | De la época | «Reissue» | Genéricas |
| Costuras | De la época | Precisas | Irregulares |

### Las camisetas retro más buscadas en Italia

- **Italia 1994.** La camiseta de Baggio en el Mundial de Estados Unidos.
- **Milan 1988-90.** La época de Gullit y Van Basten.
- **Nápoles 1987/88.** La camiseta que recuerda el primer Scudetto de Maradona.
- **Juventus 1996.** La Champions de Lippi.
- **Inter 1997/98.** El Ronaldo del Inter.

### Dónde encontrar camisetas retro de calidad

En DosCamis seleccionamos cada modelo de nuestra [colección retro](/categories/retro).

- Reediciones fieles a los diseños originales.
- Materiales de calidad.
- Precios asequibles.
- Tallas de la S a la XXL.

[Explora la colección retro →](/categories/retro)

### Cómo cuidar tus camisetas retro

- Lávalas a 30 °C como máximo.
- Evita la secadora.
- Plánchalas del revés a baja temperatura.
- Guárdalas en perchas para evitar que se formen pliegues.
    `.trim(),
    image: "https://res.cloudinary.com/vanqokpl/image/upload/v1790295972/2tskits/blog/maglie-retro-2026.jpg",
    imageAlt: "Colección de camisetas de fútbol retro de 2026",
    author: "DosCamis",
    publishedAt: "2026-09-22",
    updatedAt: "2026-09-24",
    category: "guide",
    tags: ["retro", "vintage", "reedición", "colección", "adidas", "años 90", "mundiales"],
    readingTime: 6,
  },
  {
    slug: "auxerre-terza-maglia-2026-27-macron",
    title: "La tercera camiseta del Auxerre 2026/27 celebra su vuelta a la Ligue 1",
    description:
      "Macron presenta la tercera camiseta del Auxerre 2026/27, un diseño inspirado en Borgoña para el regreso del club a la élite del fútbol francés.",
    content: `
## La tercera camiseta de Macron para el Auxerre 2026/27

El AJ Auxerre completa su colección 2026/27 con una tercera camiseta que celebra la historia del club. Macron vuelve a diseñar una equipación inspirada en el entorno del equipo.

### La arquitectura de Borgoña en la camiseta

La tercera equipación combina elementos de la historia de la región con un corte actual.

- Fondo negro con paneles en azul rey.
- Estampado geométrico inspirado en la arquitectura de Borgoña.
- Cuello moderno con detalles blancos.
- Escudo del AJA en el centro.
- Tejido sostenible ECO-Fabric de Macron.

### Historia del Auxerre

La trayectoria del AJ Auxerre es una de las más entrañables del fútbol francés.

| Época | Hito |
|----------|-----------------|
| Años 80 | Ascenso a la Ligue 1 |
| Años 90 | Copas nacionales con Guy Roux |
| 1996 | Campeón de Francia |
| Años 2000 | Participación en la Champions League |
| Años 2020 | Recuperación y vuelta a la Ligue 1 |

### Guy Roux, una leyenda del club

Guy Roux entrenó al Auxerre durante 44 años y construyó un proyecto basado en la formación de jóvenes. Estos son algunos de los futbolistas que pasaron por sus manos.

- **Éric Cantona**, leyenda del Manchester United.
- **Laurent Blanc**, campeón del mundo en 1998.
- **Djibril Cissé**, goleador de la Ligue 1.
- **Philippe Mexès**, defensa de la Roma y del Milan.

### La colección completa de 2026/27

| Equipación | Colores | Diseño |
|-----|--------|--------|
| Primera | Blanco y azul | El clásico del AJA |
| Segunda | Azul oscuro | Elegante |
| Tercera | Negro y azul | Innovador |

### Por qué seguir la Ligue 1

- **Jóvenes talentos.** Es una liga que da oportunidades a las futuras estrellas.
- **Estadios modernos.** Cada campo tiene un ambiente propio.
- **Táctica.** Los entrenadores se atreven con planteamientos nuevos.
- **Competición.** Hay mucho fútbol por descubrir más allá del PSG.

### Dónde comprar las camisetas

En DosCamis encontrarás camisetas de la [Ligue 1](/categories/ligue-1) del Auxerre, el PSG, el Mónaco, el Olympique de Marsella y otros clubes franceses.

[Explora las camisetas de la Ligue 1 →](/categories/ligue-1)
    `.trim(),
    image: "https://res.cloudinary.com/vanqokpl/image/upload/v1790295975/2tskits/blog/auxerre-third-2026.jpg",
    imageAlt: "Tercera camiseta del Auxerre 2026/27 de Macron",
    author: "DosCamis",
    publishedAt: "2026-09-21",
    updatedAt: "2026-09-24",
    category: "news",
    tags: ["auxerre", "ligue 1", "macron", "francia", "tercera equipación", "2026/27"],
    readingTime: 5,
  },
];

export function getBlogPost(slug: string): BlogPost | undefined {
  return blogPosts.find((post) => post.slug === slug);
}

export function getAllBlogPosts(): BlogPost[] {
  return blogPosts.sort(
    (a, b) =>
      new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
  );
}

export function getBlogPostsByCategory(category: BlogPost["category"]): BlogPost[] {
  return blogPosts
    .filter((post) => post.category === category)
    .sort(
      (a, b) =>
        new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
    );
}

export function getRelatedPosts(currentSlug: string, limit = 3): BlogPost[] {
  const currentPost = getBlogPost(currentSlug);
  if (!currentPost) return [];

  return blogPosts
    .filter((post) => post.slug !== currentSlug)
    .map((post) => ({
      post,
      score: post.tags.filter((tag) => currentPost.tags.includes(tag)).length,
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ post }) => post);
}

export function generateBlogSchema(post: BlogPost) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    inLanguage: "es-ES",
    headline: post.title,
    description: post.description,
    image: new URL(post.image, SITE_URL).href,
    author: {
      "@type": "Organization",
      name: post.author,
      url: SITE_URL,
    },
    publisher: {
      "@type": "Organization",
      name: "DosCamis",
      logo: {
        "@type": "ImageObject",
        url: SITE_LOGO_URL,
      },
    },
    datePublished: post.publishedAt,
    dateModified: post.updatedAt,
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": `${SITE_URL}/blog/${post.slug}`,
    },
  };
}
