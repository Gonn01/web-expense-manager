import { expect, test } from '@playwright/test';
import es from '../src/i18n/locales/es.json' with { type: 'json' };
import { createAccount, signInBrowser, skipOnboarding } from './support/api.js';

const submitLogin = async (page, email, password) => {
    await page.getByPlaceholder(es.common.eGJohnEmailCom).fill(email);
    await page.getByPlaceholder(es.auth.eGMypassword123).fill(password);
    await page.getByRole('button', { name: es.auth.signIn2 }).click();
};

test('inicia y cierra sesión con el token en una cookie HttpOnly', async ({ page }) => {
    const account = await createAccount('Login');
    await skipOnboarding(page, account);

    await page.goto('/login');
    await submitLogin(page, account.email, account.password);

    await expect(page).toHaveURL(/\/app\/dashboard$/);
    const stored = await page.evaluate(() => JSON.stringify(localStorage) + document.cookie);
    expect(stored).not.toContain('eyJ');
    const [cookie] = await page.context().cookies();
    expect(cookie).toMatchObject({ httpOnly: true, sameSite: 'Strict' });

    await page.reload();
    await expect(page).toHaveURL(/\/app\/dashboard$/);

    await page.getByRole('button', { name: es.common.signOut }).first().click();
    await page.getByRole('button', { name: es.common.signOut }).last().click();
    await expect(page).toHaveURL(/\/login$/);
    expect(await page.context().cookies()).toHaveLength(0);
});

test('bloquea el acceso después de varios intentos fallidos', async ({ page }) => {
    const account = await createAccount('Bloqueo');
    await skipOnboarding(page, account);
    await page.goto('/login');

    for (let attempt = 0; attempt < 5; attempt += 1) {
        await submitLogin(page, account.email, 'incorrecta');
        await expect(page.getByText(es.errors.codes.INVALID_CREDENTIALS.message)).toBeVisible();
    }

    await submitLogin(page, account.email, account.password);

    await expect(page.getByText(es.errors.codes.TOO_MANY_ATTEMPTS.message)).toBeVisible();
    await expect(page).toHaveURL(/\/login$/);
});

test('una pestaña no opera con la sesión de otra cuenta abierta en otra pestaña', async ({
    page,
}) => {
    const first = await createAccount('Primera');
    const second = await createAccount('Segunda');
    await skipOnboarding(page, first);
    await page.goto('/login');
    await submitLogin(page, first.email, first.password);
    await expect(page).toHaveURL(/\/app\/dashboard$/);

    await page.request.post('/api/auth/login', {
        headers: { 'X-Web-Client': '1' },
        data: { email: second.email, password: second.password },
    });
    await page.goto('/app/configuracion');

    await expect(page).toHaveURL(/\/login$/);
});

test('cerrar todas las sesiones invalida el token y vuelve al login', async ({ page }) => {
    const account = await createAccount('Sesiones');
    await signInBrowser(page, account);

    await page.goto('/app/configuracion');
    const revokeButtons = page.getByRole('button', { name: es.configuracion.revokeSessionsAction });
    await revokeButtons.first().click();
    await expect(page.getByText(es.configuracion.revokeSessionsConfirmMessage)).toBeVisible();
    await revokeButtons.last().click();

    await expect(page).toHaveURL(/\/login$/);
    await expect(account.get('/dashboard')).rejects.toThrow(/401/);
});
