import {
  formatMxn,
  getAddonById,
  getServiceById,
  type ServiceCategory,
} from '../data/barbershop';
import { Flip } from '../motion/choreography';

export interface ServiceLedgerController {
  setSelectedService: (serviceId: string) => void;
  getSelection: () => { serviceId: string; addonIds: string[] };
}

export function initServiceLedger(options: {
  onSendToBooking: (payload: { serviceId: string; addonIds: string[]; scroll?: boolean }) => void;
}): ServiceLedgerController {
  const filterButtons = Array.from(
    document.querySelectorAll<HTMLButtonElement>('[data-service-filter]')
  );
  const serviceRows = Array.from(document.querySelectorAll<HTMLElement>('[data-service-row]'));
  const addonButtons = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-addon-id]'));
  const sendBtn = document.querySelector<HTMLButtonElement>('[data-ledger-book-btn]');

  const summaryServiceEl = document.querySelector<HTMLElement>('[data-ledger-service]');
  const summaryDurationEl = document.querySelector<HTMLElement>('[data-ledger-duration]');
  const summaryTotalEl = document.querySelector<HTMLElement>('[data-ledger-total]');
  const liveAnnouncer = document.querySelector<HTMLElement>('[data-ledger-live]');

  let activeCategory: ServiceCategory = 'todos';
  let selectedServiceId = 'corte-clasico';
  const selectedAddons = new Set<string>();

  const updateSummary = () => {
    const service = getServiceById(selectedServiceId);
    let totalMin = service.durationMin;
    let totalMxn = service.priceMxn;

    selectedAddons.forEach((id) => {
      const addon = getAddonById(id);
      if (addon) {
        totalMin += addon.durationMin;
        totalMxn += addon.priceMxn;
      }
    });

    if (summaryServiceEl) {
      const suffix = selectedAddons.size > 0 ? ` + ${selectedAddons.size} extra${selectedAddons.size > 1 ? 's' : ''}` : '';
      summaryServiceEl.textContent = `${service.shortName}${suffix}`;
    }
    if (summaryDurationEl) {
      summaryDurationEl.textContent = `${totalMin} min`;
    }
    if (summaryTotalEl) {
      summaryTotalEl.textContent = formatMxn(totalMxn);
    }

    serviceRows.forEach((row) => {
      const isSelected = row.dataset.serviceId === selectedServiceId;
      row.classList.toggle('is-selected', isSelected);
      const btn = row.querySelector<HTMLButtonElement>('[data-select-service]');
      if (btn) {
        btn.setAttribute('aria-pressed', String(isSelected));
        const label = btn.querySelector<HTMLElement>('[data-btn-label]');
        if (label) {
          label.textContent = isSelected ? 'En agenda · Reservar' : 'Cargar en agenda';
        }
      }
    });

    addonButtons.forEach((btn) => {
      const id = btn.dataset.addonId ?? '';
      btn.setAttribute('aria-pressed', String(selectedAddons.has(id)));
    });
  };

  const applyFilter = (category: ServiceCategory) => {
    if (activeCategory === category) return;
    activeCategory = category;

    filterButtons.forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.serviceFilter === category));
    });

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const toggleRows = () => {
      let visibleCount = 0;
      serviceRows.forEach((row) => {
        const match = category === 'todos' || row.dataset.category === category;
        row.hidden = !match;
        if (match) visibleCount += 1;
      });
      if (liveAnnouncer) {
        liveAnnouncer.textContent = `Mostrando ${visibleCount} servicios de la carta.`;
      }
    };

    if (!reduceMotion && 'startViewTransition' in document) {
      (document as Document & { startViewTransition: (cb: () => void) => void }).startViewTransition(
        toggleRows
      );
    } else if (!reduceMotion) {
      const state = Flip.getState(serviceRows);
      toggleRows();
      Flip.from(state, {
        duration: 0.36,
        ease: 'power2.out',
        absolute: false,
      });
    } else {
      toggleRows();
    }
  };

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const category = (btn.dataset.serviceFilter ?? 'todos') as ServiceCategory;
      applyFilter(category);
    });
  });

  serviceRows.forEach((row) => {
    const btn = row.querySelector<HTMLButtonElement>('[data-select-service]');
    const serviceId = row.dataset.serviceId;
    if (!btn || !serviceId) return;

    btn.addEventListener('click', () => {
      selectedServiceId = serviceId;
      updateSummary();
      options.onSendToBooking({
        serviceId: selectedServiceId,
        addonIds: Array.from(selectedAddons),
        scroll: true,
      });
    });
  });

  addonButtons.forEach((btn) => {
    const id = btn.dataset.addonId;
    if (!id) return;

    btn.addEventListener('click', () => {
      if (selectedAddons.has(id)) {
        selectedAddons.delete(id);
      } else {
        selectedAddons.add(id);
      }
      updateSummary();
      options.onSendToBooking({
        serviceId: selectedServiceId,
        addonIds: Array.from(selectedAddons),
        scroll: false,
      });
    });
  });

  sendBtn?.addEventListener('click', () => {
    options.onSendToBooking({
      serviceId: selectedServiceId,
      addonIds: Array.from(selectedAddons),
      scroll: true,
    });
  });

  updateSummary();

  return {
    setSelectedService(serviceId: string) {
      selectedServiceId = serviceId;
      updateSummary();
    },
    getSelection() {
      return {
        serviceId: selectedServiceId,
        addonIds: Array.from(selectedAddons),
      };
    },
  };
}
