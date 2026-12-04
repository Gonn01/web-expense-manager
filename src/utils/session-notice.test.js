import { describe, it, expect } from 'vitest';
import { sessionNoticeLines } from './session-notice';

const egreso = { id: 1, type: 'EGRESO', is_postponed: false };

describe('sessionNoticeLines', () => {
    it('no avisa si el gasto no está marcado ni postergado', () => {
        expect(sessionNoticeLines(egreso, 'edit', { marked: false, active: true })).toEqual([]);
    });

    it('un egreso marcado figura como pagado y un ingreso como cobrado', () => {
        expect(sessionNoticeLines(egreso, 'delete', { marked: true, active: true })[0]).toContain(
            'marcado como pagado',
        );
        expect(
            sessionNoticeLines({ ...egreso, type: 'INGRESO' }, 'delete', {
                marked: true,
                active: true,
            })[0],
        ).toContain('marcado como cobrado');
    });

    it('al compartir un gasto marcado avisa que el pago queda pendiente de la otra persona', () => {
        const [, consecuencia] = sessionNoticeLines(egreso, 'share', {
            marked: true,
            active: true,
            name: 'Beto',
        });
        expect(consecuencia).toContain('hasta que Beto acepte el gasto');
    });

    it('cada acción explica qué pasa con la marca', () => {
        const textos = ['edit', 'delete', 'pause', 'revert', 'share', 'transfer'].map(
            (action) => sessionNoticeLines(egreso, action, { marked: true, active: true })[1],
        );
        expect(new Set(textos).size).toBe(6);
    });

    it('un gasto postergado avisa con o sin sesión abierta, y aclara qué pasa con la postergación', () => {
        const postergado = { ...egreso, is_postponed: true };
        expect(sessionNoticeLines(postergado, 'revert', { marked: false, active: true })).toEqual([
            'Este gasto está postergado en la sesión de «Hacer cuentas» actual.',
            'Esta acción no le quita la postergación.',
        ]);
        expect(sessionNoticeLines(postergado, 'delete', { marked: false, active: false })).toEqual([
            'Este gasto está postergado: queda fuera de la próxima sesión de «Hacer cuentas».',
            'Si lo restaurás, vuelve sin postergar.',
        ]);
        expect(sessionNoticeLines(postergado, 'pause', { marked: false, active: true })[1]).toBe(
            'Pausarlo le quita la postergación: al reanudarlo vuelve sin postergar.',
        );
    });
});
