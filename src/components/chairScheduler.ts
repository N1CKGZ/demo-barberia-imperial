import {
  CHAIRS,
  formatMxn,
  getAddonById,
  getChairById,
  getServiceById,
  STUDIO_INFO,
  type BarberChair,
} from '../data/barbershop';

export type ChairSelection = BarberChair['id'] | 'any';

export interface SchedulerController {
  preloadBooking: (payload: {
    serviceId?: string;
    addonIds?: string[];
    chairId?: ChairSelection;
    barberNote?: string;
  }) => void;
}

interface DayOption {
  isoDate: string;
  dateObj: Date;
  weekday: number;
  dayShort: string;
  dayNumber: string;
  fullLabel: string;
  isClosed: boolean;
  openMin: number;
  closeMin: number;
}

interface AvailableSlot {
  startMin: number;
  label: string;
  assignedChair: BarberChair;
}

const DAY_NAMES_SHORT = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
const DAY_NAMES_LONG = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const MONTH_NAMES_SHORT = [
  'ene',
  'feb',
  'mar',
  'abr',
  'may',
  'jun',
  'jul',
  'ago',
  'sep',
  'oct',
  'nov',
  'dic',
];

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

function formatMinutes(totalMin: number): string {
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  return `${pad2(h)}:${pad2(m)}`;
}

