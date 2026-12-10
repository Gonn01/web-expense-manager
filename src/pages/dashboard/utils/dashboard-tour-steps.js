import { t } from '@/i18n';

const NAV_TARGETS = ['nav-dashboard', 'nav-entities', 'nav-history', 'nav-shared', 'nav-settings'];

export const DASHBOARD_TOUR = Object.freeze([
    { target: 'create-expense', title: 'tour.createTitle', text: 'tour.createText' },
    { target: 'entities', title: 'tour.entitiesTitle', text: 'tour.entitiesText' },
    { target: 'balances', title: 'tour.balancesTitle', text: 'tour.balancesText' },
    { target: 'settlement', title: 'tour.settlementTitle', text: 'tour.settlementText' },
    { target: 'charts', title: 'tour.chartsTitle', text: 'tour.chartsText' },
    { target: 'nav-dashboard', title: 'tour.navDashboardTitle', text: 'tour.navDashboardText' },
    { target: 'nav-entities', title: 'common.financialEntities', text: 'tour.navEntitiesText' },
    { target: 'nav-history', title: 'common.settlementHistory', text: 'tour.navHistoryText' },
    { target: 'nav-shared', title: 'common.shared', text: 'tour.navSharedText' },
    { target: 'nav-settings', title: 'common.settings', text: 'tour.navSettingsText' },
    { target: 'menu', title: 'tour.menuTitle', text: 'tour.menuText', onlyWithout: NAV_TARGETS },
]);

function isOnScreen(element, viewportWidth) {
    if (element.closest('[aria-hidden="true"]')) return false;
    const rect = element.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0 && rect.right > 0 && rect.left < viewportWidth;
}

export function visibleTourElement(target, root = document, viewportWidth = window.innerWidth) {
    const candidates = root.querySelectorAll(`[data-tour="${target}"]`);
    return [...candidates].find((el) => isOnScreen(el, viewportWidth)) ?? null;
}

export function dashboardTourSteps(root = document, viewportWidth = window.innerWidth) {
    const found = new Map(
        DASHBOARD_TOUR.map((step) => [
            step.target,
            visibleTourElement(step.target, root, viewportWidth),
        ]),
    );
    return DASHBOARD_TOUR.flatMap((step) => {
        const element = found.get(step.target);
        if (!element) return [];
        if (step.onlyWithout?.some((target) => found.get(target))) return [];
        return [{ element, popover: { title: t(step.title), description: t(step.text) } }];
    });
}
