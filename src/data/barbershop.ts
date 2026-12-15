export type ServiceCategory = 'todos' | 'cortes' | 'barba' | 'rituales';

export interface BarberService {
  id: string;
  category: Exclude<ServiceCategory, 'todos'>;
  name: string;
  shortName: string;
  durationMin: number;
  priceMxn: number;
  summary: string;
  includes: string;
  image: string;
  imageAlt: string;
}

export interface ServiceAddon {
  id: string;
  name: string;
  durationMin: number;
  priceMxn: number;
  detail: string;
}

export type HairTextureId = 'lacio' | 'ondulado' | 'rizado';
export type StyleGoalId = 'tijera-clasica' | 'fade-limpio' | 'barba-estructurada';

export interface StyleRecommendation {
  key: `${HairTextureId}:${StyleGoalId}`;
  cutName: string;
  technique: string;
  cadence: string;
  productNote: string;
  serviceId: string;
  barberNote: string;
  image: string;
  imageAlt: string;
}

export interface BarberChair {
  id: 'silla-01' | 'silla-02' | 'silla-03';
  chairLabel: string;
  barberName: string;
  role: string;
  specialty: string;
  experience: string;
  craftNote: string;
  image: string;
  imageAlt: string;
  imageRatio: 'portrait' | 'landscape';
  /** Occupied start times (in minutes from midnight) keyed by JS weekday (0=Dom, 2=Mar..6=Sáb) */
  bookedSlotsByDay: Record<number, number[]>;
}

export const STUDIO_INFO = {
  brand: 'Imperial',
  subtitle: 'Casa de Barbería & Afeitado Clásico',
  address: 'Av. Benito Juárez 38, Planta Baja, Col. Centro, 39000 Chilpancingo, Gro.',
  neighborhoodNote: 'A dos cuadras del Zócalo, frente a la librería antigua; estacionamiento público a 40 metros.',
  whatsappNumber: '527561170294',
  phoneDisplay: '+52 756 117 0294',
  hoursSummary: 'Mar–Sáb 10:00–20:00 · Dom 10:00–16:00 · Lun cerrado',
  mapsUrl: 'https://maps.google.com/?q=Av+Benito+Juarez+38+Centro+Chilpancingo+Guerrero',
} as const;

export const SERVICES: BarberService[] = [
  {
    id: 'corte-clasico',
    category: 'cortes',
    name: 'Corte clásico a tijera',
    shortName: 'Corte clásico',
    durationMin: 35,
    priceMxn: 240,
    summary:
      'Construcción a peine y tijera japonesa respetando remolinos y caída natural; contorno de nuca y patillas delineado a navaja con espuma tibia.',
    includes: 'Diagnóstico de remolinos · Tijera y peine · Delineado de nuca · Peinado final',
    image: './images/service-corte.webp',
    imageAlt: 'Maestro barbero realizando un corte clásico a peine y tijera con iluminación cálida',
  },
  {
    id: 'fade-taper',
    category: 'cortes',
    name: 'Fade / Taper de precisión',
    shortName: 'Fade / Taper',
    durationMin: 40,
    priceMxn: 280,
    summary:
      'Degradado low, mid o high sin marcas de transición, conectado a mano en zona parietal y rematado con shaver de lámina limpia y navaja.',
    includes: 'Degradado calibrado · Conexión superior a tijera · Contorno limpio · Acabado mate',
    image: './images/service-corte.webp',
    imageAlt: 'Corte fade de precisión con degradado limpio en los costados',
  },
  {
    id: 'ritual-barba',
    category: 'barba',
    name: 'Perfilado y ritual de barba con toalla caliente',
    shortName: 'Ritual de barba',
    durationMin: 30,
    priceMxn: 210,
    summary:
      'Doble compresa de vapor con aceite esencial de eucalipto, esculpido de volumen y líneas geométricas a navaja con bálsamo frío post-afeitado.',
    includes: 'Toalla caliente · Esculpido de simetría · Navaja doble filo nueva · Aceite de cedro',
    image: './images/service-barba.webp',
    imageAlt: 'Ritual de perfilado de barba con toalla caliente y navaja clásica',
  },
  {
    id: 'ritual-completo',
    category: 'rituales',
    name: 'Ritual completo corte + barba',
    shortName: 'Corte + Barba',
    durationMin: 70,
    priceMxn: 430,
    summary:
      'Sesión íntegra de sillón: corte clásico o fade calibrado, ritual de barba con doble toalla caliente, perfilado de ceja natural y loción de piedra alumbre.',
    includes: 'Corte a elegir · Ritual completo de barba · Limpieza de ceja · Masaje craneal breve',
    image: './images/service-ritual.webp',
    imageAlt: 'Ritual completo de barbería con brocha de tejón, espuma tibia y herramientas clásicas',
  },
  {
    id: 'afeitado-navaja',
    category: 'rituales',
    name: 'Afeitado tradicional a navaja',
    shortName: 'Afeitado a navaja',
    durationMin: 35,
    priceMxn: 250,
    summary:
      'Afeitado al ras en dos pasadas (a favor y transversal) con jabón de sebo batido en bol de cerámica, toalla de vapor y cierre de poro con toalla helada.',
    includes: 'Jabón batido a brocha · Doble pasada · Piedra alumbre · Compresa fría calmante',
    image: './images/service-ritual.webp',
    imageAlt: 'Afeitado tradicional a navaja libre con toalla caliente y espuma artesanal',
  },
];