function buildNextSevenDays(): DayOption[] {
  const today = new Date();
  today.setHours(12, 0, 0, 0);
  const days: DayOption[] = [];

  for (let offset = 0; offset < 7; offset += 1) {
    const d = new Date(today);
    d.setDate(today.getDate() + offset);
    const weekday = d.getDay();
    const isClosed = weekday === 1; // Lunes cerrado
    const closeMin = weekday === 0 ? 16 * 60 : 20 * 60; // Dom 16:00, Mar-Sáb 20:00
    const isoDate = `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
    const fullLabel = `${DAY_NAMES_LONG[weekday]} ${d.getDate()} de ${MONTH_NAMES_SHORT[d.getMonth()]}`;

    days.push({
      isoDate,
      dateObj: d,
      weekday,
      dayShort: offset === 0 ? 'Hoy' : DAY_NAMES_SHORT[weekday],
      dayNumber: String(d.getDate()),
      fullLabel,
      isClosed,
      openMin: 10 * 60,
      closeMin,
    });
  }

  return days;
}

function isChairFreeForWindow(
  chair: BarberChair,
  weekday: number,
  startMin: number,
  durationMin: number
): boolean {
  const bookedStarts = chair.bookedSlotsByDay[weekday] ?? [];
  const endMin = startMin + durationMin;
  // Each existing booking blocks a 40-minute chair window
  for (const bookedStart of bookedStarts) {
    const bookedEnd = bookedStart + 40;
    if (startMin < bookedEnd && endMin > bookedStart) {
      return false;
    }
  }
  return true;
}

function computeSlotsForDay(
  day: DayOption,
  chairSelection: ChairSelection,
  durationMin: number
): AvailableSlot[] {
  if (day.isClosed) return [];

  const slots: AvailableSlot[] = [];
  for (let startMin = day.openMin; startMin + durationMin <= day.closeMin; startMin += 30) {
    if (chairSelection === 'any') {
      const freeChair = CHAIRS.find((chair) =>
        isChairFreeForWindow(chair, day.weekday, startMin, durationMin)
      );
      if (freeChair) {
        slots.push({
          startMin,
          label: formatMinutes(startMin),
          assignedChair: freeChair,
        });
      }
    } else {
      const chair = getChairById(chairSelection);
      if (chair && isChairFreeForWindow(chair, day.weekday, startMin, durationMin)) {
        slots.push({
          startMin,
          label: formatMinutes(startMin),
          assignedChair: chair,
        });
      }
    }
  }

  return slots;
}

function buildIcsFile(params: {
  dateObj: Date;
  startMin: number;
  durationMin: number;
  serviceLabel: string;
  chair: BarberChair;
  clientName: string;
  notes: string;
}): string {
  const { dateObj, startMin, durationMin, serviceLabel, chair, clientName, notes } = params;
  const year = dateObj.getFullYear();
  const month = pad2(dateObj.getMonth() + 1);
  const day = pad2(dateObj.getDate());

  const startH = pad2(Math.floor(startMin / 60));
  const startM = pad2(startMin % 60);
  const endMin = startMin + durationMin;
  const endH = pad2(Math.floor(endMin / 60));
  const endM = pad2(endMin % 60);

  const now = new Date();
  const stamp = `${now.getUTCFullYear()}${pad2(now.getUTCMonth() + 1)}${pad2(now.getUTCDate())}T${pad2(now.getUTCHours())}${pad2(now.getUTCMinutes())}${pad2(now.getUTCSeconds())}Z`;

  const escapeIcs = (text: string) =>
    text.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');

  const descParts = [
    `Cliente: ${clientName}`,
    `Servicio: ${serviceLabel} (${durationMin} min)`,
    `Sillón: ${chair.chairLabel} · ${chair.barberName}`,
    notes ? `Notas: ${notes}` : '',
    `WhatsApp Imperial: ${STUDIO_INFO.phoneDisplay}`,
  ].filter(Boolean);

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Imperial Casa de Barberia//Agenda de Sillones//ES',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:imperial-${year}${month}${day}-${startH}${startM}-${chair.id}@imperialbarberia.mx`,
    `DTSTAMP:${stamp}`,
    `DTSTART;TZID=America/Mexico_City:${year}${month}${day}T${startH}${startM}00`,
    `DTEND;TZID=America/Mexico_City:${year}${month}${day}T${endH}${endM}00`,
    `SUMMARY:${escapeIcs(`Imperial · ${serviceLabel} (${chair.chairLabel})`)}`,
    `LOCATION:${escapeIcs(STUDIO_INFO.address)}`,
    `DESCRIPTION:${escapeIcs(descParts.join('\n'))}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
}

export function initChairScheduler(options: {
  onServiceSync?: (serviceId: string) => void;
}): SchedulerController {
  const chairButtons = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-chair-id]'));
  const serviceSelect = document.getElementById('booking-service') as HTMLSelectElement | null;
  const dayStripEl = document.querySelector<HTMLElement>('[data-day-strip]');
  const slotsGridEl = document.querySelector<HTMLElement>('[data-slots-grid]');
  const slotsMetaEl = document.querySelector<HTMLElement>('[data-slots-meta]');
  const closingRuleEl = document.querySelector<HTMLElement>('[data-closing-rule]');

  const summaryChairEl = document.querySelector<HTMLElement>('[data-summary-chair]');
  const summaryServiceEl = document.querySelector<HTMLElement>('[data-summary-service]');
  const summaryWhenEl = document.querySelector<HTMLElement>('[data-summary-when]');
  const summaryTotalEl = document.querySelector<HTMLElement>('[data-summary-total]');

  const formEl = document.getElementById('chair-booking-form') as HTMLFormElement | null;
  const nameInput = document.getElementById('booking-name') as HTMLInputElement | null;
  const phoneInput = document.getElementById('booking-phone') as HTMLInputElement | null;
  const notesInput = document.getElementById('booking-notes') as HTMLTextAreaElement | null;
  const nameErrorEl = document.getElementById('booking-name-error');
  const phoneErrorEl = document.getElementById('booking-phone-error');
  const slotErrorEl = document.getElementById('booking-slot-error');
  const liveEl = document.querySelector<HTMLElement>('[data-scheduler-live]');

  const confirmationBox = document.querySelector<HTMLElement>('[data-booking-confirmation]');
  const passChairEl = document.querySelector<HTMLElement>('[data-pass-chair]');
  const passDateEl = document.querySelector<HTMLElement>('[data-pass-date]');
  const passWindowEl = document.querySelector<HTMLElement>('[data-pass-window]');
  const passTotalEl = document.querySelector<HTMLElement>('[data-pass-total]');
  const passIcsBtn = document.querySelector<HTMLButtonElement>('[data-pass-ics]');
  const passWhatsappLink = document.querySelector<HTMLAnchorElement>('[data-pass-whatsapp]');
  const passResetBtn = document.querySelector<HTMLButtonElement>('[data-pass-reset]');

  const days = buildNextSevenDays();
  const firstOpenDay = days.find((d) => !d.isClosed) ?? days[0];

  let selectedChair: ChairSelection = 'silla-01';
  let selectedServiceId = serviceSelect?.value || 'corte-clasico';
  let selectedAddons: string[] = [];
  let selectedDateIso = firstOpenDay.isoDate;
  let selectedSlotStart: number | null = null;
  let currentSlots: AvailableSlot[] = [];
  let lastConfirmedIcs: { filename: string; content: string } | null = null;

  const getTotals = () => {
    const service = getServiceById(selectedServiceId);
    let durationMin = service.durationMin;
    let totalMxn = service.priceMxn;
    const addonNames: string[] = [];

    for (const id of selectedAddons) {
      const addon = getAddonById(id);
      if (addon) {
        durationMin += addon.durationMin;
        totalMxn += addon.priceMxn;
        addonNames.push(addon.name);
      }
    }

    return { service, durationMin, totalMxn, addonNames };
  };

  const getSelectedDay = (): DayOption =>
    days.find((d) => d.isoDate === selectedDateIso) ?? firstOpenDay;

  const getSelectedSlot = (): AvailableSlot | undefined =>
    currentSlots.find((s) => s.startMin === selectedSlotStart);

  const renderDays = () => {
    if (!dayStripEl) return;
    dayStripEl.textContent = '';

    for (const day of days) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'day-btn';
      btn.dataset.isoDate = day.isoDate;
      btn.disabled = day.isClosed;
      btn.setAttribute('aria-pressed', String(day.isoDate === selectedDateIso));
      btn.setAttribute(
        'aria-label',
        day.isClosed ? `${day.fullLabel}, cerrado los lunes` : `Elegir ${day.fullLabel}`
      );

      const nameSpan = document.createElement('span');
      nameSpan.className = 'day-btn-name';
      nameSpan.textContent = day.dayShort;

      const numSpan = document.createElement('span');
      numSpan.className = 'day-btn-num';
      numSpan.textContent = day.dayNumber;

      btn.append(nameSpan, numSpan);

      if (day.isClosed) {
        const closedSpan = document.createElement('span');
        closedSpan.className = 'day-btn-closed';
        closedSpan.textContent = 'Cerrado';
        btn.appendChild(closedSpan);
      } else {
        btn.addEventListener('click', () => {
          selectedDateIso = day.isoDate;
          syncDayButtons();
          renderSlots();
          updateSummary();
        });
      }

      dayStripEl.appendChild(btn);
    }
  };

  const syncDayButtons = () => {
    if (!dayStripEl) return;
    dayStripEl.querySelectorAll<HTMLButtonElement>('.day-btn').forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.isoDate === selectedDateIso));
    });
  };

  const renderSlots = () => {
    if (!slotsGridEl) return;
    const day = getSelectedDay();
    const { durationMin } = getTotals();

    currentSlots = computeSlotsForDay(day, selectedChair, durationMin);

    // Keep previous time if still valid, otherwise select first open slot
    if (!currentSlots.some((s) => s.startMin === selectedSlotStart)) {
      selectedSlotStart = currentSlots[0]?.startMin ?? null;
    }

    const closingLabel = formatMinutes(day.closeMin);
    if (closingRuleEl) {
      closingRuleEl.textContent = `Cierre ${closingLabel} · duración ${durationMin} min`;
    }
    if (slotsMetaEl) {
      slotsMetaEl.textContent =
        currentSlots.length > 0
          ? `${currentSlots.length} horario${currentSlots.length > 1 ? 's' : ''} libre${currentSlots.length > 1 ? 's' : ''}`
          : 'Sin horarios disponibles';
    }

    slotsGridEl.textContent = '';

    if (currentSlots.length === 0) {
      const empty = document.createElement('p');
      empty.className = 'slots-empty';
      empty.textContent =
        'No quedan ventanas continuas para esta duración ese día. Prueba otro sillón o elige el día siguiente.';
      slotsGridEl.appendChild(empty);
      return;
    }

    for (const slot of currentSlots) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'slot-btn';
      btn.dataset.slotMin = String(slot.startMin);
      btn.setAttribute('aria-pressed', String(slot.startMin === selectedSlotStart));

      const timeSpan = document.createElement('span');
      timeSpan.textContent = slot.label;
      btn.appendChild(timeSpan);

      if (selectedChair === 'any') {
        const hint = document.createElement('span');
        hint.className = 'slot-chair-hint';
        hint.textContent = slot.assignedChair.chairLabel;
        btn.appendChild(hint);
      }

      btn.addEventListener('click', () => {
        selectedSlotStart = slot.startMin;
        slotsGridEl.querySelectorAll<HTMLButtonElement>('.slot-btn').forEach((el) => {
          el.setAttribute('aria-pressed', String(Number(el.dataset.slotMin) === selectedSlotStart));
        });
        if (slotErrorEl) slotErrorEl.textContent = '';
        updateSummary();
      });

      slotsGridEl.appendChild(btn);
    }
  };

  const updateSummary = () => {
    const day = getSelectedDay();
    const { service, durationMin, totalMxn, addonNames } = getTotals();
    const activeSlot = getSelectedSlot();

    chairButtons.forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.chairId === selectedChair));
    });

    if (summaryChairEl) {
      if (selectedChair === 'any') {
        summaryChairEl.textContent = activeSlot
          ? `${activeSlot.assignedChair.chairLabel} · ${activeSlot.assignedChair.barberName}`
          : 'Primer sillón libre';
      } else {
        const c = getChairById(selectedChair);
        summaryChairEl.textContent = c ? `${c.chairLabel} · ${c.barberName}` : '';
      }
    }

    if (summaryServiceEl) {
      const extrasSuffix = addonNames.length > 0 ? ` + ${addonNames.length} extra` : '';
      summaryServiceEl.textContent = `${service.shortName}${extrasSuffix} (${durationMin} min)`;
    }

    if (summaryWhenEl) {
      summaryWhenEl.textContent = activeSlot
        ? `${day.fullLabel}, ${activeSlot.label}–${formatMinutes(activeSlot.startMin + durationMin)}`
        : 'Selecciona un horario';
    }

    if (summaryTotalEl) {
      summaryTotalEl.textContent = formatMxn(totalMxn);
    }

    if (liveEl && activeSlot) {
      liveEl.textContent = `Agenda lista: ${activeSlot.assignedChair.chairLabel} el ${day.fullLabel} a las ${activeSlot.label}, total ${formatMxn(totalMxn)}.`;
    }
  };

  chairButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.chairId as ChairSelection | undefined;
      if (!id) return;
      selectedChair = id;
      renderSlots();
      updateSummary();
    });
  });

  serviceSelect?.addEventListener('change', () => {
    selectedServiceId = serviceSelect.value;
    options.onServiceSync?.(selectedServiceId);
    renderSlots();
    updateSummary();
  });

  const clearErrors = () => {
    if (nameInput) nameInput.removeAttribute('aria-invalid');
    if (phoneInput) phoneInput.removeAttribute('aria-invalid');
    if (nameErrorEl) nameErrorEl.textContent = '';
    if (phoneErrorEl) phoneErrorEl.textContent = '';
    if (slotErrorEl) slotErrorEl.textContent = '';
  };

  nameInput?.addEventListener('input', () => {
    if (nameInput.value.trim().length >= 2) {
      nameInput.removeAttribute('aria-invalid');
      if (nameErrorEl) nameErrorEl.textContent = '';
    }
  });

  phoneInput?.addEventListener('input', () => {
    const digits = phoneInput.value.replace(/\D/g, '');
    if (digits.length === 10) {
      phoneInput.removeAttribute('aria-invalid');
      if (phoneErrorEl) phoneErrorEl.textContent = '';
    }
  });

  formEl?.addEventListener('submit', (event) => {
    event.preventDefault();
    clearErrors();

    const clientName = nameInput?.value.trim() ?? '';
    const phoneRaw = phoneInput?.value ?? '';
    const phoneDigits = phoneRaw.replace(/\D/g, '');
    const notes = notesInput?.value.trim() ?? '';
    const activeSlot = getSelectedSlot();

    let firstInvalid: HTMLElement | null = null;

    if (!activeSlot) {
      if (slotErrorEl) {
        slotErrorEl.textContent = 'Elige un día y horario disponible para apartar el sillón.';
      }
      firstInvalid = slotsGridEl;
    }

    if (clientName.length < 2 && nameInput) {
      nameInput.setAttribute('aria-invalid', 'true');
      if (nameErrorEl) nameErrorEl.textContent = 'Escribe tu nombre completo (mínimo 2 letras).';
      firstInvalid = firstInvalid ?? nameInput;
    }

    if (phoneDigits.length !== 10 && phoneInput) {
      phoneInput.setAttribute('aria-invalid', 'true');
      if (phoneErrorEl) {
        phoneErrorEl.textContent = 'Ingresa tu WhatsApp a 10 dígitos (ej. 747 123 4567).';
      }
      firstInvalid = firstInvalid ?? phoneInput;
    }

    if (firstInvalid || !activeSlot) {
      firstInvalid?.focus();
      return;
    }

    const day = getSelectedDay();
    const { service, durationMin, totalMxn, addonNames } = getTotals();
    const chair = activeSlot.assignedChair;
    const windowStr = `${activeSlot.label} – ${formatMinutes(activeSlot.startMin + durationMin)}`;
    const serviceLabel =
      addonNames.length > 0 ? `${service.name} + ${addonNames.join(', ')}` : service.name;

    if (passChairEl) passChairEl.textContent = `${chair.chairLabel} · ${chair.barberName}`;
    if (passDateEl) passDateEl.textContent = day.fullLabel;
    if (passWindowEl) passWindowEl.textContent = `${windowStr} (${durationMin} min)`;
    if (passTotalEl) passTotalEl.textContent = formatMxn(totalMxn);

    lastConfirmedIcs = {
      filename: `imperial-cita-${day.isoDate.replace(/-/g, '')}.ics`,
      content: buildIcsFile({
        dateObj: day.dateObj,
        startMin: activeSlot.startMin,
        durationMin,
        serviceLabel,
        chair,
        clientName,
        notes,
      }),
    };

    if (passWhatsappLink) {
      const waLines = [
        `Hola Imperial, confirmo mi pase de sillón:`,
        `• Cliente: ${clientName} (${phoneDigits})`,
        `• Sillón: ${chair.chairLabel} · ${chair.barberName}`,
        `• Servicio: ${serviceLabel}`,
        `• Fecha y hora: ${day.fullLabel}, ${windowStr}`,
        `• Total estimado: ${formatMxn(totalMxn)}`,
        notes ? `• Nota técnica: ${notes}` : '',
      ].filter(Boolean);
      passWhatsappLink.href = `https://wa.me/${STUDIO_INFO.whatsappNumber}?text=${encodeURIComponent(waLines.join('\n'))}`;
    }

    if (confirmationBox) {
      confirmationBox.hidden = false;
      confirmationBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }

    if (liveEl) {
      liveEl.textContent = `Pase de sillón generado para ${clientName} en ${chair.chairLabel} el ${day.fullLabel} a las ${activeSlot.label}.`;
    }
  });

  passIcsBtn?.addEventListener('click', () => {
    if (!lastConfirmedIcs) return;
    const blob = new Blob([lastConfirmedIcs.content], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = lastConfirmedIcs.filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  });

  passResetBtn?.addEventListener('click', () => {
    if (confirmationBox) confirmationBox.hidden = true;
    nameInput?.focus();
  });

  renderDays();
  renderSlots();
  updateSummary();

  return {
    preloadBooking(payload) {
      if (payload.serviceId) {
        selectedServiceId = payload.serviceId;
        if (serviceSelect) serviceSelect.value = payload.serviceId;
      }
      if (payload.addonIds !== undefined) {
        selectedAddons = [...payload.addonIds];
      }
      if (payload.chairId) {
        selectedChair = payload.chairId;
      }
      if (payload.barberNote && notesInput) {
        notesInput.value = payload.barberNote;
      }
      if (confirmationBox) {
        confirmationBox.hidden = true;
      }
      renderSlots();
      updateSummary();
    },
  };
}
