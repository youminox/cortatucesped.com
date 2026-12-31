export const AMAZON_TAG_US = "charlielingan-20";
export const AMAZON_TAG_ES = "charlielingan-21";

export type AmazonStoreRegion = "US" | "ES";

export interface ProductRecommendation {
  name: string;
  badge?: string;
  asinUS?: string;
  asinES?: string;
  queryES?: string;
  queryUS?: string;
  query?: string;
  specs?: Record<string, string>;
  idealFor?: string;
  summary?: string;
  pros?: string[];
  cons?: string[];
  ctaLabel?: string;
}

export interface CuratedAmazonProduct extends ProductRecommendation {
  id: string;
  category:
    | "bateria"
    | "robot"
    | "electrico"
    | "gasolina"
    | "manual"
    | "desbrozadora"
    | "mantenimiento";
  keywords: string[];
}

/**
 * Top 3 cortacéspedes estrella para el escaparate de la Home y comparativas clave.
 */
export const FEATURED_HOME_MOWERS: ProductRecommendation[] = [
  {
    name: "Einhell GE-CM 36/41 Li",
    badge: "⭐ Top Batería 36V Brushless",
    queryES: "Einhell GE-CM 36/41 Li cortacesped bateria",
    queryUS: "Einhell 36V cordless lawn mower 41cm brushless",
    query: "Einhell GE-CM 36/41 Li",
    specs: {
      "Batería": "36 V (2×18 V Power X-Change)",
      Motor: "Sin escobillas (Brushless)",
      "Corte / Saco": "41 cm / 50 L con indicador",
      "Superficie": "Hasta 500 m² · 13,5 kg",
    },
    idealFor: "Jardines de 200 a 500 m² sin cable y con bajo ruido.",
    summary:
      "Motor sin escobillas de alto rendimiento con plataforma 2×18 V Power X-Change compatible con decenas de herramientas de jardín, 6 alturas de corte centralizadas y manillar plegable.",
    pros: [
      "Arranque instantáneo sin humo ni cambios de aceite",
      "Baterías intercambiables con bordeadoras y sopladores Einhell",
    ],
    cons: [
      "Empuje manual (para pendientes fuertes conviene tracción autopropulsada)",
    ],
  },
  {
    name: "Segway Navimow i105E",
    badge: "🤖 Top Robot Sin Cable GPS/RTK",
    queryES: "Segway Navimow i105E robot cortacesped",
    queryUS: "Segway Navimow i105E robotic lawn mower",
    query: "Segway Navimow i105E",
    specs: {
      Guiado: "GPS RTK + Cámara IA (sin cable)",
      "Corte / Pendiente": "18 cm / hasta 30% (16°)",
      "Superficie": "Hasta 500 m² · 58 dB(A)",
      "Protección": "IP66 lavable con manguera",
    },
    idealFor: "Quienes buscan césped perfecto sin enterrar cable perimetral.",
    summary:
      "Mapeo virtual desde la app con navegación EFLS 2.0 y corte sistemático en franjas ordenadas. Evita obstáculos con visión IA y trabaja en silencio con mulching diario.",
    pros: [
      "Cero instalación de cable perimetral y zonas excluidas desde el móvil",
      "Muy silencioso (58 dB) y protección IP66 frente a lluvia y lavado",
    ],
    cons: [
      "La antena RTK necesita visión despejada del cielo para máxima precisión",
    ],
  },
  {
    name: "Bosch ARM 37",
    badge: "⚡ Top Eléctrico Calidad-Precio",
    queryES: "Bosch ARM 37 cortacesped electrico 1400W",
    queryUS: "Bosch ARM 37 corded electric lawn mower",
    query: "Bosch ARM 37",
    specs: {
      Potencia: "1400 W Powerdrive (16 Nm)",
      "Corte / Alturas": "37 cm / 5 posiciones (20–70 mm)",
      Recogedor: "40 L rígido apilable",
      Peso: "12,0 kg con peines de bordes",
    },
    idealFor: "Jardines urbanos de 150 a 400 m² con toma eléctrica cercana.",
    summary:
      "Motor Powerdrive de alto par con peines laterales que apuran junto a muros y bordillos. Ligero, manejable y sin desgaste de baterías ni mantenimiento de motor térmico.",
    pros: [
      "Excelente par motor en hierba crecida con solo 12 kg de peso",
      "Peines laterales eficaces y repuestos de cuchilla muy accesibles",
    ],
    cons: [
      "Dependencia del cable eléctrico en parcelas con muchos árboles",
    ],
  },
];

/**
 * Catálogo curado de CortaTuCésped (respaldo editorial para comparativas y chat IA).
 */
