// Special edition shirts from the pulsesfootball.com "special-editions" collection, pages 1 and 2 (Nov 2026).
// Left out because already in the catalog: Fiorentina centenaria, Napoli MSC azzurra, Milan nera/verde (Off-W),
// Inter snake pink/white/black and white Betsson, Japan waves 24/25. Same-design fan/player pairs were kept once.
// Front + back image when available. Dry run by default; pass --apply to write.
import { config } from "dotenv";
import { Prisma, PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { v2 as cloudinary } from "cloudinary";

config();

cloudinary.config({
  cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }),
});

const apply = process.argv.includes("--apply");
const SOURCE = "https://cdn.shopify.com/s/files/1/0947/9038/5987/files/";

type Kind = "men" | "kids" | "jacket";
type Jersey = { title: string; team: string; category: string; kind?: Kind; images: string[] };

const jerseys: Jersey[] = [
  { title: "TURCHIA MAGLIA RETRO HOME 1996", team: "Turchia", category: "retro", images: ["turkiye-1996-i-home-jersey-retro-version-1.png", "turkiye-1996-i-home-jersey-retro-version-2.png"] },
  { title: "ARSENAL MAGLIA EDIZIONE SPECIALE ROSSA 2026/27", team: "Arsenal", category: "special-edition", images: ["nm-1609-player-01_01c9241a-011a-49ae-af98-677c2350b584.png"] },
  { title: "PSG MAGLIA EDIZIONE SPECIALE NERA ORO 2025/26", team: "PSG", category: "special-edition", images: ["915019744377.jpg", "353953052277.jpg"] },
  { title: "MANCHESTER UNITED MAGLIA EDIZIONE SPECIALE NERA 2026/27", team: "Manchester United", category: "special-edition", images: ["nm-1609-player-01_98397efa-8ab8-4c25-b0a0-d1da86e95977.png", "nm-1609-player-02_1b96f529-1f9a-425f-96d9-332766a3f202.png"] },
  { title: "BORUSSIA DORTMUND MAGLIA ANNIVERSARIO STADIO 2023/24", team: "Borussia Dortmund", category: "special-edition", images: ["nm-1609-fan-01.png", "nm-1609-fan-02.png"] },
  { title: "ARSENAL MAGLIA EDIZIONE SPECIALE VERDE 2026/27", team: "Arsenal", category: "special-edition", images: ["nm-1609-player-01_aee68fe1-ba57-4b3c-a278-f84a851654dc.png", "nm-1609-player-02_afc42d3c-ad81-42d6-a7fb-d32f716e40aa.png"] },
  { title: "MANCHESTER UNITED MAGLIA EDIZIONE SPECIALE BIANCA FLOREALE 2026/27", team: "Manchester United", category: "special-edition", images: ["nm-1609-fan-01_1f389317-0af8-42d5-8fc7-7d8d2955bc57.png", "nm-1609-fan-02_02d7f6c5-2949-4845-b050-20a2a3ee2270.png"] },
  { title: "ARSENAL MAGLIA EDIZIONE SPECIALE NERA ORO 2026/27", team: "Arsenal", category: "special-edition", images: ["nm-1609-player-01_e7d4a1f2-178f-4711-a65e-e7ce39871e71.png", "nm-1609-player-02_7b198b3b-ebf4-43e8-86ed-71d30661df62.png"] },
  { title: "MANCHESTER UNITED MAGLIA EDIZIONE SPECIALE BIANCA 2026/27", team: "Manchester United", category: "special-edition", images: ["nm-1609-player-01_5900fbd6-9b6b-4702-813f-1479e9d2debe.png", "nm-1609-player-02_8450471b-23f5-48fd-b55d-37999529ffc6.png"] },
  { title: "ARSENAL MAGLIA EDIZIONE SPECIALE NERA BIANCA 2026/27", team: "Arsenal", category: "special-edition", images: ["nm-1609-player-01_ab0e02d8-c35a-4a80-9c93-4b7dea14b2b2.png", "nm-1609-player-02_a5b7e35a-1c61-4adb-909f-6d6d25fa2a00.png"] },
  { title: "CLUB AMERICA MAGLIA EDIZIONE SPECIALE STELLE 2026/27", team: "Club America", category: "special-edition", images: ["nm-1309-fan-01_cbe58366-b57e-467d-9ec3-33db571946bc.png", "nm-1309-fan-02_619fb01e-11b0-41c5-8c98-8d7e6f61e867.png"] },
  { title: "ARSENAL MAGLIA EDIZIONE SPECIALE NERA 2026/27", team: "Arsenal", category: "special-edition", images: ["nm-1609-player-01_edb86bae-b73f-48a2-8ab7-71b0b0a14d3e.png", "nm-1609-player-02_a5d77c58-ced2-4748-963f-a3650eef51e0.png"] },
  { title: "ARSENAL MAGLIA EDIZIONE SPECIALE BEIGE 2026/27", team: "Arsenal", category: "special-edition", images: ["nm-1609-player-01_9b88b382-6d64-48f6-98e8-fcbae03acf41.png", "nm-1609-player-02_971f30e7-ffdb-44bf-b9f3-e7951de08079.png"] },
  { title: "BORUSSIA DORTMUND MAGLIA ANNIVERSARIO GIALLO FLUO 2024/25", team: "Borussia Dortmund", category: "special-edition", images: ["nm-1509-fan-01_98067511-eae2-43a2-b0a7-01014e2c111a.png", "nm-1509-fan-02_b1ec021d-88e6-430c-9a2d-2f08e3d38fcd.png"] },
  { title: "ARSENAL MAGLIA EDIZIONE SPECIALE BIANCA 2026/27", team: "Arsenal", category: "special-edition", images: ["nm-1609-player-01_7449d304-4663-45c6-a399-6c201ec838dd.png", "nm-1609-player-02_f0fc99c0-68dc-4996-9dfc-157a583e72be.png"] },
  { title: "MANCHESTER UNITED MAGLIA EDIZIONE SPECIALE BIANCA FIAMME 2026/27", team: "Manchester United", category: "special-edition", images: ["nm-1609-fan-01_8b632316-2def-4292-a5a8-20c0d259abe2.png", "nm-1609-fan-02_fea2c39d-4972-4f42-a3a2-b91aa5ad23e2.png"] },
  { title: "MANCHESTER UNITED MAGLIA EDIZIONE SPECIALE CREMA 2026/27", team: "Manchester United", category: "special-edition", images: ["nm-1609-fan-01_88e58af6-e026-4119-a25e-b9a095e995b6.png", "nm-1609-fan-02_848485ec-a1b0-465d-a302-39f45aa4862d.png"] },
  { title: "MANCHESTER UNITED MAGLIA EDIZIONE SPECIALE NERA ROSSA 2026/27", team: "Manchester United", category: "special-edition", images: ["nm-1609-fan-01_c54384f4-e8f9-42e5-90ef-0546bb60cb9c.png", "nm-1609-fan-02_f1a86d99-cc55-4705-8aff-bd68ee9a344a.png"] },
  { title: "SSC NAPOLI MAGLIA EDIZIONE SPECIALE BLU ORO 2026/27", team: "Napoli", category: "special-edition", images: ["nm-1309-fan-01_e4a62ef5-ca44-42f0-a53f-482001a852b9.png", "nm-1309-fan-02_78627526-325e-4a42-8b8d-56dfa25ebcd2.png"] },
  { title: "BRIGHTON MAGLIA EDIZIONE SPECIALE AZZURRA 2026/27", team: "Brighton", category: "special-edition", images: ["nm-0809-fan-01_2ca76da3-b622-435d-815e-7f02f0f24695.png", "nm-0809-fan-02_cedc46c1-dde9-416b-aee5-66d21b3b5594.png"] },
  { title: "CHIVAS MAGLIA EDIZIONE SPECIALE BIANCA ROSA 2026/27", team: "Chivas", category: "special-edition", images: ["nm-1309-fan-01.png", "nm-1309-fan-02.png"] },
  { title: "CHIVAS MAGLIA EDIZIONE SPECIALE BIANCA ROSSA 2026/27", team: "Chivas", category: "special-edition", images: ["nm-3007-fan-01.png", "nm-3007-fan-02.png"] },
  { title: "BRASILE MAGLIA EDIZIONE SPECIALE GOAT 11 BLACKOUT GRIGIA", team: "Brasile", category: "special-edition", images: ["392834761923.jpg", "300543154877.jpg"] },
  { title: "ARGENTINA MAGLIA EDIZIONE SPECIALE CELESTE BIANCA", team: "Argentina", category: "special-edition", images: ["315152420080.jpg", "570017846724.jpg"] },
  { title: "AC MILAN MAGLIA PRE-PARTITA NERA 2025/26", team: "AC Milan", category: "special-edition", images: ["617330348891.png", "343706452283.png"] },
  { title: "AC MILAN MAGLIA FOURTH ROSSA VERDE 2025/26", team: "AC Milan", category: "special-edition", images: ["847809896465.jpg", "797534007033.jpg"] },
  { title: "GIAPPONE MAGLIA EDIZIONE SPECIALE ROSA 2024/25", team: "Giappone", category: "special-edition", images: ["742747153762.jpg", "339394956462.jpg"] },
  { title: "GIAPPONE MAGLIA EDIZIONE SPECIALE TOKYO GHOUL 2024/25", team: "Giappone", category: "special-edition", images: ["940882736763.jpg", "409932808784.jpg"] },
  { title: "BRASILE COMPLETINO BAMBINO CRISTO REDENTORE BLU 2024/25", team: "Brasile", category: "completini-bambino", kind: "kids", images: ["497754219788.jpg", "594504137480.jpg"] },
  { title: "BRASILE COMPLETINO BAMBINO CRISTO REDENTORE GRIGIO 2024/25", team: "Brasile", category: "completini-bambino", kind: "kids", images: ["178333992160.jpg", "664642971513.jpg"] },
  { title: "BRASILE COMPLETINO BAMBINO CRISTO REDENTORE GIALLO 2024/25", team: "Brasile", category: "completini-bambino", kind: "kids", images: ["751655953580.jpg", "334595926780.jpg"] },
  { title: "ITALIA MAGLIA EDIZIONE SPECIALE VERSACE NERA ORO 2023/24", team: "Italia", category: "special-edition", images: ["674963043156.jpg", "887631133210.jpg"] },
  { title: "GIAPPONE MAGLIA EDIZIONE SPECIALE PAIN 2024/25", team: "Giappone", category: "special-edition", images: ["364812704656.jpg", "763021687585.jpg"] },
  { title: "GIAPPONE MAGLIA EDIZIONE SPECIALE SASUKE 2024/25", team: "Giappone", category: "special-edition", images: ["233979655815.jpg", "271404121767.jpg"] },
  { title: "INTER MIAMI MAGLIA EDIZIONE SPECIALE ROSA AZZURRA 2024/25", team: "Inter Miami", category: "special-edition", images: ["685373091458.jpg", "578583043261.jpg"] },
  { title: "INTER MIAMI MAGLIA EDIZIONE SPECIALE NERA 2024/25", team: "Inter Miami", category: "special-edition", images: ["293084417976.jpg", "634603410056.jpg"] },
  { title: "INTER MAGLIA EDIZIONE SPECIALE SERPENTE GIALLA 2024/25", team: "Inter", category: "special-edition", images: ["275043087678.jpg", "126244052896.jpg"] },
  { title: "GIAPPONE MAGLIA EDIZIONE SPECIALE BIANCA NERA 2024/25", team: "Giappone", category: "special-edition", images: ["518020115167.jpg", "598383842431.jpg"] },
  { title: "PSG MAGLIA EDIZIONE SPECIALE NERA ROSA 2024/25", team: "PSG", category: "special-edition", images: ["856249300119.jpg", "940625962458.jpg"] },
  { title: "GIAPPONE MAGLIA EDIZIONE SPECIALE SHIN CHAN 2024/25", team: "Giappone", category: "special-edition", images: ["477383462725.jpg", "162083527725.jpg"] },
  { title: "GIAPPONE MAGLIA EDIZIONE SPECIALE GOKU 2024/25", team: "Giappone", category: "special-edition", images: ["388949988768.jpg", "286288656991.jpg"] },
  { title: "GIAPPONE MAGLIA EDIZIONE SPECIALE GRIGIA 2024/25", team: "Giappone", category: "special-edition", images: ["986436026469.jpg", "203308209510.jpg"] },
  { title: "GIAPPONE MAGLIA EDIZIONE SPECIALE MANGA GRIGIA 2024/25", team: "Giappone", category: "special-edition", images: ["133661375182.jpg", "377969952362.jpg"] },
  { title: "GIAPPONE MAGLIA EDIZIONE SPECIALE SAKURA BIANCA 2024/25", team: "Giappone", category: "special-edition", images: ["821179805146.jpg", "740249620780.jpg"] },
  { title: "LIVERPOOL MAGLIA EDIZIONE SPECIALE NERA 2024/25", team: "Liverpool", category: "special-edition", images: ["533816640920.png", "736116857147.png"] },
  { title: "ITALIA MAGLIA EDIZIONE SPECIALE VERSACE NERA ARGENTO 2023/24", team: "Italia", category: "special-edition", images: ["417322802239.jpg", "182147862333.jpg"] },
  { title: "GIAPPONE MAGLIA EDIZIONE SPECIALE DRAGO BLU 2024/25", team: "Giappone", category: "special-edition", images: ["912419364327.jpg", "263824031265.jpg"] },
  { title: "GIAPPONE MAGLIA EDIZIONE SPECIALE ONDA BEIGE 2024/25", team: "Giappone", category: "special-edition", images: ["632330114644.jpg", "685970351207.jpg"] },
  { title: "BRASILE MAGLIA EDIZIONE SPECIALE GOAT 11 NERA", team: "Brasile", category: "special-edition", images: ["898629354662.jpg", "192984083699.jpg"] },
  { title: "ARGENTINA MAGLIA EDIZIONE SPECIALE 2020/21", team: "Argentina", category: "special-edition", images: ["760916365511.jpg", "643052153322.jpg"] },
  { title: "ARGENTINA MAGLIA EDIZIONE SPECIALE BEIGE 2020/21", team: "Argentina", category: "special-edition", images: ["211221913805.jpg", "245932452382.jpg"] },
  { title: "GIAPPONE MAGLIA EDIZIONE SPECIALE DRAGO BIANCA 2023/24", team: "Giappone", category: "special-edition", images: ["204751661806.jpg", "775260045684.jpg"] },
  { title: "GIAPPONE MAGLIA EDIZIONE SPECIALE FUJIYAMA 2023/24", team: "Giappone", category: "special-edition", images: ["552671256666.jpg", "363138007296.jpg"] },
  { title: "ITALIA MAGLIA EDIZIONE SPECIALE VERDE 2023/24", team: "Italia", category: "special-edition", images: ["676343126217.jpg", "311403411062.jpg"] },
  { title: "GIAPPONE MAGLIA EDIZIONE SPECIALE NERA 2023/24", team: "Giappone", category: "special-edition", images: ["732335893463.jpg", "167604620155.jpg"] },
  { title: "ITALIA MAGLIA EDIZIONE SPECIALE BIANCA ORO 2023/24", team: "Italia", category: "special-edition", images: ["438698914853.jpg", "392786343598.jpg"] },
  { title: "AJAX MAGLIA EDIZIONE SPECIALE BOB MARLEY 2023/24", team: "Ajax", category: "special-edition", images: ["108582330938.jpg", "479160408513.jpg"] },
  { title: "PSG MAGLIA EDIZIONE SPECIALE VIOLA 2023/24", team: "PSG", category: "special-edition", images: ["255108166924.jpg", "163633638130.jpg"] },
  { title: "ARGENTINA MAGLIA EDIZIONE SPECIALE MESSI LA PULGA", team: "Argentina", category: "special-edition", images: ["years-special-edition-special-edition-50-men-s-shirt-701.jpg", "163077106861.jpg"] },
  { title: "INTER MIAMI MAGLIA EDIZIONE SPECIALE CAMO VERDE", team: "Inter Miami", category: "special-edition", images: ["836807651319.png", "791758896888.jpg"] },
  { title: "INTER MIAMI MAGLIA EDIZIONE SPECIALE CAMO ROSA", team: "Inter Miami", category: "special-edition", images: ["528933479199.png", "189316432202.png"] },
  { title: "LIVERPOOL MAGLIA EDIZIONE SPECIALE ROSSA BIANCA 2024/25", team: "Liverpool", category: "special-edition", images: ["115329768775.jpg", "323471687676.jpg"] },
  { title: "ARGENTINA MAGLIA EDIZIONE SPECIALE 50 ANNI 2024/25", team: "Argentina", category: "special-edition", images: ["660577743322.png", "407963961459.png"] },
  { title: "PORTOGALLO MAGLIA EDIZIONE SPECIALE ROSA 2026/27", team: "Portogallo", category: "special-edition", images: ["841447095295.png", "651190091046.png"] },
  { title: "BRASILE MAGLIA EDIZIONE SPECIALE ROSSA 2026/27", team: "Brasile", category: "special-edition", images: ["965410316660.png", "619713768439.png"] },
  { title: "BENFICA MAGLIA EDIZIONE SPECIALE AQUILA 2025/26", team: "Benfica", category: "special-edition", images: ["848181793461.png", "826535654183.png"] },
  { title: "NORVEGIA MAGLIA EDIZIONE SPECIALE NERA 2026/27", team: "Norvegia", category: "special-edition", images: ["473032685543.jpg", "692954242709.jpg"] },
  { title: "BRASILE GIACCA EDIZIONE SPECIALE BLU 2026", team: "Brasile", category: "giacche", kind: "jacket", images: ["850239184203.jpg", "832746956118.jpg"] },
  { title: "BRASILE GIACCA EDIZIONE SPECIALE NERA 2026", team: "Brasile", category: "giacche", kind: "jacket", images: ["401290003946.jpg", "881895193939.jpg"] },
  { title: "GIAPPONE MAGLIA EDIZIONE SPECIALE ROSA RICAMATA 2026/27", team: "Giappone", category: "special-edition", images: ["nm-2506-fan-01_64e890fb-a621-4620-a302-6fc9e4ed422c.png", "nm-2506-fan-02_e5385cae-3d8e-4f3b-ba0c-7486d11d55b3.png"] },
  { title: "MESSICO MAGLIA EDIZIONE SPECIALE BIANCA NERA", team: "Messico", category: "special-edition", images: ["nm-1207-714-special-01.png", "nm-1207-714-special-02.png"] },
  { title: "MESSICO MAGLIA EDIZIONE SPECIALE BIANCA ROSA", team: "Messico", category: "special-edition", images: ["nm-1207-714-special-01_76fc9db2-89d2-403a-ae36-7d0a008e232f.png", "nm-1207-714-special-02_98bb720a-4b71-43ac-adca-cc676b477dd5.png"] },
  { title: "PORTOGALLO MAGLIA EDIZIONE SPECIALE GRIGIA", team: "Portogallo", category: "special-edition", images: ["nm-1207-703-special-01.png", "nm-1207-703-special-02.png"] },
  { title: "IRLANDA MAGLIA EDIZIONE SPECIALE VERDE 2026/27", team: "Irlanda", category: "special-edition", images: ["nm-1507-fan-01_7aab2273-6024-497c-8cfe-d42340e3f653.jpg", "nm-1507-fan-02_a8d16f03-90f5-481c-9b35-bbd16b042668.jpg"] },
  { title: "CHIVAS MAGLIA EDIZIONE SPECIALE ROSSA 2026/27", team: "Chivas", category: "special-edition", images: ["w_2.png", "nm-2807-fanhome-02.png"] },
  { title: "BRASILE MAGLIA EDIZIONE SPECIALE CRISTO REDENTORE NERA", team: "Brasile", category: "special-edition", images: ["804994533789.jpg", "861668180543.jpg"] },
  { title: "GIAPPONE MAGLIA EDIZIONE SPECIALE VEGETA 2024/25", team: "Giappone", category: "special-edition", images: ["292232726895.jpg", "510076013404.jpg"] },
  { title: "BRASILE MAGLIA EDIZIONE SPECIALE CRISTO REDENTORE GIALLA", team: "Brasile", category: "special-edition", images: ["900517853959.jpg", "248337917877.jpg"] },
  { title: "GIAPPONE MAGLIA EDIZIONE SPECIALE BLU 2024/25", team: "Giappone", category: "special-edition", images: ["620408691416.jpg", "801151733646.jpg"] },
  { title: "GIAPPONE MAGLIA EDIZIONE SPECIALE GOKU NERA ROSSA 2024/25", team: "Giappone", category: "special-edition", images: ["130917820058.jpg", "286563957149.jpg"] },
  { title: "GIAPPONE MAGLIA EDIZIONE SPECIALE SAKURA CREMA 2024/25", team: "Giappone", category: "special-edition", images: ["919907931060.jpg", "864937636250.jpg"] },
  { title: "GIAPPONE MAGLIA EDIZIONE SPECIALE BIANCA BLU 2024/25", team: "Giappone", category: "special-edition", images: ["556487799547.jpg", "233661848619.jpg"] },
  { title: "GIAPPONE MAGLIA EDIZIONE SPECIALE BIANCA 2024/25", team: "Giappone", category: "special-edition", images: ["711596878550.jpg", "481652750151.jpg"] },
  { title: "SPORTING LISBONA MAGLIA EDIZIONE SPECIALE NERA 2024/25", team: "Sporting Lisbona", category: "special-edition", images: ["435267686491.png", "812303171105.png"] },
  { title: "GIAPPONE MAGLIA EDIZIONE SPECIALE MANGA 2025/26", team: "Giappone", category: "special-edition", images: ["132718540862.png", "725241000266.png"] },
  { title: "ITALIA MAGLIA EDIZIONE SPECIALE VERSACE BIANCA 2023/24", team: "Italia", category: "special-edition", images: ["223022647482.jpg", "261094088643.jpg"] },
  { title: "GIAPPONE MAGLIA EDIZIONE SPECIALE GOKU ARANCIONE 2024/25", team: "Giappone", category: "special-edition", images: ["333762291196.jpg", "671581042093.jpg"] },
  { title: "MANCHESTER UNITED MAGLIA EDIZIONE SPECIALE DRAGO 2025/26", team: "Manchester United", category: "special-edition", images: ["782709779777.jpg", "201482149924.jpg"] },
];

