import { calculateMembership, formatMxn, STUDIO_INFO } from '../data/barbershop';

export function initMembershipCalculator(options: {
  onBookWithMembershipNote: (payload: { serviceId: string; barberNote: string }) => void;
}): void {
  const visitBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-calc-visits]'));
  const cutBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-calc-cut]'));
  const beardSwitch = document.querySelector<HTMLButtonElement>('[data-calc-beard-switch]');

  const visitMonthlyEl = document.querySelector<HTMLElement>('[data-calc-visit-monthly]');
  const visitBreakdownEl = document.querySelector<HTMLElement>('[data-calc-visit-breakdown]');
  const passNameEl = document.querySelector<HTMLElement>('[data-calc-pass-name]');
  const passMonthlyEl = document.querySelector<HTMLElement>('[data-calc-pass-monthly]');
  const passSubEl = document.querySelector<HTMLElement>('[data-calc-pass-sub]');
  const verdictEl = document.querySelector<HTMLElement>('[data-calc-verdict]');
  const whatsappLink = document.querySelector<HTMLAnchorElement>('[data-calc-whatsapp]');
  const bookFirstBtn = document.querySelector<HTMLButtonElement>('[data-calc-book-btn]');
  const liveEl = document.querySelector<HTMLElement>('[data-calc-live]');

  let visits: 1 | 2 | 3 = 2;
  let baseCut: 'clasico' | 'fade' = 'fade';
  let includeBeard = true;

  const render = () => {
    const result = calculateMembership(visits, baseCut, includeBeard);

    visitBtns.forEach((btn) => {
      btn.setAttribute('aria-pressed', String(Number(btn.dataset.calcVisits) === visits));
    });
    cutBtns.forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.calcCut === baseCut));
    });
    if (beardSwitch) {
      beardSwitch.setAttribute('aria-checked', String(includeBeard));
    }

    if (visitMonthlyEl) {
      visitMonthlyEl.textContent = formatMxn(result.payAsYouGoMonthly);
    }
    if (visitBreakdownEl) {
      visitBreakdownEl.textContent = `${result.visitsPerMonth} visita${result.visitsPerMonth > 1 ? 's' : ''} × ${formatMxn(result.perVisitPrice)}`;
    }
    if (passNameEl) {
      passNameEl.textContent = result.passName;
    }
    if (passMonthlyEl) {
      passMonthlyEl.textContent = `${formatMxn(result.passMonthly)}/mes`;
    }
    if (passSubEl) {
      passSubEl.textContent = result.worthIt
        ? `Ahorro mensual: ${formatMxn(result.monthlySavings)} (${formatMxn(result.annualSavings)} al año)`
        : 'Sin permanencia forzosa · Pago mensual directo en caja';
    }
    if (verdictEl) {
      verdictEl.textContent = result.verdict;
      verdictEl.classList.toggle('has-savings', result.worthIt);
    }
    if (whatsappLink) {
      const msg = [
        `Hola Imperial, me interesa el ${result.passName} (${formatMxn(result.passMonthly)}/mes).`,
        `Frecuencia estimada: ${visits} visita${visits > 1 ? 's' : ''}/mes, ${baseCut === 'clasico' ? 'Corte clásico' : 'Fade / Taper'}${includeBeard ? ' + Ritual de barba' : ''}.`,
      ].join(' ');
      whatsappLink.href = `https://wa.me/${STUDIO_INFO.whatsappNumber}?text=${encodeURIComponent(msg)}`;
    }
    if (liveEl) {
      liveEl.textContent = `${result.passName}: ${result.verdict}`;
    }
  };

  visitBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const val = Number(btn.dataset.calcVisits);
      if (val === 1 || val === 2 || val === 3) {
        visits = val;
        render();
      }
    });
  });

  cutBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const val = btn.dataset.calcCut;
      if (val === 'clasico' || val === 'fade') {
        baseCut = val;
        render();
      }
    });
  });

  beardSwitch?.addEventListener('click', () => {
    includeBeard = !includeBeard;
    render();
  });

  bookFirstBtn?.addEventListener('click', () => {
    const result = calculateMembership(visits, baseCut, includeBeard);
    const serviceId = includeBeard
      ? 'ritual-completo'
      : baseCut === 'clasico'
        ? 'corte-clasico'
        : 'fade-taper';
    options.onBookWithMembershipNote({
      serviceId,
      barberNote: `Interés en ${result.passName} (${formatMxn(result.passMonthly)}/mes · ${visits} visitas/mes).`,
    });
  });

  render();
}