export const CURATED_AMAZON_CATALOG: CuratedAmazonProduct[] = [
  {
    id: "einhell-ge-cm-36-41",
    category: "bateria",
    keywords: [
      "bateria",
      "litio",
      "sin cable",
      "300",
      "400",
      "500",
      "einhell",
      "silencioso",
      "brushless",
      "cortacesped",
    ],
    ...FEATURED_HOME_MOWERS[0],
  },
  {
    id: "segway-navimow-i105e",
    category: "robot",
    keywords: [
      "robot",
      "autonomo",
      "rtk",
      "gps",
      "sin cable",
      "automatico",
      "300",
      "500",
      "segway",
      "navimow",
    ],
    ...FEATURED_HOME_MOWERS[1],
  },
  {
    id: "bosch-arm-37",
    category: "electrico",
    keywords: [
      "electrico",
      "cable",
      "bosch",
      "barato",
      "economico",
      "200",
      "300",
      "400",
      "pequeno",
      "cortacesped",
    ],
    ...FEATURED_HOME_MOWERS[2],
  },
  {
    id: "worx-landroid-m500-plus",
    category: "robot",
    keywords: [
      "robot",
      "worx",
      "landroid",
      "cable perimetral",
      "bordes",
      "300",
      "500",
      "pendiente",
    ],
    name: "Worx Landroid M500 Plus",
    badge: "🤖 Robot con Corte al Borde",
    queryES: "Worx Landroid M500 Plus WR165E robot cortacesped",
    queryUS: "Worx Landroid M500 Plus robotic lawn mower",
    query: "Worx Landroid M500 Plus",
    specs: {
      Guiado: "Cable perimetral + Cut-to-Edge",
      Batería: "20 V PowerShare extraíble",
      Pendiente: "Hasta 35% (20°)",
      Superficie: "Hasta 500 m²",
    },
    idealFor: "Jardines de hasta 500 m² con bordillos y pendientes moderadas.",
    summary:
      "Plato de cuchillas flotante con diseño descentrado Cut-to-Edge para apurar bordes y batería 20 V intercambiable con herramientas Worx.",
  },
  {
    id: "greenworks-gd40lm46sp",
    category: "bateria",
    keywords: [
      "bateria",
      "autopropulsado",
      "greenworks",
      "40v",
      "pendiente",
      "grande",
      "600",
      "mulching",
    ],
    name: "Greenworks GD40LM46SP",
    badge: "🔋 Batería 40V Autopropulsado",
    queryES: "Greenworks GD40LM46SP cortacesped bateria 40v",
    queryUS: "Greenworks 40V 18 inch self propelled cordless lawn mower",
    query: "Greenworks GD40LM46SP",
    specs: {
      Batería: "40 V Li-Ion Brushless",
      Tracción: "Autopropulsado · Chasis acero",
      "Corte / Saco": "46 cm / 55 L + 3 en 1",
      Superficie: "Hasta 600–750 m²",
    },
    idealFor: "Jardines medianos-grandes que quieren comodidad sin gasolina.",
    summary:
      "Chasis de acero de 46 cm con tracción trasera autopropulsada, función mulching y descarga lateral sin humos.",
  },
  {
    id: "honda-hrg-466-skep",
    category: "gasolina",
    keywords: [
      "gasolina",
      "naftero",
      "4t",
      "honda",
      "autopropulsado",
      "grande",
      "pendiente",
      "potente",
      "700",
      "1000",
    ],
    name: "Honda HRG 466 SKEP",
    badge: "⛽ Referencia Gasolina 4T",
    queryES: "Honda HRG 466 SKEP cortacesped gasolina",
    queryUS: "Honda HRN216VKA self propelled gas lawn mower",
    query: "Honda HRG 466 SKEP",
    specs: {
      Motor: "Honda GCVx145 4T OHV (145 cc)",
      Tracción: "Autopropulsada · Chasis acero",
      "Corte / Saco": "46 cm / 50 L + Versamow",
      Peso: "31,0 kg",
    },
    idealFor: "Parcelas de 600 a 1.200 m² con hierba densa o pendiente.",
    summary:
      "Motor 4T de arranque fácil Auto-Choke con sistema mulching selectivo Versamow y tracción fiable para uso intensivo.",
  },
  {
    id: "fiskars-staysharp-max",
    category: "manual",
    keywords: [
      "manual",
      "helicoidal",
      "sin motor",
      "silencioso",
      "ecologico",
      "fiskars",
      "pequeno",
      "100",
      "150",
    ],
    name: "Fiskars StaySharp Max",
    badge: "🌿 Top Manual Helicoidal",
    queryES: "Fiskars StaySharp Max cortacesped manual helicoidal",
    queryUS: "Fiskars StaySharp Max 18 inch reel mower",
    query: "Fiskars StaySharp Max",
    specs: {
      Mecanismo: "InertiaDrive sin contacto",
      "Corte / Alturas": "45 cm / 25–100 mm",
      Emisiones: "0 W · Silencio total",
      Peso: "23,5 kg",
    },
    idealFor: "Céspedes finos de hasta 250 m² con corte limpio tipo tijera.",
    summary:
      "Transmisión por cadena que duplica la fuerza de corte sin fricción metálica y con ajuste hasta 100 mm.",
  },
  {
    id: "briggs-sae30-600ml",
    category: "mantenimiento",
    keywords: [
      "aceite",
      "sae 30",
      "10w30",
      "lubricante",
      "motor",
      "mantenimiento",
      "bujia",
      "4 tiempos",
      "4t",
    ],
    name: "Briggs & Stratton SAE 30 600 ml",
    badge: "🛢️ Aceite OEM Motor 4T",
    queryES: "Briggs Stratton aceite SAE 30 600 ml cortacesped",
    queryUS: "Briggs and Stratton SAE 30 4-cycle engine oil",
    query: "Briggs & Stratton SAE 30 600 ml",
    specs: {
      Viscosidad: "SAE 30 monogrado 4T",
      Formato: "Botella 600 ml (carga exacta)",
      Normativa: "API SJ / CD detergente",
      "Rango uso": "+4 °C a +38 °C",
    },
    idealFor: "Cambio anual de aceite en motores 4T Honda, B&S y Loncin.",
    summary:
      "Dosis exacta de 600 ml formulada para motores de cortacésped refrigerados por aire con protección antidesgaste térmica.",
  },
  {
    id: "einhell-desbrozadora-bateria",
    category: "desbrozadora",
    keywords: [
      "desbrozadora",
      "bordeadora",
      "orilladora",
      "maleza",
      "bordes",
      "recortabordes",
      "hilo",
    ],
    name: "Einhell AGILLO 36/255 BL",
    badge: "✂️ Desbrozadora Brushless 36V",
    queryES: "Einhell AGILLO 36/255 BL desbrozadora bateria",
    queryUS: "Einhell brushless cordless string trimmer brush cutter 36V",
    query: "Einhell AGILLO 36/255 BL",
    specs: {
      Motor: "Sin escobillas 36 V (2×18 V)",
      Corte: "Hilo 30 cm + disco 3 dientes 25,5 cm",
      Ergonomía: "Manillar bici + arnés confort",
      Eje: "Divisible en aluminio",
    },
    idealFor: "Perfilar bordes, taludes y maleza densa sin cables ni gasolina.",
    summary:
      "Desbrozadora sin escobillas con doble cabezal (hilo automático y cuchilla metálica) y regulación electrónica de velocidad.",
  },
];

