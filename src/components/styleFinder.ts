import {
  formatMxn,
  getServiceById,
  STYLE_RECOMMENDATIONS,
  type HairTextureId,
  type StyleGoalId,
} from '../data/barbershop';

export function initStyleFinder(options: {
  onReserveStyle: (payload: { serviceId: string; barberNote: string }) => void;
}): void {
  const textureButtons = Array.from(
    document.querySelectorAll<HTMLButtonElement>('[data-finder-texture]')
  );
  const goalButtons = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-finder-goal]'));

  const titleEl = document.querySelector<HTMLElement>('[data-finder-cut-name]');
  const tagEl = document.querySelector<HTMLElement>('[data-finder-tag]');
  const techniqueEl = document.querySelector<HTMLElement>('[data-finder-technique]');
  const cadenceEl = document.querySelector<HTMLElement>('[data-finder-cadence]');
  const productEl = document.querySelector<HTMLElement>('[data-finder-product]');
  const pairingEl = document.querySelector<HTMLElement>('[data-finder-pairing]');
  const imgEl = document.querySelector<HTMLImageElement>('[data-finder-image]');
  const reserveBtn = document.querySelector<HTMLButtonElement>('[data-finder-reserve-btn]');
  const liveEl = document.querySelector<HTMLElement>('[data-finder-live]');

  let currentTexture: HairTextureId = 'lacio';
  let currentGoal: StyleGoalId = 'tijera-clasica';

  const textureLabels: Record<HairTextureId, string> = {
    lacio: 'Cabello lacio',
    ondulado: 'Cabello ondulado',
    rizado: 'Cabello rizado',
  };

  const goalLabels: Record<StyleGoalId, string> = {
    'tijera-clasica': 'Tijera clásica',
    'fade-limpio': 'Fade limpio',
    'barba-estructurada': 'Barba estructurada',
  };

  const patchBlueprint = () => {
    const rec = STYLE_RECOMMENDATIONS[`${currentTexture}:${currentGoal}`];
    const service = getServiceById(rec.serviceId);

    if (titleEl) titleEl.textContent = rec.cutName;
    if (tagEl) tagEl.textContent = `${textureLabels[currentTexture]} · ${goalLabels[currentGoal]}`;
    if (techniqueEl) techniqueEl.textContent = rec.technique;
    if (cadenceEl) cadenceEl.textContent = rec.cadence;
    if (productEl) productEl.textContent = rec.productNote;
    if (pairingEl) {
      pairingEl.textContent = `${service.shortName} · ${service.durationMin} min · ${formatMxn(service.priceMxn)}`;
    }
    if (imgEl && imgEl.getAttribute('src') !== rec.image) {
      imgEl.src = rec.image;
      imgEl.alt = rec.imageAlt;
    }
    if (liveEl) {
      liveEl.textContent = `Recomendación actualizada: ${rec.cutName}. Mantenimiento: ${rec.cadence}.`;
    }
  };

  const syncSelection = () => {
    textureButtons.forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.finderTexture === currentTexture));
    });
    goalButtons.forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.finderGoal === currentGoal));
    });

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!reduceMotion && 'startViewTransition' in document) {
      (document as Document & { startViewTransition: (cb: () => void) => void }).startViewTransition(
        patchBlueprint
      );
    } else {
      patchBlueprint();
    }
  };

  textureButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const value = btn.dataset.finderTexture as HairTextureId | undefined;
      if (!value || value === currentTexture) return;
      currentTexture = value;
      syncSelection();
    });
  });

  goalButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const value = btn.dataset.finderGoal as StyleGoalId | undefined;
      if (!value || value === currentGoal) return;
      currentGoal = value;
      syncSelection();
    });
  });

  reserveBtn?.addEventListener('click', () => {
    const rec = STYLE_RECOMMENDATIONS[`${currentTexture}:${currentGoal}`];
    options.onReserveStyle({
      serviceId: rec.serviceId,
      barberNote: rec.barberNote,
    });
  });

  patchBlueprint();
}
