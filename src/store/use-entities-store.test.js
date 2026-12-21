import axios, { AxiosError } from 'axios';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ErrorCode } from '@/utils/error-codes';

const calls = [];
let reply;

axios.defaults.adapter = async (config) => {
    calls.push({ key: `${config.method} ${config.url}`, body: JSON.parse(config.data ?? 'null') });
    const { status, body } = reply(JSON.parse(config.data ?? 'null'));
    const response = { data: body, status, statusText: '', headers: {}, config };
    if (status >= 400) throw new AxiosError('falló', 'ERR_BAD_RESPONSE', config, null, response);
    return response;
};

vi.stubGlobal('localStorage', {
    getItem: () => null,
    setItem: () => {},
    removeItem: () => {},
});

const { useEntitiesStore } = await import('@/store/use-entities-store');
const { useSnackbarStore } = await import('@/store/use-snackbar-store');
const { useDialogStore } = await import('@/store/use-dialog-store');
const { entityLinkFailedMessage, isEntityLinkError } = await import('@/utils/entity-link');
const { t } = await import('@/i18n');

const store = () => useEntitiesStore.getState();
const linkedTo = (email) => ({
    status: 201,
    body: { data: { id: 9, name: 'Banco', linked_user_email: email } },
});

beforeEach(() => {
    calls.length = 0;
    useEntitiesStore.setState({ entities: [] });
    useSnackbarStore.setState({ current: null });
    useDialogStore.setState({ current: null });
});

describe('crear una entidad con vínculo', () => {
    it('si el vínculo falla no agrega la entidad ni muestra el error global', async () => {
        reply = () => ({
            status: 400,
            body: {
                error: 'Ya tenés la entidad "Cuenta Beto" vinculada a ese usuario',
                code: ErrorCode.ENTITY_ALREADY_LINKED,
                details: { entity_name: 'Cuenta Beto' },
            },
        });

        const error = await store()
            .createEntity('Banco', 'sesion-1', 'beto@test.com')
            .catch((err) => err);

        expect(isEntityLinkError(error)).toBe(true);
        expect(entityLinkFailedMessage(error)).toBe(
            t('entity.linkFailedNotCreated', {
                reason: t('errors.codes.ENTITY_ALREADY_LINKED.message', {
                    name: 'Cuenta Beto',
                }).replace(/\.$/, ''),
            }),
        );
        expect(store().entities).toEqual([]);
        expect(useSnackbarStore.getState().current).toBeNull();
        expect(useDialogStore.getState().current).toBeNull();
        expect(calls).toEqual([
            { key: 'post /entidades-financieras', body: { name: 'Banco', email: 'beto@test.com' } },
        ]);
    });

    it('crear sin vincular no manda el email', async () => {
        reply = () => ({
            status: 201,
            body: { data: { id: 9, name: 'Banco', linked_user_id: null } },
        });

        await store().createEntity('Banco', 'sesion-1');

        expect(calls[0].body).toEqual({ name: 'Banco' });
        expect(store().entities.map((e) => e.id)).toEqual([9]);
    });

    it('después de un fallo se puede vincular con otro usuario', async () => {
        reply = (body) =>
            body.email === 'nadie@test.com'
                ? {
                      status: 404,
                      body: { error: 'No existe', code: ErrorCode.USER_EMAIL_NOT_FOUND },
                  }
                : linkedTo(body.email);

        await store()
            .createEntity('Banco', 'sesion-1', 'nadie@test.com')
            .catch(() => {});
        const created = await store().createEntity('Banco', 'sesion-1', 'carla@test.com');

        expect(created.linked_user_email).toBe('carla@test.com');
        expect(store().entities).toHaveLength(1);
    });

    it('un error que no es del vínculo sigue mostrándose de forma global', async () => {
        reply = () => ({ status: 500, body: { error: 'Error en el servidor' } });

        const error = await store()
            .createEntity('Banco', 'sesion-1', 'beto@test.com')
            .catch((err) => err);

        expect(isEntityLinkError(error)).toBe(false);
        expect(store().entities).toEqual([]);
        expect(
            useSnackbarStore.getState().current ?? useDialogStore.getState().current,
        ).toBeTruthy();
    });
});