/**
 * Construye el enlace oficial de Amazon Afiliados según región:
 * - USA y Latinoamérica (US): amazon.com con tag=charlielingan-20 (~87% del tráfico real GSC/AdSense)
 * - España y Europa (ES): amazon.es con tag=charlielingan-21 (~12% del tráfico real GSC/AdSense)
 */
export function buildAmazonUrl(
  product: Pick<ProductRecommendation, "asinES" | "asinUS" | "queryES" | "queryUS" | "query" | "name">,
  region: AmazonStoreRegion
): string {
  if (region === "ES") {
    if (product.asinES) {
      return `https://www.amazon.es/dp/${product.asinES}?tag=${AMAZON_TAG_ES}`;
    }
    const q = encodeURIComponent(product.queryES || product.query || product.name || "cortacesped");
    return `https://www.amazon.es/s?k=${q}&tag=${AMAZON_TAG_ES}`;
  }

  if (product.asinUS) {
    return `https://www.amazon.com/dp/${product.asinUS}?tag=${AMAZON_TAG_US}`;
  }
  const q = encodeURIComponent(product.queryUS || product.query || product.name || "lawn mower");
  return `https://www.amazon.com/s?k=${q}&tag=${AMAZON_TAG_US}`;
}

/**
 * Detecta la tienda óptima del usuario según zona horaria e idioma del navegador.
 * Default SSR = "US" (amazon.com / charlielingan-20) porque EE. UU. Hispano + México + Latam
 * concentran ~87% de las impresiones de GSC y ~85% de los ingresos de AdSense del dominio.
 */
export function detectUserAmazonRegion(): AmazonStoreRegion {
  if (typeof window === "undefined") {
    return "US";
  }
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
    const lang = (navigator.language || "").toLowerCase();
    if (
      tz === "Europe/Madrid" ||
      tz === "Atlantic/Canary" ||
      tz === "Europe/Ceuta" ||
      tz.startsWith("Europe/") ||
      lang === "es-es"
    ) {
      return "ES";
    }
    return "US";
  } catch {
    return "US";
  }
}
