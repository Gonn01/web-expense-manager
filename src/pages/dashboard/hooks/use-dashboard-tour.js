import { useEffect, useRef } from 'react';
import { driver } from 'driver.js';
import 'driver.js/dist/driver.css';
import useAuth from '@/store/use-auth-store';
import { markDashboardTourSeen, useOnboardingStore } from '@/store/use-onboarding-store';
import { dashboardTourSteps } from '../utils/dashboard-tour-steps';
import { t } from '@/i18n';

function addSkipButton(popover, tour) {
    const skip = document.createElement('button');
    skip.type = 'button';
    skip.className = 'em-tour-skip';
    skip.textContent = t('tour.skip');
    skip.addEventListener('click', () => tour.destroy());
    popover.footerButtons.prepend(skip);
}

export function useDashboardTour(ready) {
    const tourRequested = useOnboardingStore((s) => s.tourRequested);
    const clearTourRequest = useOnboardingStore((s) => s.clearTourRequest);
    const userId = useAuth((s) => s.user?.id);
    const tourRef = useRef(null);

    useEffect(() => {
        if (!ready || !tourRequested) return;
        const frame = requestAnimationFrame(() => {
            clearTourRequest();
            const steps = dashboardTourSteps();
            if (steps.length === 0) {
                markDashboardTourSeen(userId);
                return;
            }
            const tour = driver({
                steps,
                popoverClass: 'em-tour',
                overlayOpacity: 0.6,
                stagePadding: 6,
                stageRadius: 10,
                smoothScroll: true,
                showProgress: true,
                progressText: t('tour.progress', { current: '{{current}}', total: '{{total}}' }),
                showButtons: ['next', 'previous'],
                nextBtnText: t('tour.next'),
                prevBtnText: t('tour.previous'),
                doneBtnText: t('tour.done'),
                onPopoverRender: (popover, { driver: active }) => addSkipButton(popover, active),
                onDestroyed: () => {
                    markDashboardTourSeen(userId);
                    tourRef.current = null;
                },
            });
            tourRef.current = tour;
            tour.drive();
        });
        return () => cancelAnimationFrame(frame);
    }, [ready, tourRequested, clearTourRequest, userId]);

    useEffect(() => () => tourRef.current?.destroy(), []);
}