export const ADDONS: ServiceAddon[] = [
  {
    id: 'ceja-navaja',
    name: 'Perfilado de ceja a navaja',
    durationMin: 10,
    priceMxn: 70,
    detail: 'Limpieza natural del entrecejo y arco sin adelgazar la forma.',
  },
  {
    id: 'lavado-eucalipto',
    name: 'Lavado tónico de eucalipto',
    durationMin: 10,
    priceMxn: 80,
    detail: 'Champú purificante en tarja con agua tibia y masaje en cuero cabelludo.',
  },
  {
    id: 'mascarilla-carbon',
    name: 'Mascarilla mineral de carbón',
    durationMin: 15,
    priceMxn: 110,
    detail: 'Aplicación en zona T tras el vapor para descongestionar poros.',
  },
];

export const HAIR_TEXTURES: { id: HairTextureId; label: string; hint: string }[] = [
  { id: 'lacio', label: 'Lacio', hint: 'Hebra recta con caída directa' },
  { id: 'ondulado', label: 'Ondulado', hint: 'Movimiento natural en forma de S' },
  { id: 'rizado', label: 'Rizado', hint: 'Volumen denso y rizo definido' },
];

export const STYLE_GOALS: { id: StyleGoalId; label: string; hint: string }[] = [
  { id: 'tijera-clasica', label: 'Tijera clásica', hint: 'Silueta limpia que envejece bien' },
  { id: 'fade-limpio', label: 'Fade limpio', hint: 'Laterales pulidos y contraste preciso' },
  { id: 'barba-estructurada', label: 'Barba estructurada', hint: 'Líneas firmes y proporción facial' },
];

export const STYLE_RECOMMENDATIONS: Record<
  `${HairTextureId}:${StyleGoalId}`,
  StyleRecommendation
