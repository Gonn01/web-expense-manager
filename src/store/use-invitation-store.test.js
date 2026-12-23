import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ErrorCode } from '@/utils/error-codes';
import { InviteChoice } from '@/utils/entity-invitation';
import { isInvalidEmailError } from '@/utils/email';
import { createEntityOrInvite, useInvitationStore } from './use-invitation-store';

const store = () => useInvitationStore.getState();
const unknownEmail = Object.assign(new Error('no existe'), {
    code: ErrorCode.USER_EMAIL_NOT_FOUND,
});

beforeEach(() => {
    useInvitationStore.setState({ prompt: null, emailPrompt: null, share: null });
});

describe('useInvitationStore', () => {
    it('resuelve la pregunta con la opción elegida', async () => {
        const answer = store().ask({ email: 'ana@mail.com' });
        expect(store().prompt).toMatchObject({ email: 'ana@mail.com', allowCreate: true });

        store().answer(InviteChoice.INVITE);

        await expect(answer).resolves.toBe(InviteChoice.INVITE);
        expect(store().prompt).toBeNull();
    });

    it('cancela la pregunta anterior si se abre otra', async () => {
        const first = store().ask({ email: 'a@mail.com' });
        store().ask({ email: 'b@mail.com', allowCreate: false });

        await expect(first).resolves.toBe(InviteChoice.CANCEL);
        expect(store().prompt).toMatchObject({ email: 'b@mail.com', allowCreate: false });
    });

    it('devuelve el email nuevo sin espacios o null si se cancela', async () => {
        const changed = store().askEmail({ initialEmail: 'a@mail.com' });
        store().answerEmail('  b@mail.com ');
        await expect(changed).resolves.toBe('b@mail.com');

        const cancelled = store().askEmail();
        store().answerEmail(null);
        await expect(cancelled).resolves.toBeNull();
    });
});

describe('createEntityOrInvite', () => {
    it('con un email mal escrito no llama a la API ni pregunta si invitar', async () => {
        const create = vi.fn();

        const error = await createEntityOrInvite({
            name: 'Juan',
            email: 'juan@gmail',
            create,
        }).catch((err) => err);

        expect(isInvalidEmailError(error)).toBe(true);
        expect(create).not.toHaveBeenCalled();
        expect(store().prompt).toBeNull();
    });

    it('si la API responde VALIDATION_ERROR del email no pregunta si invitar', async () => {
        const create = vi.fn().mockRejectedValue(
            Object.assign(new Error('Datos inválidos'), {
                code: ErrorCode.VALIDATION_ERROR,
                details: { field: 'email' },
            }),
        );

        const error = await createEntityOrInvite({
            name: 'Ana',
            email: 'ana@mail.com',
            create,
        }).catch((err) => err);

        expect(isInvalidEmailError(error)).toBe(true);
        expect(create).toHaveBeenCalledTimes(1);
        expect(store().prompt).toBeNull();
    });

    it('crea directo si el email tiene cuenta', async () => {
        const create = vi.fn().mockResolvedValue({ id: 1 });

        await expect(
            createEntityOrInvite({ name: 'Ana', email: 'ana@mail.com', create }),
        ).resolves.toEqual({ id: 1 });
        expect(create).toHaveBeenCalledWith({ name: 'Ana', email: 'ana@mail.com' });
        expect(store().prompt).toBeNull();
    });

    it('invita y abre el modal para compartir el link', async () => {
        const create = vi
            .fn()
            .mockRejectedValueOnce(unknownEmail)
            .mockResolvedValueOnce({ id: 2, invitation_url: 'https://x/invitacion/t' });

        const result = createEntityOrInvite({ name: 'Ana', email: 'ana@mail.com', create });
        await vi.waitFor(() => expect(store().prompt).not.toBeNull());
        store().answer(InviteChoice.INVITE);

        await expect(result).resolves.toMatchObject({ id: 2 });
        expect(create).toHaveBeenLastCalledWith({
            name: 'Ana',
            email: 'ana@mail.com',
            invitar: true,
        });
        expect(store().share).toEqual({ email: 'ana@mail.com', url: 'https://x/invitacion/t' });
    });

    it('crea sin vincular si se elige esa opción', async () => {
        const create = vi.fn().mockRejectedValueOnce(unknownEmail).mockResolvedValueOnce({ id: 3 });

        const result = createEntityOrInvite({ name: 'Ana', email: 'ana@mail.com', create });
        await vi.waitFor(() => expect(store().prompt).not.toBeNull());
        store().answer(InviteChoice.CREATE);

        await expect(result).resolves.toEqual({ id: 3 });
        expect(create).toHaveBeenLastCalledWith({ name: 'Ana' });
        expect(store().share).toBeNull();
    });

    it('no crea nada si se cancela', async () => {
        const create = vi.fn().mockRejectedValueOnce(unknownEmail);

        const result = createEntityOrInvite({ name: 'Ana', email: 'ana@mail.com', create });
        await vi.waitFor(() => expect(store().prompt).not.toBeNull());
        store().answer(InviteChoice.CANCEL);

        await expect(result).resolves.toBeNull();
        expect(create).toHaveBeenCalledTimes(1);
    });

    it('propaga los demás errores sin preguntar', async () => {
        const error = Object.assign(new Error('ya vinculada'), {
            code: ErrorCode.ENTITY_ALREADY_LINKED,
        });
        const create = vi.fn().mockRejectedValue(error);

        await expect(
            createEntityOrInvite({ name: 'Ana', email: 'ana@mail.com', create }),
        ).rejects.toBe(error);
        expect(store().prompt).toBeNull();
    });
});
