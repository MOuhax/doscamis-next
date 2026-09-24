import { SITE_URL } from "./constants";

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
    title: "Guida alle Taglie Maglie Calcio: Come Scegliere la Taglia Perfetta",
    description:
      "Scopri come scegliere la taglia giusta per la tua maglia da calcio. Tabelle taglie, consigli per la vestibilità e differenze tra player version e replica.",
    content: `
## Come Scegliere la Taglia Giusta per la Tua Maglia da Calcio

Scegliere la taglia corretta per una maglia da calcio può sembrare complicato, ma con questa guida completa sarai in grado di trovare la vestibilità perfetta.

### Tabella Taglie Standard

| Taglia | Petto (cm) | Lunghezza (cm) | Consigliato per |
|--------|------------|----------------|-----------------|
| S | 96-104 | 71 | Corporatura snella |
| M | 104-112 | 74 | Corporatura media |
| L | 112-120 | 77 | Corporatura robusta |
| XL | 120-128 | 80 | Corporatura grande |
| XXL | 128-136 | 83 | Taglie forti |

### Player Version vs Fan Version: Le Differenze

**Player Version (Authentic)**
- Vestibilità aderente e atletica
- Tessuto tecnico più leggero
- Cuciture termosaldate
- Consiglio: prendi una taglia in più

**Fan Version (Replica)**
- Vestibilità comoda e rilassata
- Tessuto più robusto per uso quotidiano
- Cuciture tradizionali
- Consiglio: prendi la tua taglia normale

### Come Misurarti Correttamente

1. **Petto**: Misura la circonferenza nel punto più ampio del torace
2. **Lunghezza**: Dalla spalla all'orlo inferiore
3. **Spalle**: Da una cucitura della spalla all'altra

### Consigli per l'Acquisto

- **Per indossare sopra una maglia**: prendi una taglia in più
- **Per uso sportivo**: prendi la tua taglia esatta
- **Se sei tra due taglie**: scegli quella più grande
- **Per bambini**: considera la crescita, prendi una taglia in più

### FAQ Taglie

**Posso cambiare taglia dopo l'acquisto?**
Sì, offriamo cambi gratuiti entro 14 giorni dalla ricezione.

**Le taglie sono uguali per tutte le squadre?**
Le nostre maglie seguono una tabella taglie standard, ma consigliamo sempre di consultare la guida specifica del prodotto.

**Come vestono le maglie retro?**
Le [maglie retro](/categories/retro) tendono ad avere una vestibilità leggermente più ampia rispetto alle moderne.

### Pronto ad Acquistare?

Sfoglia la nostra [collezione completa di maglie da calcio](/shop) o esplora per categoria:
- [Maglie Serie A](/categories/serie-a)
- [Maglie Premier League](/categories/premier-league)
- [Nazionali](/categories/nazionali)
- [Completini Bambino](/categories/completini-bambino)
    `.trim(),
    image: "/blog/guida-taglie.webp",
    imageAlt: "Guida alle taglie maglie calcio",
    author: "2TSKits",
    publishedAt: "2026-09-20",
    updatedAt: "2026-09-24",
    category: "guide",
    tags: ["taglie", "guida", "vestibilità", "player version", "replica"],
    readingTime: 5,
  },
  {
    slug: "migliori-maglie-serie-a-2026-27",
    title: "Le 10 Migliori Maglie Serie A 2026-27: Classifica Completa",
    description:
      "Scopri le maglie più belle della Serie A 2026-27. Da Napoli a Juventus, classifica delle divise più iconiche della stagione con analisi design e dove comprarle.",
    content: `
## Le Maglie Più Belle della Serie A 2026-27

La stagione 2026-27 porta con sé alcune delle maglie più belle mai viste in Serie A. Ecco la nostra classifica definitiva.

### 1. Napoli Home - Il Kit del Centenario

Il Napoli celebra i 100 anni con una maglia che omaggia la storica divisa del 1987, anno del primo Scudetto con Maradona. L'azzurro intenso è impreziosito da dettagli dorati che celebrano la storia del club.

**Perché ci piace:**
- Design celebrativo elegante
- Richiamo al primo Scudetto
- Qualità dei materiali eccezionale

### 2. AC Milan Home - Ritorno alle Origini

Puma riporta il Milan alle strisce classiche, larghe e definite. Un ritorno al passato che guarda al futuro, con tessuto tecnologico di ultima generazione.

**Perché ci piace:**
- Strisce rossonere classiche
- Design pulito ed elegante
- Stemma ricamato

### 3. Atalanta Home - Architettura del Calcio

New Balance si ispira al New Balance Arena per creare una maglia unica. Le strisce nerazzurre sono arricchite da dettagli metallici che riflettono l'architettura dello stadio.

**Perché ci piace:**
- Design innovativo
- Connessione con lo stadio
- Scritta "La Maglia Sudata Sempre"

### 4. Lazio Home - Eleganza Mizuno

Mizuno porta la sua eleganza giapponese nella capitale. Il colletto polo a due bottoni e la texture SSL900 rendono questa maglia un capolavoro di stile.

**Perché ci piace:**
- Colletto polo elegante
- Texture premium
- Azzurro cielo perfetto

### 5. Inter Home - Tradizione Nerazzurra

Nike mantiene le strisce verticali classiche ma aggiunge dettagli sottili che celebrano la storia del club. Il serpente stilizzato sul retro è un tocco di classe.

**Perché ci piace:**
- Rispetto della tradizione
- Dettagli raffinati
- Qualità Nike impeccabile

### 6. Juventus Home - Bianco e Nero Senza Tempo

Adidas torna alle basi con strisce verticali classiche. Dopo anni di esperimenti, la Juventus ritrova la sua identità visiva storica.

### 7. Roma Home - Giallorosso Vibrante

Il giallorosso torna protagonista con una maglia che celebra i colori della capitale. Il lupo capitolino in rilievo sul tessuto è un dettaglio unico.

### 8. Fiorentina Home - 100 Anni di Viola

Joma celebra il centenario con una maglia viola intensa e dettagli oro. Il giglio fiorentino in versione speciale commemora la storia del club.

### 9. Genoa Home - Anfield 35 Anni Dopo

Kappa celebra i 35 anni dalla storica vittoria contro il Liverpool. Il colletto jacquard e lo stemma completo rendono omaggio a quella notte magica.

### 10. Como Home - Sorpresa della Stagione

La neopromossa conquista i tifosi con un design pulito e moderno che rispetta i colori tradizionali. Valutazione fan: 4.39/5, la più alta della Serie A.

### Dove Acquistare

Tutte queste maglie sono disponibili nel nostro [shop Serie A](/categories/serie-a) a prezzi accessibili:

- [Maglia Napoli 2026-27](/categories/napoli)
- [Maglia Milan 2026-27](/categories/milan)
- [Maglia Inter 2026-27](/categories/inter)
- [Maglia Juventus 2026-27](/categories/juventus)
- [Maglia Roma 2026-27](/categories/roma)

Spedizione gratuita in Italia e qualità garantita. [Scopri tutte le maglie Serie A →](/categories/serie-a)
    `.trim(),
    image: "/blog/serie-a-2026-27.webp",
    imageAlt: "Maglie Serie A 2026-27 classifica",
    author: "2TSKits",
    publishedAt: "2026-09-18",
    updatedAt: "2026-09-24",
    category: "seasonal",
    tags: [
      "serie a",
      "2026-27",
      "maglie",
      "napoli",
      "milan",
      "inter",
      "juventus",
      "classifica",
    ],
    readingTime: 8,
  },
  {
    slug: "maglia-italia-2026-mondiali",
    title: "Maglia Italia 2026: Tutto sul Kit Azzurro per i Mondiali",
    description:
      "Analisi completa della nuova maglia Italia 2026 per i Mondiali. Design ispirato al 2006, dettagli dorati e tecnologia Adidas Climacool+. Scopri dove acquistarla.",
    content: `
## La Maglia dell'Italia per i Mondiali 2026

La nuova maglia della Nazionale Italiana per i Mondiali 2026 è un omaggio ai 20 anni dalla vittoria del 2006. Adidas ha creato un kit che unisce nostalgia e innovazione.

### Il Design: Omaggio al 2006

La maglia home trae ispirazione diretta dalla divisa che Cannavaro e compagni indossarono durante la trionfale campagna in Germania. Per la prima volta dal 2006, tornano i loghi dorati.

**Elementi distintivi:**
- Azzurro classico Italia
- Logo Adidas dorato metallizzato
- Stemma FIGC in oro
- Colletto a V elegante

### Tecnologia Adidas Climacool+ 2026

Questa maglia introduce la nuovissima tecnologia Climacool+ 2026:

- **Traspirabilità avanzata**: Tessuto mesh nelle zone ad alta sudorazione
- **Termoregolazione**: Mantiene la temperatura corporea ottimale
- **Leggerezza**: 15% più leggera della versione precedente
- **Sostenibilità**: Realizzata con materiali riciclati

### Le Tre Versioni Disponibili

**Authentic (Player Version)**
- Identica a quella dei giocatori
- Vestibilità aderente
- Tecnologia completa
- Prezzo: Premium

**Replica (Fan Version)**
- Per l'uso quotidiano
- Vestibilità comoda
- Stesse grafiche dell'Authentic
- Prezzo: Accessibile

**Kids**
- Per i piccoli tifosi
- Taglie da 4 a 14 anni
- Design identico all'adulto

### Storia delle Maglie Italia ai Mondiali

| Anno | Risultato | Maglia Iconica |
|------|-----------|----------------|
| 2006 | CAMPIONI | Azzurro + oro |
| 2010 | Gironi | Azzurro scuro |
| 2014 | Gironi | Azzurro + bianco |
| 2018 | Non qualificati | - |
| 2022 | Non qualificati | - |
| 2026 | ? | Azzurro + oro (omaggio 2006) |

### Perché Questa Maglia È Speciale

1. **Anniversario storico**: 20 anni dal trionfo di Berlino
2. **Ritorno ai Mondiali**: L'Italia torna dopo 8 anni di assenza
3. **Design celebrativo**: Omaggio agli eroi del 2006
4. **Qualità Adidas**: Tecnologia all'avanguardia

### Dove Acquistare la Maglia Italia 2026

Su 2TSKits trovi la [maglia Italia 2026](/categories/italia) in tutte le versioni:
- Spedizione gratuita in Italia
- Qualità garantita
- Reso facile entro 14 giorni
- Possibilità di personalizzazione

Scopri anche le altre [maglie nazionali per i Mondiali 2026](/categories/world-cup-2026).

### FAQ Maglia Italia 2026

**Quando è stata presentata?**
Settembre 2025, in vista delle qualificazioni ai Mondiali.

**Chi è lo sponsor tecnico?**
Adidas, che ha sostituito Puma dal 2023.

**La maglia away com'è?**
Bianca con dettagli azzurri e oro, in stile anni '90.

**Posso personalizzarla?**
Sì, con nome e numero del tuo giocatore preferito.
    `.trim(),
    image: "/blog/maglia-italia-2026.webp",
    imageAlt: "Maglia Italia Mondiali 2026",
    author: "2TSKits",
    publishedAt: "2026-09-15",
    updatedAt: "2026-09-24",
    category: "team",
    tags: [
      "italia",
      "mondiali 2026",
      "nazionale",
      "adidas",
      "azzurri",
      "maglia",
    ],
    readingTime: 7,
  },
  {
    slug: "player-version-vs-replica-differenze",
    title: "Player Version vs Replica: Guida Completa alle Differenze",
    description:
      "Scopri le differenze tra maglie Player Version e Replica. Confronto materiali, vestibilità, prezzo e quale scegliere per le tue esigenze.",
    content: `
## Player Version vs Replica: Quale Scegliere?

Una delle domande più frequenti quando si acquista una maglia da calcio è: "Qual è la differenza tra Player Version e Replica?". In questa guida analizziamo ogni aspetto per aiutarti a scegliere.

### Cos'è la Player Version (Authentic)

La Player Version, chiamata anche Authentic, è la maglia identica a quella indossata dai giocatori professionisti in campo.

**Caratteristiche:**
- Tessuto tecnico ultraleggero
- Vestibilità aderente e atletica
- Cuciture termosaldate (no cuciture tradizionali)
- Tecnologia di ventilazione avanzata
- Badge speciali (es. patch Champions League autentiche)

### Cos'è la Replica (Fan Version)

La Replica, o Fan Version, è progettata per l'uso quotidiano dei tifosi.

**Caratteristiche:**
- Tessuto più robusto e durevole
- Vestibilità comoda e rilassata
- Cuciture tradizionali
- Stesse grafiche della Player Version
- Badge stampati

### Confronto Diretto

| Aspetto | Player Version | Replica |
|---------|---------------|---------|
| Tessuto | Ultraleggero | Robusto |
| Vestibilità | Aderente | Comoda |
| Cuciture | Termosaldate | Tradizionali |
| Peso | ~130g | ~180g |
| Traspirabilità | Massima | Buona |
| Durabilità | Media | Alta |
| Prezzo | Alto | Accessibile |
| Uso ideale | Sport | Quotidiano |

### Quando Scegliere la Player Version

✅ Sei un atleta e la usi per giocare
✅ Vuoi la massima autenticità
✅ Preferisci vestibilità aderente
✅ Non ti preoccupa il prezzo premium
✅ La userai principalmente per lo sport

### Quando Scegliere la Replica

✅ La indossi principalmente allo stadio
✅ Vuoi una vestibilità comoda
✅ Cerchi un buon rapporto qualità/prezzo
✅ La laverai frequentemente
✅ La usi nella vita quotidiana

### Consigli per la Taglia

**Player Version:**
- Prendi una taglia in più rispetto al solito
- Se sei M, prendi L
- La vestibilità è molto aderente

**Replica:**
- Prendi la tua taglia normale
- Se sei M, prendi M
- La vestibilità è già comoda

### Le Differenze Visive

A prima vista, Player Version e Replica sono quasi identiche. Le differenze principali sono:

1. **Etichetta interna**: "Authentic" vs "Replica/Fan"
2. **Badge**: Ricamati vs stampati
3. **Finitura tessuto**: Più lucido vs più opaco
4. **Colletto**: Spesso diverso nel dettaglio

### Il Nostro Consiglio

Per la maggior parte dei tifosi, **la Replica è la scelta migliore**:

- Stesso design della Player Version
- Più comoda per l'uso quotidiano
- Più resistente ai lavaggi
- Prezzo più accessibile

Scegli la Player Version solo se:
- Vuoi il massimo dell'autenticità
- La usi per giocare a calcio
- Non ti preoccupa spendere di più

### FAQ

**La qualità della Replica è inferiore?**
No, è semplicemente diversa. La Replica è progettata per durare di più nell'uso quotidiano.

**I colori sono uguali?**
Sì, i colori e le grafiche sono identici.

**Quale comprare per regalo?**
Consigliamo la Replica per la maggior parte delle persone.

### Esplora la Nostra Collezione

Sfoglia le nostre maglie replica di alta qualità:
- [Maglie Serie A](/categories/serie-a) - Juventus, Inter, Milan, Napoli e tutte le squadre italiane
- [Premier League](/categories/premier-league) - Liverpool, Manchester City, Chelsea e più
- [Maglie Nazionali](/categories/nazionali) - Italia, Argentina, Brasile e tutte le nazionali

[Vai allo Shop →](/shop)
    `.trim(),
    image: "/blog/player-vs-replica.webp",
    imageAlt: "Confronto Player Version vs Replica",
    author: "2TSKits",
    publishedAt: "2026-09-10",
    updatedAt: "2026-09-24",
    category: "comparison",
    tags: [
      "player version",
      "replica",
      "authentic",
      "confronto",
      "guida",
      "differenze",
    ],
    readingTime: 6,
  },
  {
    slug: "maglia-juventus-2026-27-collezione",
    title: "Maglia Juventus 2026-27: Home, Away e Third Kit Completo",
    description:
      "Scopri la collezione completa Juventus 2026-27. Analisi design home, away e third kit Adidas. Dove comprare le maglie Juve a prezzi accessibili.",
    content: `
## Juventus 2026-27: La Collezione Completa

Adidas presenta la nuova collezione Juventus 2026-27, un ritorno alle origini con strisce bianconere classiche e dettagli moderni.

### Home Kit: Il Ritorno delle Strisce

Dopo anni di esperimenti, la Juventus torna alle iconiche strisce verticali bianconere. Un design che celebra la tradizione del club.

**Caratteristiche:**
- Strisce verticali classiche bianche e nere
- Colletto a V con bordo dorato
- Stemma ricamato con corona
- Sponsor Jeep in posizione centrale
- Tessuto Adidas AEROREADY

**I dettagli che fanno la differenza:**
- Interno collo con scritta "Fino Alla Fine"
- Tre strisce Adidas nere sulle spalle
- Finitura premium sul logo

### Away Kit: Eleganza in Trasferta

Il kit da trasferta opta per un elegante blu navy con dettagli bianchi, un omaggio agli anni '90.

**Caratteristiche:**
- Base blu navy profondo
- Dettagli bianchi e oro
- Pattern geometrico sottile
- Colletto moderno

### Third Kit: Audacia e Innovazione

Il terzo kit osa con un design contemporaneo che guarda al futuro mantenendo l'identità bianconera.

**Caratteristiche:**
- Base grigia con texture
- Accenti nero e oro
- Design ispirato all'architettura torinese
- Limited edition feeling

### La Storia delle Maglie Juventus

| Decennio | Stile Dominante |
|----------|-----------------|
| 1980s | Strisce larghe, sponsor Ariston |
| 1990s | Strisce sottili, sponsor Sony |
| 2000s | Strisce moderne, sponsor Tamoil |
| 2010s | Esperimenti (mezza maglia 2019) |
| 2020s | Ritorno classico |

### Taglie e Vestibilità

La collezione Juventus 2026-27 è disponibile in:
- **Uomo**: S, M, L, XL, XXL
- **Donna**: XS, S, M, L, XL
- **Bambino**: 4-6, 6-8, 8-10, 10-12, 12-14

**Consiglio vestibilità**: Le maglie Adidas vestono regolari. Prendi la tua taglia normale.

### I Giocatori più Richiesti

Per la personalizzazione, i nomi più richiesti sono:
1. Vlahović #9
2. Chiesa #7
3. Yildiz #10
4. Locatelli #5
5. Bremer #3

### Dove Acquistare

Su 2TSKits trovi l'intera [collezione Juventus 2026-27](/categories/juventus):

✅ Home Kit da €34.99
✅ Away Kit da €34.99
✅ Third Kit da €34.99
✅ [Kids Kit](/categories/completini-bambino) da €29.99
✅ Personalizzazione disponibile
✅ Spedizione gratuita in Italia

[Scopri tutte le maglie Juventus →](/categories/juventus)

### FAQ Juventus 2026-27

**Quando sono uscite le nuove maglie?**
Luglio 2026, prima dell'inizio della stagione.

**Posso aggiungere patch Champions League?**
Sì, offriamo tutte le patch ufficiali.

**Le maglie sono originali?**
Sono repliche di alta qualità, identiche nel design alle originali.
    `.trim(),
    image: "/blog/maglia-juventus-2026.webp",
    imageAlt: "Collezione Juventus 2026-27",
    author: "2TSKits",
    publishedAt: "2026-09-05",
    updatedAt: "2026-09-24",
    category: "team",
    tags: [
      "juventus",
      "juve",
      "2026-27",
      "adidas",
      "serie a",
      "bianconeri",
      "home",
      "away",
    ],
    readingTime: 6,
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
    headline: post.title,
    description: post.description,
    image: `${SITE_URL}${post.image}`,
    author: {
      "@type": "Organization",
      name: post.author,
      url: SITE_URL,
    },
    publisher: {
      "@type": "Organization",
      name: "2TSKits",
      logo: {
        "@type": "ImageObject",
        url: `${SITE_URL}/2tskits logo.avif`,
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