// Prices must exist in the Shopify price variant map (src/lib/shopify.ts); these match the rest of each category.
const PRICING: Record<Kind, { price: string; discountedPrice: string; sizes: string[] }> = {
  men: { price: "34.99", discountedPrice: "29.99", sizes: ["S", "M", "L", "XL", "XXL"] },
  kids: { price: "49.99", discountedPrice: "44.99", sizes: ["BAMBINO S", "BAMBINO M", "BAMBINO L", "BAMBINO XL"] },
  jacket: { price: "69.99", discountedPrice: "59.99", sizes: ["S", "M", "L", "XL", "XXL"] },
};

const NOUN: Record<Kind, string> = { men: "Maglia", kids: "Completino", jacket: "Giacca" };

function slugify(value: string) {
  return value.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/&/g, " and ").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

async function upload(file: string, slug: string, side: string) {
  const publicId = `2tskits/special-edition/${slug}-${side}`;
  try {
    const existing = await cloudinary.api.resource(publicId);
    return existing.secure_url as string;
  } catch {
    const uploaded = await cloudinary.uploader.upload(SOURCE + file, { public_id: publicId, overwrite: false, resource_type: "image" });
    return uploaded.secure_url;
  }
}

function description(j: Jersey) {
  const what = j.kind === "kids" ? "Completino bambino (maglia e pantaloncini)" : NOUN[j.kind ?? "men"];
  return `${what} ${j.team}: ${j.title.toLowerCase()}. Edizione speciale dal design unico, tessuto traspirante e stampa curata in ogni dettaglio.`;
}

