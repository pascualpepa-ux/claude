// Universo demo: datos de referencia realistas (aprox.) usados cuando no hay
// proveedor de datos en tiempo real configurado, o como respaldo campo a campo.

export interface UniverseEntry {
  ticker: string;
  name: string;
  type: "Acción" | "ETF";
  sector: string;
  description: string;
  price: number;
  pe: number | null;
  forwardPe: number | null;
  sectorPe: number;
  epsGrowth: number | null;
  dividendYield: number;
  analysts: { buy: number; hold: number; sell: number } | null;
  targetPrice: number | null;
  drift: number; // retorno anual esperado para la serie demo
  vol: number; // volatilidad anual para la serie demo
  news: { headline: string; source: string; sentiment: number; daysAgo: number }[];
}

export const UNIVERSE: UniverseEntry[] = [
  {
    ticker: "AAPL", name: "Apple Inc.", type: "Acción", sector: "Tecnología",
    description: "Fabricante del iPhone, Mac y un ecosistema de servicios con alta fidelidad de clientes.",
    price: 232.5, pe: 35.2, forwardPe: 30.1, sectorPe: 28, epsGrowth: 10.5, dividendYield: 0.45,
    analysts: { buy: 28, hold: 14, sell: 3 }, targetPrice: 250, drift: 0.12, vol: 0.24,
    news: [
      { headline: "Apple supera expectativas de ingresos por servicios", source: "Reuters", sentiment: 0.6, daysAgo: 2 },
      { headline: "Ventas de iPhone en China muestran debilidad", source: "Bloomberg", sentiment: -0.4, daysAgo: 5 },
      { headline: "Apple amplía su programa de recompra de acciones", source: "CNBC", sentiment: 0.5, daysAgo: 9 },
    ],
  },
  {
    ticker: "MSFT", name: "Microsoft Corp.", type: "Acción", sector: "Tecnología",
    description: "Software empresarial, nube Azure e inversiones líderes en inteligencia artificial.",
    price: 428.1, pe: 35.8, forwardPe: 31.0, sectorPe: 28, epsGrowth: 14.2, dividendYield: 0.75,
    analysts: { buy: 50, hold: 6, sell: 0 }, targetPrice: 500, drift: 0.15, vol: 0.22,
    news: [
      { headline: "Azure crece por encima del 30% impulsado por la IA", source: "Reuters", sentiment: 0.7, daysAgo: 3 },
      { headline: "Microsoft eleva su gasto de capital en centros de datos", source: "WSJ", sentiment: 0.1, daysAgo: 6 },
    ],
  },
  {
    ticker: "NVDA", name: "NVIDIA Corp.", type: "Acción", sector: "Semiconductores",
    description: "Líder en GPUs y chips para centros de datos e inteligencia artificial.",
    price: 138.4, pe: 55.1, forwardPe: 32.5, sectorPe: 30, epsGrowth: 45.0, dividendYield: 0.03,
    analysts: { buy: 55, hold: 5, sell: 1 }, targetPrice: 170, drift: 0.35, vol: 0.5,
    news: [
      { headline: "Demanda de chips Blackwell supera la oferta", source: "Bloomberg", sentiment: 0.8, daysAgo: 1 },
      { headline: "Nuevas restricciones de exportación preocupan al sector", source: "FT", sentiment: -0.5, daysAgo: 4 },
      { headline: "NVIDIA reporta márgenes récord en el trimestre", source: "CNBC", sentiment: 0.7, daysAgo: 12 },
    ],
  },
  {
    ticker: "GOOGL", name: "Alphabet Inc.", type: "Acción", sector: "Comunicaciones",
    description: "Dueña de Google, YouTube y Google Cloud; fuerte generación de caja publicitaria.",
    price: 171.2, pe: 23.4, forwardPe: 20.2, sectorPe: 22, epsGrowth: 16.0, dividendYield: 0.47,
    analysts: { buy: 45, hold: 11, sell: 0 }, targetPrice: 205, drift: 0.14, vol: 0.28,
    news: [
      { headline: "Google Cloud alcanza rentabilidad sostenida", source: "Reuters", sentiment: 0.6, daysAgo: 2 },
      { headline: "Fallo antimonopolio podría afectar el negocio de búsqueda", source: "WSJ", sentiment: -0.6, daysAgo: 7 },
    ],
  },
  {
    ticker: "AMZN", name: "Amazon.com Inc.", type: "Acción", sector: "Consumo discrecional",
    description: "Comercio electrónico global y AWS, el mayor proveedor de nube del mundo.",
    price: 197.8, pe: 42.0, forwardPe: 33.5, sectorPe: 26, epsGrowth: 24.0, dividendYield: 0,
    analysts: { buy: 62, hold: 3, sell: 0 }, targetPrice: 230, drift: 0.16, vol: 0.31,
    news: [
      { headline: "AWS acelera su crecimiento por demanda de IA", source: "CNBC", sentiment: 0.6, daysAgo: 3 },
      { headline: "Amazon mejora márgenes en su negocio minorista", source: "Bloomberg", sentiment: 0.4, daysAgo: 10 },
    ],
  },
  {
    ticker: "META", name: "Meta Platforms", type: "Acción", sector: "Comunicaciones",
    description: "Facebook, Instagram y WhatsApp; gran inversión en IA y realidad mixta.",
    price: 567.0, pe: 27.5, forwardPe: 23.8, sectorPe: 22, epsGrowth: 20.0, dividendYield: 0.35,
    analysts: { buy: 52, hold: 8, sell: 2 }, targetPrice: 640, drift: 0.2, vol: 0.34,
    news: [
      { headline: "Ingresos publicitarios de Meta crecen con fuerza", source: "Reuters", sentiment: 0.6, daysAgo: 4 },
      { headline: "Reality Labs acumula nuevas pérdidas", source: "FT", sentiment: -0.3, daysAgo: 8 },
    ],
  },
  {
    ticker: "TSLA", name: "Tesla Inc.", type: "Acción", sector: "Automotriz",
    description: "Vehículos eléctricos, almacenamiento de energía y apuestas en conducción autónoma.",
    price: 251.4, pe: 70.3, forwardPe: 95.0, sectorPe: 18, epsGrowth: -8.0, dividendYield: 0,
    analysts: { buy: 19, hold: 21, sell: 12 }, targetPrice: 215, drift: 0.05, vol: 0.6,
    news: [
      { headline: "Entregas de Tesla por debajo de lo esperado", source: "Reuters", sentiment: -0.6, daysAgo: 2 },
      { headline: "Tesla presenta su prototipo de robotaxi", source: "Bloomberg", sentiment: 0.3, daysAgo: 6 },
      { headline: "Guerra de precios en eléctricos presiona márgenes", source: "WSJ", sentiment: -0.5, daysAgo: 11 },
    ],
  },
  {
    ticker: "JPM", name: "JPMorgan Chase", type: "Acción", sector: "Financiero",
    description: "El mayor banco de EE. UU. por activos, con negocios diversificados.",
    price: 221.6, pe: 12.4, forwardPe: 13.1, sectorPe: 14, epsGrowth: 4.0, dividendYield: 2.2,
    analysts: { buy: 17, hold: 9, sell: 1 }, targetPrice: 235, drift: 0.1, vol: 0.21,
    news: [
      { headline: "JPMorgan reporta ganancias sólidas por banca de inversión", source: "CNBC", sentiment: 0.5, daysAgo: 5 },
    ],
  },
  {
    ticker: "KO", name: "Coca-Cola Co.", type: "Acción", sector: "Consumo básico",
    description: "Bebidas con marcas globales y una larga historia de dividendos crecientes.",
    price: 62.9, pe: 25.6, forwardPe: 21.9, sectorPe: 21, epsGrowth: 5.5, dividendYield: 3.1,
    analysts: { buy: 15, hold: 6, sell: 0 }, targetPrice: 72, drift: 0.06, vol: 0.14,
    news: [
      { headline: "Coca-Cola sube precios y mantiene volúmenes", source: "Reuters", sentiment: 0.3, daysAgo: 6 },
    ],
  },
  {
    ticker: "JNJ", name: "Johnson & Johnson", type: "Acción", sector: "Salud",
    description: "Farmacéutica y tecnología médica con balance de máxima calificación crediticia.",
    price: 155.3, pe: 22.8, forwardPe: 14.6, sectorPe: 18, epsGrowth: 3.0, dividendYield: 3.2,
    analysts: { buy: 9, hold: 13, sell: 0 }, targetPrice: 175, drift: 0.05, vol: 0.16,
    news: [
      { headline: "Litigios por talco siguen pesando sobre la acción", source: "Bloomberg", sentiment: -0.4, daysAgo: 3 },
      { headline: "J&J recibe aprobación para nuevo tratamiento oncológico", source: "Reuters", sentiment: 0.5, daysAgo: 13 },
    ],
  },
  {
    ticker: "XOM", name: "Exxon Mobil", type: "Acción", sector: "Energía",
    description: "Petrolera integrada con fuerte generación de caja y dividendos.",
    price: 117.2, pe: 14.3, forwardPe: 13.8, sectorPe: 12, epsGrowth: -2.0, dividendYield: 3.3,
    analysts: { buy: 12, hold: 11, sell: 1 }, targetPrice: 130, drift: 0.04, vol: 0.24,
    news: [
      { headline: "Caída del precio del crudo presiona a las petroleras", source: "FT", sentiment: -0.5, daysAgo: 2 },
    ],
  },
  {
    ticker: "SPY", name: "SPDR S&P 500 ETF", type: "ETF", sector: "Índice EE. UU.",
    description: "Replica el S&P 500: las 500 mayores empresas de EE. UU. Diversificación amplia.",
    price: 590.1, pe: 24.5, forwardPe: 21.8, sectorPe: 21, epsGrowth: 10.0, dividendYield: 1.25,
    analysts: null, targetPrice: null, drift: 0.1, vol: 0.15,
    news: [
      { headline: "Wall Street cierra en máximos tras datos de inflación", source: "Reuters", sentiment: 0.5, daysAgo: 1 },
      { headline: "La Fed señala recortes graduales de tasas", source: "Bloomberg", sentiment: 0.3, daysAgo: 6 },
    ],
  },
  {
    ticker: "QQQ", name: "Invesco QQQ Trust", type: "ETF", sector: "Índice tecnológico",
    description: "Replica el Nasdaq-100, con fuerte peso en grandes tecnológicas.",
    price: 505.3, pe: 32.0, forwardPe: 27.5, sectorPe: 21, epsGrowth: 15.0, dividendYield: 0.6,
    analysts: null, targetPrice: null, drift: 0.13, vol: 0.2,
    news: [
      { headline: "Las tecnológicas lideran las subidas del mes", source: "CNBC", sentiment: 0.5, daysAgo: 2 },
    ],
  },
  {
    ticker: "VTI", name: "Vanguard Total Stock Market", type: "ETF", sector: "Índice EE. UU.",
    description: "Todo el mercado accionario estadounidense en un solo fondo de costo muy bajo.",
    price: 296.4, pe: 23.6, forwardPe: 21.0, sectorPe: 21, epsGrowth: 9.5, dividendYield: 1.3,
    analysts: null, targetPrice: null, drift: 0.1, vol: 0.16,
    news: [
      { headline: "Flujos récord hacia ETFs indexados de bajo costo", source: "FT", sentiment: 0.4, daysAgo: 4 },
    ],
  },
  {
    ticker: "SCHD", name: "Schwab US Dividend Equity", type: "ETF", sector: "Dividendos",
    description: "Empresas de calidad con dividendos sostenibles y crecientes.",
    price: 28.9, pe: 16.8, forwardPe: 15.2, sectorPe: 21, epsGrowth: 6.0, dividendYield: 3.5,
    analysts: null, targetPrice: null, drift: 0.07, vol: 0.13,
    news: [
      { headline: "Los ETFs de dividendos ganan atractivo ante baja de tasas", source: "Barron's", sentiment: 0.4, daysAgo: 5 },
    ],
  },
  {
    ticker: "BND", name: "Vanguard Total Bond Market", type: "ETF", sector: "Renta fija",
    description: "Bonos de grado de inversión de EE. UU. Busca estabilidad e ingresos.",
    price: 73.1, pe: null, forwardPe: null, sectorPe: 21, epsGrowth: null, dividendYield: 3.7,
    analysts: null, targetPrice: null, drift: 0.035, vol: 0.06,
    news: [
      { headline: "Los bonos se recuperan ante expectativas de recortes", source: "Reuters", sentiment: 0.3, daysAgo: 3 },
    ],
  },
  {
    ticker: "GLD", name: "SPDR Gold Shares", type: "ETF", sector: "Materias primas",
    description: "Exposición al precio del oro, activo refugio tradicional.",
    price: 245.7, pe: null, forwardPe: null, sectorPe: 21, epsGrowth: null, dividendYield: 0,
    analysts: null, targetPrice: null, drift: 0.12, vol: 0.15,
    news: [
      { headline: "El oro marca nuevos máximos por compras de bancos centrales", source: "Bloomberg", sentiment: 0.6, daysAgo: 2 },
    ],
  },
];

export function findEntry(ticker: string): UniverseEntry | undefined {
  return UNIVERSE.find((u) => u.ticker === ticker.toUpperCase());
}
