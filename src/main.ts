import '@fontsource-variable/bricolage-grotesque';
import '@fontsource-variable/dm-sans';
import '@fontsource-variable/jetbrains-mono';


import {
  ArrowRight,
  CalendarPlus,
  Check,
  Clock,
  createIcons,
  MapPin,
  Menu,
  MessageCircle,
  Plus,
  Scissors,
  ShieldCheck,
  X,
} from 'lucide';

import { initMotion } from './motion/choreography';
import { initNavigation } from './components/navigation';
import { initServiceLedger } from './components/serviceLedger';
import { initStyleFinder } from './components/styleFinder';
import { initMembershipCalculator } from './components/membershipCalculator';
import { initChairScheduler, type ChairSelection } from './components/chairScheduler';

function bootstrap(): void {
  createIcons({
    icons: {
      ArrowRight,
      CalendarPlus,
      Check,
      Clock,
      MapPin,
      Menu,
      MessageCircle,
      Plus,
      Scissors,
      ShieldCheck,
      X,
    },
  });

  const motion = initMotion();
  initNavigation(motion);

  const agendaSection = document.getElementById('agenda');

  let ledgerRef: ReturnType<typeof initServiceLedger> | null = null;

  const scheduler = initChairScheduler({
    onServiceSync: (serviceId) => {
      ledgerRef?.setSelectedService(serviceId);
    },
  });

  ledgerRef = initServiceLedger({
    onSendToBooking: ({ serviceId, addonIds, scroll }) => {
      scheduler.preloadBooking({ serviceId, addonIds });
      if (scroll && agendaSection) {
        motion.scrollToElement(agendaSection);
      }
    },
  });

  initStyleFinder({
    onReserveStyle: ({ serviceId, barberNote }) => {
      ledgerRef?.setSelectedService(serviceId);
      scheduler.preloadBooking({ serviceId, barberNote });
      if (agendaSection) {
        motion.scrollToElement(agendaSection);
      }
    },
  });

  initMembershipCalculator({
    onBookWithMembershipNote: ({ serviceId, barberNote }) => {
      ledgerRef?.setSelectedService(serviceId);
      scheduler.preloadBooking({ serviceId, barberNote });
      if (agendaSection) {
        motion.scrollToElement(agendaSection);
      }
    },
  });

  // Wire Master Barber chapters -> direct chair schedule preselection
  document.querySelectorAll<HTMLButtonElement>('[data-book-chair]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const chairId = btn.dataset.bookChair as ChairSelection | undefined;
      if (!chairId) return;
      scheduler.preloadBooking({ chairId });
      if (agendaSection) {
        motion.scrollToElement(agendaSection);
      }
    });
  });

  // Refresh ScrollTrigger measurements once images finish loading
  window.addEventListener('load', () => {
    motion.refresh();
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootstrap);
} else {
  bootstrap();
}
