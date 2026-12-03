import { expect, test } from '@playwright/test';
import { createAccount, createEntity, createExpense, signInBrowser } from './support/api.js';

const LONG_ENTITY = 'Banco Internacional de Crédito y Financiamiento Cooperativo del Litoral';
const LONG_EXPENSE = 'Compra de electrodomésticos y muebles para el departamento nuevo de Palermo';
const HUGE_AMOUNT = 987654321.99;

const VIEWPORTS = [
    { name: 'celular angosto', width: 360, height: 640 },
    { name: 'celular girado', width: 640, height: 360 },
    { name: 'escritorio', width: 1280, height: 800 },
];

async function findOverflow(page) {
    return page.evaluate(() => {
        const root = document.documentElement;
        const viewport = root.clientWidth;
        const offenders = [];
        for (const element of document.body.querySelectorAll('*')) {
            const rect = element.getBoundingClientRect();
            if (rect.width === 0 || rect.height === 0) continue;
            if (rect.right <= viewport + 1) continue;
            let clipped = false;
            for (let parent = element.parentElement; parent; parent = parent.parentElement) {
                const overflowX = getComputedStyle(parent).overflowX;
                if (
                    overflowX !== 'visible' &&
                    parent.getBoundingClientRect().right <= viewport + 1
                ) {
                    clipped = true;
                    break;
                }
            }
            if (clipped) continue;
            const label = `${element.tagName.toLowerCase()}.${String(element.className).slice(0, 60)}`;
            offenders.push(`${label} → right=${Math.round(rect.right)} (viewport ${viewport})`);
        }
        return {
            pageScroll: root.scrollWidth > viewport + 1,
            scrollWidth: root.scrollWidth,
            offenders: offenders.slice(0, 10),
        };
    });
}

async function expectNoOverflow(page, where) {
    await page.waitForLoadState('networkidle');
    const result = await findOverflow(page);
    expect(
        result.pageScroll || result.offenders.length > 0 ? result : null,
        `overflow horizontal en ${where}`,
    ).toBeNull();
}

for (const viewport of VIEWPORTS) {
    test.describe(`sin overflow — ${viewport.name}`, () => {
        test.use({ viewport: { width: viewport.width, height: viewport.height } });

        test('pantallas públicas', async ({ page }) => {
            for (const path of [
                '/login',
                '/register',
                '/forgot-password',
                '/terminos',
                '/privacidad',
            ]) {
                await page.goto(path);
                await expectNoOverflow(page, path);
            }
        });

        test('pantallas de la app con textos largos y montos grandes', async ({ page }) => {
            const account = await createAccount('Overflow');
            const entity = await createEntity(account, LONG_ENTITY);
            const expense = await createExpense(account, entity.id, {
                name: LONG_EXPENSE,
                amount: HUGE_AMOUNT,
                number_of_quotas: 12,
            });
            await createExpense(account, entity.id, {
                name: 'Sueldo',
                amount: HUGE_AMOUNT,
                number_of_quotas: 1,
                type: 'INGRESO',
                currency_type: 'USD',
            });
            await signInBrowser(page, account);

            const paths = [
                '/app/dashboard',
                '/app/entidades',
                `/app/entidades/${entity.id}`,
                `/app/gastos/${expense.id}`,
                '/app/settlement',
                '/app/compartidos',
                '/app/notificaciones',
                '/app/configuracion',
            ];
            for (const path of paths) {
                await page.goto(path);
                await expect(page.locator('main, #root').first()).toBeVisible();
                await expectNoOverflow(page, path);
            }
        });
    });
}