> = {
  'lacio:tijera-clasica': {
    key: 'lacio:tijera-clasica',
    cutName: 'Executive Contour a peine y tijera',
    technique:
      'Graduación en laterales con tijera sobre peine para evitar que el cabello lacio se levante en los costados; raya natural sin marcar con máquina.',
    cadence: 'Cada 3 semanas',
    productNote: 'Pomada de arcilla mate en cantidad mínima sobre cabello seco para control flexible sin peso.',
    serviceId: 'corte-clasico',
    barberNote: 'Guía de corte: Cabello lacio · Executive Contour a peine y tijera, sin raya marcada.',
    image: './images/service-corte.webp',
    imageAlt: 'Corte clásico a tijera diseñado para cabello lacio',
  },
  'lacio:fade-limpio': {
    key: 'lacio:fade-limpio',
    cutName: 'Mid Taper con textura en coronilla',
    technique:
      'Transición media a cero en patillas y nuca manteniendo densidad en el hueso parietal; texturizado puntual en puntas para dar dirección.',
    cadence: 'Cada 2 semanas',
    productNote: 'Polvo texturizador en raíz y pasta mate ligera trabajada con los dedos.',
    serviceId: 'fade-taper',
    barberNote: 'Guía de corte: Cabello lacio · Mid Taper limpio con textura puntual en parte superior.',
    image: './images/service-corte.webp',
    imageAlt: 'Mid taper limpio en cabello lacio',
  },
  'lacio:barba-estructurada': {
    key: 'lacio:barba-estructurada',
    cutName: 'Barba angular con patilla integrada',
    technique:
      'Desvanecido suave entre sien y pómulo; línea de mejilla alta y base de mandíbula recta para compensar la suavidad del cabello lacio.',
    cadence: 'Cada 12–15 días',
    productNote: 'Aceite de cedro tras la ducha y cepillo de cerdas de jabalí hacia abajo.',
    serviceId: 'ritual-barba',
    barberNote: 'Guía de corte: Cabello lacio · Barba angular de mejilla alta con patilla degradada.',
    image: './images/service-barba.webp',
    imageAlt: 'Barba estructurada con patilla integrada a navaja',
  },
  'ondulado:tijera-clasica': {
    key: 'ondulado:tijera-clasica',
    cutName: 'Clásico italiano de largo medio',
    technique:
      'Capas largas cortadas en seco y húmedo para descargar peso lateral y dejar que la onda caiga hacia atrás sin esponjarse.',
    cadence: 'Cada 3–4 semanas',
    productNote: 'Crema de peinado ligera sin alcohol aplicada con cabello húmedo al 70 %.',
    serviceId: 'corte-clasico',
    barberNote: 'Guía de corte: Cabello ondulado · Clásico italiano a tijera descargando peso lateral.',
    image: './images/service-corte.webp',
    imageAlt: 'Corte clásico a tijera para cabello ondulado',
  },
  'ondulado:fade-limpio': {
    key: 'ondulado:fade-limpio',
    cutName: 'Low Drop Fade con volumen frontal',
    technique:
      'Caída curva detrás de la oreja respetando la forma occipital; superior de 6 a 8 cm para conservar la onda con bordes limpios.',
    cadence: 'Cada 2–3 semanas',
    productNote: 'Spray de sal marina para activar la onda y cera mate en puntas.',
    serviceId: 'fade-taper',
    barberNote: 'Guía de corte: Cabello ondulado · Low Drop Fade conservando volumen frontal natural.',
    image: './images/service-corte.webp',
    imageAlt: 'Low drop fade con ondas controladas en la zona superior',
  },
  'ondulado:barba-estructurada': {
    key: 'ondulado:barba-estructurada',
    cutName: 'Barba media de caja con vapor doble',
    technique:
      'Alineación a tijera libre de vellos sueltos, contorno inferior a un dedo sobre la nuez y suavizado de bigote sobre el labio.',
    cadence: 'Cada 2 semanas',
    productNote: 'Bálsamo de manteca de karité tibia entre las palmas para domar la onda.',
    serviceId: 'ritual-completo',
    barberNote: 'Guía de corte: Cabello ondulado · Barba media de caja con toalla caliente y corte integrado.',
    image: './images/service-barba.webp',
    imageAlt: 'Perfilado de barba media estructurada con toalla caliente',
  },
  'rizado:tijera-clasica': {
    key: 'rizado:tijera-clasica',
    cutName: 'Taper clásico a tijera con silueta equilibrada',
    technique:
      'Corte rizo por rizo en coronilla evitando navaja de entresacar; laterales afinados con peine fino para mantener estructura sin frizz.',
    cadence: 'Cada 3 semanas',
    productNote: 'Crema hidratante para rizo sin enjuague y secado al aire sin toalla áspera.',
    serviceId: 'corte-clasico',
    barberNote: 'Guía de corte: Cabello rizado · Taper clásico a tijera sin entresacar, respetando el rizo.',
    image: './images/service-corte.webp',
    imageAlt: 'Corte clásico a tijera adaptado a textura rizada',
  },
  'rizado:fade-limpio': {
    key: 'rizado:fade-limpio',
    cutName: 'Low Taper Fade con contorno definido',
    technique:
      'Sienes y nuca en degradado comprimido de alta precisión dejando la masa del rizo íntegra arriba para contraste arquitectónico.',
    cadence: 'Cada 2 semanas',
    productNote: 'Activador de rizo ligero y aceite de jojoba en puntas.',
    serviceId: 'fade-taper',
    barberNote: 'Guía de corte: Cabello rizado · Low Taper Fade en sienes y nuca con rizo natural arriba.',
    image: './images/service-corte.webp',
    imageAlt: 'Low taper fade limpio sobre cabello rizado',
  },
  'rizado:barba-estructurada': {
    key: 'rizado:barba-estructurada',
    cutName: 'Barba densa esculpida + ritual de vapor',
    technique:
      'Doble compresa húmeda para abrir cutícula antes de rebajar volumen con peine guía y definir pómulo y cuello con navaja en ángulo bajo.',
    cadence: 'Cada 2 semanas',
    productNote: 'Aceite nutritivo de argán diario y peine de madera de dientes anchos.',
    serviceId: 'ritual-completo',
    barberNote: 'Guía de corte: Cabello rizado · Barba densa esculpida con doble vapor y perfilado de cuello.',
    image: './images/service-ritual.webp',
    imageAlt: 'Ritual de barbería con vapor para barba densa y rizada',
  },
};