async function main() {
  const categories = new Map((await prisma.category.findMany()).map((c) => [c.slug, c.id]));
  const missing = [...new Set(jerseys.map((j) => j.category))].filter((slug) => !categories.has(slug));
  if (missing.length) throw new Error(`Missing categories: ${missing.join(", ")}`);

  let created = 0;
  let skipped = 0;
  for (const j of jerseys) {
    const slug = slugify(j.title);
    if (await prisma.product.findUnique({ where: { slug } })) {
      console.log(`Skip (exists): ${j.title}`);
      skipped++;
      continue;
    }
    if (!apply) {
      console.log(`Would create [${j.category}] ${j.title} (${j.images.length} img)`);
      continue;
    }
    const kind = j.kind ?? "men";
    const { price, discountedPrice, sizes } = PRICING[kind];
    const urls = [];
    for (const [i, file] of j.images.entries()) urls.push(await upload(file, slug, i === 0 ? "front" : "back"));
    await prisma.product.create({ data: {
      title: j.title,
      slug,
      shortDescription: `${NOUN[kind]} ${j.team} - edizione speciale`,
      description: description(j),
      price: new Prisma.Decimal(price),
      discountedPrice: new Prisma.Decimal(discountedPrice),
      quantity: 100,
      isActive: true,
      tags: [j.team, "Nuovi Arrivi", "Special Edition", kind === "jacket" ? "Giacche" : "Football Jersey"],
      categoryId: categories.get(j.category)!,
      productImages: { create: urls.map((url, order) => ({ url, alt: `${j.title}${order === 0 ? "" : " - retro"}`, order })) },
      productVariants: { create: sizes.map((size, index) => ({ color: "Default", size, isDefault: index === 1 })) },
    }});
    created++;
    console.log(`[${created}] Created [${j.category}] ${j.title}`);
  }
  console.log(JSON.stringify({ total: jerseys.length, created, skipped, apply }, null, 2));
}

main().catch((error) => { console.error(error); process.exitCode = 1; }).finally(() => prisma.$disconnect());
