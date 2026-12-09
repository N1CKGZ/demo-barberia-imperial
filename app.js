(function (root) {
  'use strict';

  // Respaldo validado 100 % idéntico a cliente.json
  const CLIENTE_FALLBACK = {
    slug: 'demo-barberia-imperial',
    modo_demo: true,
    banner_demo: 'Sitio de muestra · ¿Quieres una página así para tu negocio por $399?',
    url_publica: 'https://n1ckgz.github.io/demo-barberia-imperial/',
    nombre: 'Barbería Imperial',
    giro: 'Barbería y cuidado masculino',
    eslogan: 'Cortes clásicos, degradados limpios y barba al detalle.',
    whatsapp_10_digitos: '7561170294',
    direccion: 'Calle de Muestra #45, Col. Centro, Chilpancingo, Gro.',
    google_maps_url: 'https://maps.google.com/?q=Chilpancingo+Centro+Guerrero',
    zona_horaria: 'America/Mexico_City',
    horarios: [
      {
        dias: [1, 2, 3, 4, 5, 6],
        apertura: '10:00',
        cierre: '20:00',
        texto: 'Lun a Sáb: 10:00 AM - 8:00 PM'
      },
      {
        dias: [0],
        apertura: null,
        cierre: null,
        texto: 'Domingo: Cerrado'
      }
    ],
    estilo: {
      tema: 'elegante-oscuro',
      primario: '#D4AF37',
      fondo: '#09090B',
      texto: '#FAFAFA'
    },
    funciones: {
      carrito_whatsapp: true,
      texto_boton_pedido: 'Agendar selección por WhatsApp'
    },
    catalogo: [
      {
        categoria: 'Cortes',
        nombre: 'Corte Clásico o Escolar',
        descripcion: 'Tijera o máquina con terminado a navaja. Duración aprox. 30 min.',
        precio: 100,
        imagen: null
      },
      {
        categoria: 'Cortes',
        nombre: 'Fade / Degradado',
        descripcion: 'Low, mid o high fade con perfilado preciso. Duración aprox. 40 min.',
        precio: 130,
        imagen: null
      },
      {
        categoria: 'Barba',
        nombre: 'Diseño y Perfilado de Barba',
        descripcion: 'Toalla caliente, aceite hidratante y delineado a navaja.',
        precio: 90,
        imagen: null
      },
      {
        categoria: 'Paquetes',
        nombre: 'Paquete Imperial (Corte + Barba)',
        descripcion: 'Corte a elegir, ritual de barba con toalla caliente y ceja.',
        precio: 190,
        imagen: null
      },
      {
        categoria: 'Extras',
        nombre: 'Perfilado de Ceja',
        descripcion: 'Limpieza natural con navaja.',
        precio: 40,
        imagen: null
      },
      {
        categoria: 'Productos',
        nombre: 'Cera Mate Profesional 100g',
        descripcion: 'Fijación alta sin brillo, aroma amaderado.',
        precio: 140,
        imagen: null
      }
    ]
  };

  const DAY_ABBR = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
  const VALID_APPOINTMENT_DAYS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];

  function parseMinutes(hhmm) {
    if (!hhmm || typeof hhmm !== 'string' || !hhmm.includes(':')) return null;
    const [hours, minutes] = hhmm.split(':').map(Number);
    if (Number.isNaN(hours) || Number.isNaN(minutes)) return null;
    return hours * 60 + minutes;
  }

  function getMexicoCityTimeParts(date = new Date(), timeZone = 'America/Mexico_City') {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone,
      weekday: 'short',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23'
    }).formatToParts(date);

    const map = {};
    for (const part of parts) {
      map[part.type] = part.value;
    }
    const dayMap = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
    const day = dayMap[map.weekday];
    const hour = Number(map.hour) % 24;
    const minute = Number(map.minute);

    return {
      day,
      hour,
      minute,
      minutesOfDay: hour * 60 + minute,
      formattedTime: `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`
    };
  }

  function findScheduleForDay(horarios, day) {
    return (horarios || []).find((h) => Array.isArray(h.dias) && h.dias.includes(day)) || null;
  }

  function evaluateEditorialStatus(horarios, date = new Date(), timeZone = 'America/Mexico_City') {
    const current = getMexicoCityTimeParts(date, timeZone);
    const todaySchedule = findScheduleForDay(horarios, current.day);

    if (todaySchedule && todaySchedule.apertura != null && todaySchedule.cierre != null) {
      const openMin = parseMinutes(todaySchedule.apertura);
      const closeMin = parseMinutes(todaySchedule.cierre);

      if (openMin !== null && closeMin !== null) {
        const isOpen =
          todaySchedule.cierre === '23:59'
            ? current.minutesOfDay >= openMin && current.minutesOfDay <= closeMin
            : current.minutesOfDay >= openMin && current.minutesOfDay < closeMin;

        if (isOpen) {
          return {
            isOpen: true,
            statusText: `Sillón disponible · Cierra ${todaySchedule.cierre}`,
            formattedTime: current.formattedTime,
            day: current.day
          };
        }

        if (current.minutesOfDay < openMin) {
          return {
            isOpen: false,
            statusText: `Barbería en reposo · Abre ${todaySchedule.apertura}`,
            formattedTime: current.formattedTime,
            day: current.day
          };
        }
      }
    }

    for (let offset = 1; offset <= 7; offset += 1) {
      const nextDay = (current.day + offset) % 7;
      const nextSchedule = findScheduleForDay(horarios, nextDay);
      if (nextSchedule && nextSchedule.apertura != null) {
        return {
          isOpen: false,
          statusText: `Barbería en reposo · Abre ${DAY_ABBR[nextDay]} ${nextSchedule.apertura}`,
          formattedTime: current.formattedTime,
          day: current.day
        };
      }
    }

    return {
      isOpen: false,
      statusText: 'Barbería en reposo',
      formattedTime: current.formattedTime,
      day: current.day
    };
  }

  function extractFadeVariantsFromDescription(descripcion) {
    const match = String(descripcion || '').match(/^(Low,\s*mid\s*o\s*high)\s+fade/i);
    if (!match) return [];
    return match[1]
      .split(/,|\s+o\s+/i)
      .map((s) => {
        const clean = s.trim().toLowerCase();
        return clean ? clean.charAt(0).toUpperCase() + clean.slice(1) : '';
      })
      .filter(Boolean);
  }

  function extractDurationMinutes(descripcion) {
    const match = String(descripcion || '').match(/Duraci[oó]n aprox\.\s*(\d+)\s*min/i);
    return match ? Number(match[1]) : 0;
  }

  function calculateAgendaDurations(cartEntries) {
    let totalMinutes = 0;
    let itemsWithDuration = 0;
    let itemsWithoutDuration = 0;

    for (const entry of cartEntries || []) {
      const qty = Number(entry.qty || 0);
      const mins = Number(entry.durationMinutes || 0);
      if (qty <= 0) continue;
      if (mins > 0) {
        totalMinutes += mins * qty;
        itemsWithDuration += qty;
      } else {
        itemsWithoutDuration += qty;
      }
    }

    return { totalMinutes, itemsWithDuration, itemsWithoutDuration };
  }

  function isValidAppointmentSlot(dayName, timeHHMM) {
    if (!VALID_APPOINTMENT_DAYS.includes(dayName)) return false;
    const mins = parseMinutes(timeHHMM);
    const openMin = parseMinutes('10:00');
    const closeMin = parseMinutes('20:00');
    return mins !== null && mins >= openMin && mins <= closeMin;
  }

  function formatMXN(amount) {
    return `$${Number(amount).toLocaleString('es-MX')} MXN`;
  }

  function buildWhatsAppBaseUrl(whatsapp10Digits) {
    const cleanDigits = String(whatsapp10Digits || '').replace(/\D/g, '').slice(-10);
    return `https://wa.me/52${cleanDigits}`;
  }

  function formatEntryName(entry) {
    return entry.variant ? `${entry.nombre} (${entry.variant})` : entry.nombre;
  }

  function buildOrderWhatsAppUrl(cliente, cartEntries, notes = '', agenda = {}) {
    const base = buildWhatsAppBaseUrl(cliente.whatsapp_10_digitos);
    if (!cartEntries || cartEntries.length === 0) {
      return base;
    }

    const lines = [`Hola, me gustaría agendar en *${cliente.nombre}* con esta selección:`];
    let total = 0;

    for (const entry of cartEntries) {
      const subtotal = entry.precio * entry.qty;
      total += subtotal;
      const minsNote = entry.durationMinutes > 0 ? ` · ${entry.durationMinutes * entry.qty} min` : '';
      lines.push(
        `• ${entry.qty}x ${formatEntryName(entry)} (${formatMXN(entry.precio)} c/u${minsNote}) = ${formatMXN(subtotal)}`
      );
    }

    const day =
      agenda.day && VALID_APPOINTMENT_DAYS.includes(agenda.day)
        ? agenda.day
        : 'Sábado';
    const time =
      agenda.time && isValidAppointmentSlot(day, agenda.time)
        ? agenda.time
        : '12:00';

    const durInfo = calculateAgendaDurations(cartEntries);

    lines.push('');
    lines.push(`Día y hora preferida: ${day} a las ${time} hrs`);
    if (durInfo.totalMinutes > 0) {
      lines.push(`Duración estimada (servicios con tiempo indicado): ${durInfo.totalMinutes} min`);
    }

    const trimmedNotes = String(notes || '').trim();
    if (trimmedNotes) {
      lines.push(`Notas: ${trimmedNotes}`);
    }

    lines.push('');
    lines.push(`*Total estimado: ${formatMXN(total)}*`);

    return `${base}?text=${encodeURIComponent(lines.join('\n'))}`;
  }

  function escapeHtml(text) {
    return String(text)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getCategoryLineIconSvg(category) {
    switch (category) {
      case 'Cortes':
        return `<svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><circle cx="6.5" cy="6.5" r="2.5"/><circle cx="6.5" cy="17.5" r="2.5"/><path stroke-linecap="round" stroke-linejoin="round" d="M8.5 8.5L19 19M8.5 15.5L19 5"/></svg>`;
      case 'Barba':
        return `<svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M4 17l13-13 3 3L7 20H4v-3z"/><path stroke-linecap="round" stroke-linejoin="round" d="M14 7l3 3"/></svg>`;
      case 'Paquetes':
        return `<svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M4 18h16M5 14l3-7 4 4 4-4 3 7H5z"/></svg>`;
      case 'Extras':
        return `<svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16M4 12h16"/></svg>`;
      case 'Productos':
        return `<svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><rect x="6" y="7" width="12" height="12" rx="1"/><path stroke-linecap="round" stroke-linejoin="round" d="M8 7V5h8v2"/></svg>`;
      default:
        return `<svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M4 17l13-13 3 3L7 20H4v-3z"/></svg>`;
    }
  }

  // Medallón SVG line-art propio por cada uno de los 6 ítems
  function getServiceMedallionSvg(itemName) {
    switch (itemName) {
      case 'Corte Clásico o Escolar':
        // Tijeras clásicas
        return `<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><circle cx="6.5" cy="6.5" r="2.5"/><circle cx="6.5" cy="17.5" r="2.5"/><path stroke-linecap="round" stroke-linejoin="round" d="M8.5 8.5L20 19M8.5 15.5L20 5"/></svg>`;
      case 'Fade / Degradado':
        // Máquina / degradado
        return `<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><rect x="7" y="7" width="10" height="13" rx="1.5"/><path stroke-linecap="round" stroke-linejoin="round" d="M8 7V4h8v3M10 4v2M14 4v2M10 12h4M10 15h4"/></svg>`;
      case 'Diseño y Perfilado de Barba':
        // Navaja clásica
        return `<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M4 17l13-13 3 3L7 20H4v-3z"/><path stroke-linecap="round" stroke-linejoin="round" d="M14 7l3 3M7 20l11-1"/></svg>`;
      case 'Paquete Imperial (Corte + Barba)':
        // Corona imperial
        return `<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M4 18h16M5 14l2.5-7L12 11l4.5-4L19 14H5z"/><circle cx="7.5" cy="5.5" r="0.8"/><circle cx="12" cy="4.5" r="0.8"/><circle cx="16.5" cy="5.5" r="0.8"/></svg>`;
      case 'Perfilado de Ceja':
        // Perfilador de ceja
        return `<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M4 12.5c3-2.5 7-3 11.5-1.5 1.8.6 3.3 1.4 4.5 2.5"/><path stroke-linecap="round" stroke-linejoin="round" d="M6 17l12-8"/></svg>`;
      case 'Cera Mate Profesional 100g':
        // Frasco de cera mate
        return `<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><rect x="5" y="9" width="14" height="10" rx="1"/><path stroke-linecap="round" stroke-linejoin="round" d="M6 9V6h12v3M9 14h6"/></svg>`;
      default:
        return `<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M4 17l13-13 3 3L7 20H4v-3z"/></svg>`;
    }
  }

  function getStatusEmblemSvg(isOpen) {
    if (isOpen) {
      return `
        <svg class="w-5 h-5 text-[#D4AF37]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
          <path stroke-linecap="round" stroke-linejoin="round" d="M4 17l13-13 3 3L7 20H4v-3z"/>
          <path stroke-linecap="round" stroke-linejoin="round" d="M14 7l3 3"/>
        </svg>`;
    }
    return `
      <svg class="w-5 h-5 text-[#FAFAFA]/55" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
        <path stroke-linecap="round" stroke-linejoin="round" d="M4 17l13-13 3 3L7 20H4v-3z"/>
      </svg>`;
  }

  function initApp(cliente) {
    const storageKey = `websfactory_cart_${cliente.slug}`;
    let activeCategory = 'Todos';
    const selectedVariantByIndex = new Map();
    const cartMap = new Map();
    let selectedDay = 'Sábado';
    let selectedTime = '12:00';

    cliente.catalogo.forEach((item, index) => {
      const variants = extractFadeVariantsFromDescription(item.descripcion);
      if (variants.length > 0) {
        selectedVariantByIndex.set(index, variants[0]);
      }
    });

    try {
      const saved = root.localStorage ? root.localStorage.getItem(storageKey) : null;
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          for (const item of parsed) {
            const idx = cliente.catalogo.findIndex((p) => p.nombre === item.nombre);
            if (idx !== -1 && Number(item.qty) > 0) {
              const variant = item.variant || '';
              cartMap.set(`${idx}::${variant}`, {
                index: idx,
                variant,
                qty: Math.floor(Number(item.qty))
              });
            }
          }
        }
      }
    } catch (_) {
      // Ignorar almacenamiento bloqueado
    }

    function saveCart() {
      try {
        if (!root.localStorage) return;
        const payload = [];
        for (const item of cartMap.values()) {
          const prod = cliente.catalogo[item.index];
          if (prod && item.qty > 0) {
            payload.push({
              nombre: prod.nombre,
              variant: item.variant || '',
              qty: item.qty
            });
          }
        }
        root.localStorage.setItem(storageKey, JSON.stringify(payload));
      } catch (_) {
        // Ignorar errores de almacenamiento
      }
    }

    // Importante: nunca renderizar el texto de giro en el DOM visible
    function renderStaticInfo() {
      const banner = document.getElementById('demo-banner');
      const bannerText = document.getElementById('demo-banner-text');
      const bannerCta = document.getElementById('demo-banner-cta');

      if (banner) banner.classList.toggle('hidden', !cliente.modo_demo);
      if (bannerText && cliente.banner_demo) bannerText.textContent = cliente.banner_demo;
      if (bannerCta) {
        const demoMsg = `Hola, vi el sitio de muestra de ${cliente.nombre} y quiero una página así para mi negocio por $399.`;
        bannerCta.href = `${buildWhatsAppBaseUrl(cliente.whatsapp_10_digitos)}?text=${encodeURIComponent(demoMsg)}`;
      }

      const textBindings = {
        'nav-nombre': cliente.nombre,
        'hero-nombre': cliente.nombre,
        'hero-eslogan': cliente.eslogan,
        'hero-direccion': cliente.direccion,
        'location-address': cliente.direccion,
        'qr-url-label': cliente.url_publica,
        'footer-nombre': cliente.nombre,
        'footer-direccion': cliente.direccion
      };

      for (const [id, value] of Object.entries(textBindings)) {
        const el = document.getElementById(id);
        if (el && value) el.textContent = value;
      }

      if (cliente.google_maps_url) {
        for (const mapId of ['hero-maps-link', 'location-maps-link']) {
          const mapEl = document.getElementById(mapId);
          if (mapEl) mapEl.href = cliente.google_maps_url;
        }
      }

      const hoursList = document.getElementById('hours-list');
      if (hoursList && Array.isArray(cliente.horarios)) {
        hoursList.innerHTML = cliente.horarios
          .map(
            (h, i) => `
            <li class="${i > 0 ? 'text-[#FAFAFA]/55' : ''}">
              ${escapeHtml(h.texto)}
            </li>`
          )
          .join('');
      }
    }

    function updateStatus() {
      const status = evaluateEditorialStatus(
        cliente.horarios,
        new Date(),
        cliente.zona_horaria || 'America/Mexico_City'
      );

      const iconWrap = document.getElementById('status-icon-wrap');
      const textEl = document.getElementById('status-editorial-text');
      if (iconWrap) iconWrap.innerHTML = getStatusEmblemSvg(status.isOpen);
      if (textEl) {
        textEl.textContent = status.statusText;
        textEl.className = status.isOpen
          ? 'tabular-nums font-medium text-[#FAFAFA]'
          : 'tabular-nums font-medium text-[#FAFAFA]/65';
      }

      const clockEl = document.getElementById('mexico-clock');
      if (clockEl) {
        clockEl.textContent = `Hora en ${cliente.zona_horaria || 'America/Mexico_City'}: ${status.formattedTime} hrs`;
      }
    }

    function setupScrollReveal() {
      const blocks = document.querySelectorAll('.reveal-block');
      if (!blocks.length) return;
      const prefersReduced =
        typeof root.matchMedia === 'function' &&
        root.matchMedia('(prefers-reduced-motion: reduce)').matches;

      if (prefersReduced || typeof IntersectionObserver !== 'function') {
        blocks.forEach((b) => b.classList.add('is-visible'));
        return;
      }

      const observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              observer.unobserve(entry.target);
            }
          }
        },
        { threshold: 0.08 }
      );
      blocks.forEach((b) => observer.observe(b));
    }

    function renderCategoryTabs() {
      const container = document.getElementById('category-tabs');
      if (!container) return;

      const categories = ['Todos'];
      for (const item of cliente.catalogo) {
        if (!categories.includes(item.categoria)) {
          categories.push(item.categoria);
        }
      }

      container.innerHTML = categories
        .map((cat) => {
          const active = cat === activeCategory;
          const classes = active
            ? 'inline-flex items-center gap-2 px-4 py-2 text-xs font-bold border border-[#D4AF37] bg-[#D4AF37] text-[#09090B] whitespace-nowrap cursor-pointer transition active:scale-95'
            : 'inline-flex items-center gap-2 px-4 py-2 text-xs font-medium border border-[#FAFAFA]/15 bg-[#121216] text-[#FAFAFA]/75 hover:border-[#D4AF37]/60 hover:text-[#FAFAFA] whitespace-nowrap cursor-pointer transition active:scale-95';
          const icon = cat === 'Todos' ? '' : getCategoryLineIconSvg(cat);
          return `<button type="button" data-category="${escapeHtml(cat)}" class="${classes}" role="tab" aria-selected="${active}">${icon}<span>${escapeHtml(cat)}</span></button>`;
        })
        .join('');

      container.querySelectorAll('[data-category]').forEach((btn) => {
        btn.addEventListener('click', () => {
          activeCategory = btn.getAttribute('data-category') || 'Todos';
          renderCategoryTabs();
          renderMenu();
        });
      });
    }

    function getItemQty(index, variant = '') {
      const entry = cartMap.get(`${index}::${variant}`);
      return entry ? entry.qty : 0;
    }

    function renderMenu() {
      const container = document.getElementById('menu-sections');
      const countEl = document.getElementById('catalog-count');
      if (!container) return;

      const indexed = cliente.catalogo
        .map((item, index) => ({ item, index }))
        .filter(({ item }) => activeCategory === 'Todos' || item.categoria === activeCategory);

      if (countEl) {
        countEl.textContent = `${indexed.length} ${indexed.length === 1 ? 'opción' : 'servicios y productos'}`;
      }

      const groups = new Map();
      for (const entry of indexed) {
        if (!groups.has(entry.item.categoria)) {
          groups.set(entry.item.categoria, []);
        }
        groups.get(entry.item.categoria).push(entry);
      }

      container.innerHTML = Array.from(groups.entries())
        .map(([categoryName, entries]) => {
          const cardsHtml = entries
            .map(({ item, index }) => {
              const variants = extractFadeVariantsFromDescription(item.descripcion);
              const activeVariant = variants.length > 0 ? selectedVariantByIndex.get(index) || variants[0] : '';
              const qty = getItemQty(index, activeVariant);
              const mins = extractDurationMinutes(item.descripcion);

              const cardHighlight =
                qty > 0
                  ? 'border-[#D4AF37]/70 bg-[#17171D] shadow-lg'
                  : 'border-[#FAFAFA]/14 bg-[#121216] hover:border-[#D4AF37]/50';

              const variantSelectorHtml =
                variants.length > 0
                  ? `
                  <div class="flex flex-wrap items-center gap-2 text-xs pt-2" role="group" aria-label="Selector de nivel para ${escapeHtml(item.nombre)}">
                    <span class="text-[#FAFAFA]/55 mr-1">Estilo:</span>
                    ${variants
                      .map((v) => {
                        const isSelected = v === activeVariant;
                        const btnClass = isSelected
                          ? 'px-2.5 py-1 border border-[#D4AF37] bg-[#D4AF37] text-[#09090B] font-bold cursor-pointer transition active:scale-95'
                          : 'px-2.5 py-1 border border-[#FAFAFA]/20 bg-[#09090B] text-[#FAFAFA]/75 hover:border-[#D4AF37]/60 cursor-pointer transition active:scale-95';
                        return `<button type="button" data-variant-index="${index}" data-variant-value="${escapeHtml(v)}" class="${btnClass}" aria-pressed="${isSelected}">${escapeHtml(v)}</button>`;
                      })
                      .join('')}
                  </div>`
                  : '';

              const actionHtml =
                qty > 0
                  ? `
                  <div class="inline-flex items-center gap-1.5 border border-[#D4AF37]/50 bg-[#09090B] p-1 tabular-nums">
                    <button type="button" data-dec-index="${index}" data-item-variant="${escapeHtml(activeVariant)}" aria-label="Disminuir cantidad de ${escapeHtml(item.nombre)}" class="w-8 h-8 border border-[#FAFAFA]/20 hover:border-[#D4AF37] text-[#FAFAFA] text-sm font-semibold cursor-pointer transition active:scale-95">−</button>
                    <span class="w-6 text-center text-sm font-bold text-[#FAFAFA]">${qty}</span>
                    <button type="button" data-inc-index="${index}" data-item-variant="${escapeHtml(activeVariant)}" aria-label="Aumentar cantidad de ${escapeHtml(item.nombre)}" class="w-8 h-8 bg-[#D4AF37] hover:bg-[#c39e2b] text-[#09090B] text-sm font-bold cursor-pointer transition active:scale-95">+</button>
                  </div>`
                  : `
                  <button type="button" data-add-index="${index}" data-item-variant="${escapeHtml(activeVariant)}" class="inline-flex items-center gap-1.5 bg-[#D4AF37]/14 hover:bg-[#D4AF37] border border-[#D4AF37]/50 text-[#D4AF37] hover:text-[#09090B] px-4 py-2 text-xs font-bold tracking-wide transition active:scale-95 cursor-pointer">
                    <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M12 5v14M5 12h14"/></svg>
                    <span>Agregar</span>
                  </button>`;

              return `
                <article class="group relative border p-5 sm:p-6 transition-all duration-200 hover:-translate-y-1 hover:shadow-lg flex flex-col justify-between gap-5 ${cardHighlight}">
                  <div class="flex items-start gap-4">
                    <div class="w-12 h-12 border border-[#D4AF37]/30 bg-[#D4AF37]/10 text-[#D4AF37] flex items-center justify-center shrink-0 transition-all duration-200 group-hover:scale-105 group-hover:bg-[#D4AF37]/18 group-hover:border-[#D4AF37]/60">
                      ${getServiceMedallionSvg(item.nombre)}
                    </div>
                    <div class="min-w-0 flex-1 space-y-1.5">
                      <h4 class="font-editorial text-xl font-medium text-[#FAFAFA] leading-snug">${escapeHtml(item.nombre)}</h4>
                      <p class="text-sm text-[#FAFAFA]/70 leading-relaxed">${escapeHtml(item.descripcion)}</p>
                      ${variantSelectorHtml}
                    </div>
                  </div>

                  <div class="pt-4 border-t border-[#FAFAFA]/10 flex items-center justify-between gap-4">
                    <div class="tabular-nums">
                      <span class="text-lg font-semibold text-[#FAFAFA]">${formatMXN(item.precio)}</span>
                      ${mins > 0 ? `<span class="block text-[11px] text-[#FAFAFA]/55">Aprox. ${mins} min</span>` : ''}
                    </div>
                    ${actionHtml}
                  </div>
                </article>`;
            })
            .join('');

          return `
            <div class="menu-category-group reveal-block is-visible space-y-4">
              <h3 class="font-editorial text-xl font-medium text-[#D4AF37] pb-2.5 border-b border-[#FAFAFA]/12 flex items-center gap-2.5">
                <span class="w-7 h-7 border border-[#D4AF37]/30 bg-[#D4AF37]/10 flex items-center justify-center">
                  ${getCategoryLineIconSvg(categoryName)}
                </span>
                <span>${escapeHtml(categoryName)}</span>
              </h3>
              <div class="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">${cardsHtml}</div>
            </div>`;
        })
        .join('');

      container.querySelectorAll('[data-variant-index]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const idx = Number(btn.getAttribute('data-variant-index'));
          const val = btn.getAttribute('data-variant-value') || '';
          selectedVariantByIndex.set(idx, val);
          renderMenu();
        });
      });

      container.querySelectorAll('[data-add-index], [data-inc-index]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const idx = Number(btn.getAttribute('data-add-index') ?? btn.getAttribute('data-inc-index'));
          const variant = btn.getAttribute('data-item-variant') || '';
          updateCartItem(idx, variant, 1);
        });
      });

      container.querySelectorAll('[data-dec-index]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const idx = Number(btn.getAttribute('data-dec-index'));
          const variant = btn.getAttribute('data-item-variant') || '';
          updateCartItem(idx, variant, -1);
        });
      });
    }

    function getCartEntries() {
      const entries = [];
      for (const [key, entry] of cartMap.entries()) {
        const prod = cliente.catalogo[entry.index];
        if (prod && entry.qty > 0) {
          entries.push({
            key,
            index: entry.index,
            nombre: prod.nombre,
            precio: prod.precio,
            durationMinutes: extractDurationMinutes(prod.descripcion),
            variant: entry.variant || '',
            qty: entry.qty
          });
        }
      }
      return entries;
    }

    function openDrawer() {
      const rootEl = document.getElementById('cart-drawer-root');
      const panelEl = document.getElementById('cart-drawer-panel');
      if (!rootEl || !panelEl) return;
      rootEl.classList.remove('hidden');
      rootEl.setAttribute('aria-hidden', 'false');
      if (typeof requestAnimationFrame === 'function') {
        requestAnimationFrame(() => panelEl.classList.remove('translate-x-full'));
      } else {
        panelEl.classList.remove('translate-x-full');
      }
    }

    function closeDrawer() {
      const rootEl = document.getElementById('cart-drawer-root');
      const panelEl = document.getElementById('cart-drawer-panel');
      if (!rootEl || !panelEl) return;
      panelEl.classList.add('translate-x-full');
      rootEl.setAttribute('aria-hidden', 'true');
      setTimeout(() => {
        if (panelEl.classList.contains('translate-x-full')) {
          rootEl.classList.add('hidden');
        }
      }, 200);
    }

    function renderAgendaAndCart() {
      const floatingBar = document.getElementById('floating-cart-bar');
      const floatingCount = document.getElementById('floating-cart-count');
      const floatingTotal = document.getElementById('floating-cart-total');
      const drawerItems = document.getElementById('drawer-items');
      const drawerTotal = document.getElementById('drawer-total');
      const drawerDuration = document.getElementById('drawer-duration');
      const drawerSchedule = document.getElementById('drawer-schedule');
      const agendaTotalEl = document.getElementById('agenda-duration-total');
      const agendaNoteEl = document.getElementById('agenda-duration-note');
      const agendaSummaryEl = document.getElementById('agenda-summary-line');
      const waBtn = document.getElementById('whatsapp-order-btn');
      const notesInput = document.getElementById('order-notes');

      const entries = getCartEntries();
      const totalItems = entries.reduce((sum, e) => sum + e.qty, 0);
      const totalAmount = entries.reduce((sum, e) => sum + e.precio * e.qty, 0);
      const durInfo = calculateAgendaDurations(entries);

      const durationText =
        durInfo.totalMinutes > 0
          ? `${durInfo.totalMinutes} min`
          : totalItems > 0
            ? 'Sin tiempo indicado'
            : '0 min';

      if (agendaTotalEl) {
        agendaTotalEl.textContent = durationText;
      }

      if (agendaNoteEl) {
        if (totalItems === 0) {
          agendaNoteEl.textContent = 'Solo Cortes indican duración explícita en la carta (30 / 40 min).';
        } else if (durInfo.itemsWithoutDuration > 0 && durInfo.totalMinutes > 0) {
          agendaNoteEl.textContent = `Suma exacta de cortes (${durInfo.totalMinutes} min); otros ítems seleccionados no especifican duración en carta.`;
        } else if (durInfo.itemsWithoutDuration > 0) {
          agendaNoteEl.textContent = 'Los ítems seleccionados no especifican duración en minutos en la carta.';
        } else {
          agendaNoteEl.textContent = `Tiempo real sumado de tus cortes seleccionados (${durInfo.totalMinutes} min).`;
        }
      }

      if (agendaSummaryEl) {
        agendaSummaryEl.textContent = `Selección: ${selectedDay} · ${selectedTime} hrs`;
      }

      if (floatingBar) {
        floatingBar.classList.toggle('hidden', totalItems === 0);
      }
      if (floatingCount) {
        const timeSuffix = durInfo.totalMinutes > 0 ? ` · ${durInfo.totalMinutes} min` : '';
        floatingCount.textContent = `${totalItems} ${totalItems === 1 ? 'opción' : 'opciones'}${timeSuffix}`;
      }
      if (floatingTotal) {
        floatingTotal.textContent = formatMXN(totalAmount);
      }
      if (drawerTotal) {
        drawerTotal.textContent = formatMXN(totalAmount);
      }
      if (drawerDuration) {
        drawerDuration.textContent = durationText;
      }
      if (drawerSchedule) {
        drawerSchedule.textContent = `${selectedDay} · ${selectedTime} hrs`;
      }

      if (drawerItems) {
        if (entries.length === 0) {
          drawerItems.innerHTML =
            '<p class="text-sm text-[#FAFAFA]/60 py-8 text-center">No hay servicios o productos seleccionados.</p>';
        } else {
          drawerItems.innerHTML = entries
            .map(
              (entry) => `
              <div class="py-4 flex items-center justify-between gap-3">
                <div class="min-w-0">
                  <p class="font-editorial text-base font-medium text-[#FAFAFA] truncate">${escapeHtml(entry.nombre)}</p>
                  ${entry.variant ? `<p class="text-xs text-[#D4AF37] font-medium">Estilo: ${escapeHtml(entry.variant)}</p>` : ''}
                  <p class="text-xs text-[#FAFAFA]/65 tabular-nums">${formatMXN(entry.precio)} c/u${entry.durationMinutes > 0 ? ` · ${entry.durationMinutes * entry.qty} min` : ''} · ${formatMXN(entry.precio * entry.qty)}</p>
                </div>
                <div class="flex items-center gap-1.5 shrink-0 tabular-nums">
                  <button type="button" data-drawer-dec="${escapeHtml(entry.key)}" aria-label="Disminuir cantidad" class="w-7 h-7 border border-[#FAFAFA]/20 hover:border-[#D4AF37] text-sm cursor-pointer transition active:scale-95">−</button>
                  <span class="w-5 text-center text-sm font-semibold">${entry.qty}</span>
                  <button type="button" data-drawer-inc="${escapeHtml(entry.key)}" aria-label="Aumentar cantidad" class="w-7 h-7 border border-[#FAFAFA]/20 hover:border-[#D4AF37] text-sm cursor-pointer transition active:scale-95">+</button>
                  <button type="button" data-drawer-rm="${escapeHtml(entry.key)}" aria-label="Quitar de la selección" class="ml-1 text-xs text-[#FAFAFA]/50 hover:text-[#D4AF37] px-1 cursor-pointer">✕</button>
                </div>
              </div>`
            )
            .join('');

          drawerItems.querySelectorAll('[data-drawer-dec]').forEach((btn) => {
            btn.addEventListener('click', () => {
              const entry = cartMap.get(btn.getAttribute('data-drawer-dec'));
              if (entry) updateCartItem(entry.index, entry.variant, -1);
            });
          });
          drawerItems.querySelectorAll('[data-drawer-inc]').forEach((btn) => {
            btn.addEventListener('click', () => {
              const entry = cartMap.get(btn.getAttribute('data-drawer-inc'));
              if (entry) updateCartItem(entry.index, entry.variant, 1);
            });
          });
          drawerItems.querySelectorAll('[data-drawer-rm]').forEach((btn) => {
            btn.addEventListener('click', () => {
              cartMap.delete(btn.getAttribute('data-drawer-rm'));
              saveCart();
              renderMenu();
              renderAgendaAndCart();
              if (cartMap.size === 0) closeDrawer();
            });
          });
        }
      }

      if (waBtn) {
        const label =
          (cliente.funciones && cliente.funciones.texto_boton_pedido) ||
          'Agendar selección por WhatsApp';
        waBtn.textContent = label;
        if (entries.length === 0) {
          waBtn.href = buildWhatsAppBaseUrl(cliente.whatsapp_10_digitos);
          waBtn.setAttribute('aria-disabled', 'true');
          waBtn.classList.add('opacity-50', 'pointer-events-none');
        } else {
          const notes = notesInput ? notesInput.value : '';
          waBtn.href = buildOrderWhatsAppUrl(cliente, entries, notes, {
            day: selectedDay,
            time: selectedTime
          });
          waBtn.setAttribute('aria-disabled', 'false');
          waBtn.classList.remove('opacity-50', 'pointer-events-none');
        }
      }
    }

    function updateCartItem(index, variant, delta) {
      if (index < 0 || index >= cliente.catalogo.length) return;
      const key = `${index}::${variant || ''}`;
      const existing = cartMap.get(key);
      const nextQty = (existing ? existing.qty : 0) + delta;

      if (nextQty <= 0) {
        cartMap.delete(key);
      } else {
        cartMap.set(key, { index, variant: variant || '', qty: nextQty });
      }

      saveCart();
      renderMenu();
      renderAgendaAndCart();
      if (cartMap.size === 0) {
        closeDrawer();
      }
    }

    function clearCart() {
      cartMap.clear();
      saveCart();
      renderMenu();
      renderAgendaAndCart();
      closeDrawer();
    }

    const openDrawerBtn = document.getElementById('open-drawer-btn');
    const closeDrawerBtn = document.getElementById('close-drawer-btn');
    const backdropEl = document.getElementById('cart-backdrop');
    const clearBtn = document.getElementById('clear-cart-btn');
    const notesInput = document.getElementById('order-notes');
    const daySelect = document.getElementById('agenda-day');
    const timeSelect = document.getElementById('agenda-time');

    if (daySelect) {
      daySelect.value = selectedDay;
      daySelect.addEventListener('change', () => {
        if (VALID_APPOINTMENT_DAYS.includes(daySelect.value)) {
          selectedDay = daySelect.value;
        } else {
          daySelect.value = selectedDay;
        }
        renderAgendaAndCart();
      });
    }

    if (timeSelect) {
      timeSelect.value = selectedTime;
      timeSelect.addEventListener('change', () => {
        if (isValidAppointmentSlot(selectedDay, timeSelect.value)) {
          selectedTime = timeSelect.value;
        } else {
          timeSelect.value = selectedTime;
        }
        renderAgendaAndCart();
      });
    }

    if (openDrawerBtn) openDrawerBtn.addEventListener('click', openDrawer);
    if (closeDrawerBtn) closeDrawerBtn.addEventListener('click', closeDrawer);
    if (backdropEl) backdropEl.addEventListener('click', closeDrawer);
    if (clearBtn) clearBtn.addEventListener('click', clearCart);
    if (notesInput) notesInput.addEventListener('input', renderAgendaAndCart);

    if (typeof document !== 'undefined') {
      document.addEventListener('keydown', (evt) => {
        if (evt.key === 'Escape') {
          closeDrawer();
        }
      });
    }

    renderStaticInfo();
    renderCategoryTabs();
    renderMenu();
    renderAgendaAndCart();
    updateStatus();
    setupScrollReveal();
    setInterval(updateStatus, 30000);
  }

  async function bootstrap() {
    let cliente = CLIENTE_FALLBACK;
    try {
      if (typeof fetch === 'function' && root.location && root.location.protocol !== 'file:') {
        const res = await fetch('./cliente.json', { cache: 'no-store' });
        if (res.ok) {
          const data = await res.json();
          if (data && data.slug === CLIENTE_FALLBACK.slug && Array.isArray(data.catalogo)) {
            cliente = data;
          }
        }
      }
    } catch (_) {
      // Respaldo validado si se abre localmente sin servidor HTTP
    }
    initApp(cliente);
  }

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', bootstrap);
    } else {
      bootstrap();
    }
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
      CLIENTE_FALLBACK,
      VALID_APPOINTMENT_DAYS,
      parseMinutes,
      getMexicoCityTimeParts,
      evaluateEditorialStatus,
      extractFadeVariantsFromDescription,
      extractDurationMinutes,
      calculateAgendaDurations,
      isValidAppointmentSlot,
      getServiceMedallionSvg,
      formatMXN,
      buildWhatsAppBaseUrl,
      buildOrderWhatsAppUrl
    };
  }
})(typeof window !== 'undefined' ? window : globalThis);