export const CHAIRS: BarberChair[] = [
  {
    id: 'silla-01',
    chairLabel: 'Silla 01',
    barberName: 'Mateo Ríos',
    role: 'Maestro barbero fundador',
    specialty: 'Tijera clásica y arquitectura de silueta',
    experience: '11 años de oficio',
    craftNote:
      'Trabaja el 80 % de sus cortes a peine y tijera japonesa de 6.5 pulgadas, cuidando cómo crece el cabello tres semanas después de salir del sillón.',
    image: './images/barber-chair.webp',
    imageAlt: 'Silla 01 de Imperial con sillón de barbero clásico de piel oscura y madera de nogal',
    imageRatio: 'portrait',
    bookedSlotsByDay: {
      0: [630, 720, 810], // Dom
      2: [600, 690, 840, 1020], // Mar
      3: [660, 780, 960, 1080], // Mié
      4: [600, 750, 900, 1050], // Jue
      5: [630, 720, 870, 990, 1110], // Vie
      6: [600, 690, 780, 930, 1050], // Sáb
    },
  },
  {
    id: 'silla-02',
    chairLabel: 'Silla 02',
    barberName: 'Rodrigo Vega',
    role: 'Especialista en degradados',
    specialty: 'Fade limpio y transiciones a cero',
    experience: '7 años de oficio',
    craftNote:
      'Obsesivo con las transiciones sin líneas visibles: calibra cuchillas cóncavas y shaver a diario para fades bajos, medios y taper de precisión.',
    image: './images/barber-detail.webp',
    imageAlt: 'Detalle de herramientas de precisión de Rodrigo Vega en la Silla 02',
    imageRatio: 'portrait',
    bookedSlotsByDay: {
      0: [600, 690, 840],
      2: [660, 780, 930, 1080],
      3: [600, 720, 870, 1020],
      4: [630, 810, 960, 1110],
      5: [600, 750, 840, 1020],
      6: [630, 720, 870, 960, 1080],
    },
  },
  {
    id: 'silla-03',
    chairLabel: 'Silla 03',
    barberName: 'Julián Ortiz',
    role: 'Maestro en navaja y ritual de barba',
    specialty: 'Afeitado tradicional y toalla caliente',
    experience: '9 años de oficio',
    craftNote:
      'Conduce el ritual completo de vapor, espuma batida en bol y afeitado en dos pasadas con hoja sellada nueva frente a cada cliente.',
    image: './images/lounge-interior.webp',
    imageAlt: 'Interior cálido de la casa de barbería Imperial con tres sillones y mobiliario de nogal',
    imageRatio: 'landscape',
    bookedSlotsByDay: {
      0: [660, 780],
      2: [630, 750, 900, 1050],
      3: [690, 810, 930, 1110],
      4: [600, 720, 870, 1020],
      5: [660, 780, 930, 1050],
      6: [600, 750, 840, 990, 1110],
    },
  },
];

