import { describe, expect, it } from 'vitest';
import { DASHBOARD_TOUR, dashboardTourSteps, visibleTourElement } from './dashboard-tour-steps';

const VIEWPORT = 1024;
const shown = { left: 10, width: 100, height: 40 };

function fakeElement(target, { left, width, height }, { hidden = false } = {}) {
    return {
        dataset: { tour: target },
        closest: (selector) => (hidden && selector === '[aria-hidden="true"]' ? {} : null),
        getBoundingClientRect: () => ({ left, width, height, right: left + width }),
    };
}

function fakeRoot(elements) {
    return {
        querySelectorAll: (selector) => {
            const target = selector.match(/data-tour="([^"]+)"/)[1];
            return elements.filter((el) => el.dataset.tour === target);
        },
    };
}

describe('dashboardTourSteps', () => {
    it('arma un paso por cada elemento visible, en orden, sin el botón del menú si se ven las opciones', () => {
        const root = fakeRoot(
            [...DASHBOARD_TOUR].reverse().map((step) => fakeElement(step.target, shown)),
        );
        const steps = dashboardTourSteps(root, VIEWPORT);
        expect(steps.map((s) => s.element.dataset.tour)).toEqual(
            DASHBOARD_TOUR.map((s) => s.target).filter((target) => target !== 'menu'),
        );
        expect(steps[0].popover.title).toBeTruthy();
        expect(steps[0].popover.description).toBeTruthy();
    });

    it('con el menú hamburguesa resalta el botón del menú en un solo paso', () => {
        const root = fakeRoot([
            fakeElement('create-expense', shown),
            fakeElement('nav-entities', { left: -300, width: 280, height: 40 }),
            fakeElement('menu', shown),
        ]);
        expect(dashboardTourSteps(root, VIEWPORT).map((s) => s.element.dataset.tour)).toEqual([
            'create-expense',
            'menu',
        ]);
    });

    it('saltea los pasos sin elemento en pantalla', () => {
        const root = fakeRoot([fakeElement('create-expense', shown)]);
        expect(dashboardTourSteps(root, VIEWPORT)).toHaveLength(1);
    });
});

describe('visibleTourElement', () => {
    it('elige el elemento visible entre varios con la misma marca', () => {
        const collapsed = fakeElement('balances', { left: 0, width: 0, height: 0 });
        const visible = fakeElement('balances', shown);
        expect(visibleTourElement('balances', fakeRoot([collapsed, visible]), VIEWPORT)).toBe(
            visible,
        );
    });

    it('ignora lo oculto con aria-hidden y lo que queda fuera de la pantalla', () => {
        const root = fakeRoot([
            fakeElement('balances', shown, { hidden: true }),
            fakeElement('menu', { left: -300, width: 280, height: 600 }),
        ]);
        expect(visibleTourElement('balances', root, VIEWPORT)).toBeNull();
        expect(visibleTourElement('menu', root, VIEWPORT)).toBeNull();
    });
});