export interface MembershipCalculation {
  visitsPerMonth: 1 | 2 | 3;
  baseCut: 'clasico' | 'fade';
  includeBeard: boolean;
  perVisitPrice: number;
  payAsYouGoMonthly: number;
  passName: string;
  passMonthly: number;
  monthlySavings: number;
  annualSavings: number;
  worthIt: boolean;
  verdict: string;
  perks: string[];
}

export function calculateMembership(
  visitsPerMonth: 1 | 2 | 3,
  baseCut: 'clasico' | 'fade',
  includeBeard: boolean
): MembershipCalculation {
  const cutUnit = baseCut === 'clasico' ? 240 : 280;
  // Ritual combo discount when taking cut + beard together vs standalone
  const perVisitPrice = includeBeard ? (baseCut === 'clasico' ? 400 : 430) : cutUnit;
  const payAsYouGoMonthly = perVisitPrice * visitsPerMonth;

  if (!includeBeard) {
    if (visitsPerMonth === 1) {
      const passMonthly = 440;
      return {
        visitsPerMonth,
        baseCut,
        includeBeard,
        perVisitPrice,
        payAsYouGoMonthly,
        passName: 'Pase Silla · Corte (hasta 2 visitas)',
        passMonthly,
        monthlySavings: 0,
        annualSavings: 0,
        worthIt: false,
        verdict:
          'Con 1 visita al mes conviene pagar por servicio. El Pase Mensual empieza a generar ahorro real a partir de 2 cortes al mes.',
        perks: [
          'Limpieza de nuca y patillas entre citas sin costo',
          'Prioridad de agenda en viernes y sábado',
        ],
      };
    }

    if (visitsPerMonth === 2) {
      const passMonthly = baseCut === 'clasico' ? 420 : 480;
      const monthlySavings = payAsYouGoMonthly - passMonthly;
      return {
        visitsPerMonth,
        baseCut,
        includeBeard,
        perVisitPrice,
        payAsYouGoMonthly,
        passName: 'Pase Silla · Quincenal',
        passMonthly,
        monthlySavings,
        annualSavings: monthlySavings * 12,
        worthIt: true,
        verdict: `Ahorras $${monthlySavings} MXN cada mes ($${(monthlySavings * 12).toLocaleString('es-MX')} al año) con retoque de contornos incluido.`,
        perks: [
          '2 cortes mensuales con tu barbero titular',
          'Retoque de nuca y patillas sin cargo entre visitas',
          'Prioridad de reserva en horarios pico de fin de semana',
        ],
      };
    }

    const passMonthly = baseCut === 'clasico' ? 580 : 660;
    const monthlySavings = payAsYouGoMonthly - passMonthly;
    return {
      visitsPerMonth,
      baseCut,
      includeBeard,
      perVisitPrice,
      payAsYouGoMonthly,
      passName: 'Pase Silla · Frecuente (hasta 3 visitas)',
      passMonthly,
      monthlySavings,
      annualSavings: monthlySavings * 12,
      worthIt: true,
      verdict: `Ideal para mantener degradados o silueta siempre a punto: ahorras $${monthlySavings} MXN al mes ($${(monthlySavings * 12).toLocaleString('es-MX')} anuales).`,
      perks: [
        'Hasta 3 cortes al mes sin cargos adicionales',
        'Lavado tónico de eucalipto incluido en cada visita',
        'Prioridad de sillón y cambio de horario sin penalización',
      ],
    };
  }

  // With beard ritual included
  if (visitsPerMonth === 1) {
    const passMonthly = 720;
    return {
      visitsPerMonth,
      baseCut,
      includeBeard,
      perVisitPrice,
      payAsYouGoMonthly,
      passName: 'Pase Casa Completo (2 rituales)',
      passMonthly,
      monthlySavings: 0,
      annualSavings: 0,
      worthIt: false,
      verdict:
        'Para una sola sesión mensual te conviene reservar el Ritual Completo individual ($430). Desde 2 visitas al mes el Pase Casa te descuenta hasta 22 %.',
      perks: [
        'Toalla caliente y perfilado exprés entre citas',
        '10 % en pomadas y aceites de barra',
      ],
    };
  }

  if (visitsPerMonth === 2) {
    const passMonthly = baseCut === 'clasico' ? 680 : 730;
    const monthlySavings = payAsYouGoMonthly - passMonthly;
    return {
      visitsPerMonth,
      baseCut,
      includeBeard,
      perVisitPrice,
      payAsYouGoMonthly,
      passName: 'Pase Casa · Corte + Barba (2 visitas)',
      passMonthly,
      monthlySavings,
      annualSavings: monthlySavings * 12,
      worthIt: true,
      verdict: `Ahorras $${monthlySavings} MXN mensuales ($${(monthlySavings * 12).toLocaleString('es-MX')} al año) manteniendo corte y barba siempre delineados.`,
      perks: [
        '2 sesiones completas de corte + ritual de barba con toalla caliente',
        '1 perfilado exprés de cuello y mejillas sin costo al mes',
        'Prioridad de sillón con Mateo, Rodrigo o Julián',
      ],
    };
  }

  const passMonthly = baseCut === 'clasico' ? 940 : 1010;
  const monthlySavings = payAsYouGoMonthly - passMonthly;
  return {
    visitsPerMonth,
    baseCut,
    includeBeard,
    perVisitPrice,
    payAsYouGoMonthly,
    passName: 'Pase Casa · Residente (3 visitas)',
    passMonthly,
    monthlySavings,
    annualSavings: monthlySavings * 12,
    worthIt: true,
    verdict: `Máximo rendimiento para rutina semanal/decenal: ahorras $${monthlySavings} MXN al mes ($${(monthlySavings * 12).toLocaleString('es-MX')} al año).`,
    perks: [
      'Hasta 3 rituales completos de corte y barba al mes',
      'Perfilado de ceja y lavado de eucalipto incluidos',
      'Reserva preferente con 15 días de anticipación',
    ],
  };
}

export const FAQ_ITEMS: { id: string; question: string; answer: string }[] = [
  {
    id: 'navajas',
    question: '¿Utilizan navajas desechables nuevas con cada cliente?',
    answer:
      'Sí, sin excepción. Abrimos una hoja doble filo sellada frente a ti antes de cada delineado o afeitado y la desechamos en contenedor rígido al terminar. Tijeras, peines y porta-navajas pasan por desinfección química y cabina UV entre cada sillón.',
  },
  {
    id: 'puntualidad',
    question: '¿Cuánto tiempo de tolerancia tienen al llegar a la cita?',
    answer:
      'Guardamos tu sillón hasta 10 minutos después de la hora reservada. Si surge un retraso mayor, avísanos por WhatsApp para reubicarte en el siguiente hueco disponible sin apresurar el trabajo de quien viene detrás.',
  },
  {
    id: 'ninos-acompanantes',
    question: '¿Atienden niños o puedo venir acompañado?',
    answer:
      'Atendemos niños a partir de 6 años en corte clásico a tijera. Contamos con banca de espera, café de grano recién molido y agua mineral para acompañantes.',
  },
  {
    id: 'pagos',
    question: '¿Qué formas de pago aceptan y emiten factura?',
    answer:
      'Aceptamos efectivo, tarjetas de débito y crédito (Visa, Mastercard y Amex) sin comisión adicional, así como transferencia SPEI. Si requieres factura, compártenos tu constancia en caja al cerrar el servicio.',
  },
];

export function formatMxn(amount: number): string {
  return `$${amount.toLocaleString('es-MX')} MXN`;
}

export function getServiceById(id: string): BarberService {
  return SERVICES.find((s) => s.id === id) ?? SERVICES[0];
}

export function getAddonById(id: string): ServiceAddon | undefined {
  return ADDONS.find((a) => a.id === id);
}

export function getChairById(id: string): BarberChair | undefined {
  return CHAIRS.find((c) => c.id === id);
}
