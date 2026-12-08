import { describe, expect, it } from 'vitest';
import { netOf, paidOutOf, partialsOfEntity, remainderOf } from './snapshot-totals';

describe('totales de un resumen con pago parcial', () => {
    const bucket = { egreso: 1000, ingreso: 300, remanente: 250.5 };

    it('lo pagado descuenta el remanente que quedó como gasto nuevo', () => {
        expect(paidOutOf(bucket)).toBe(749.5);
        expect(netOf(bucket)).toBe(-449.5);
        expect(remainderOf(bucket)).toBe(250.5);
    });

    it('un resumen viejo sin remanente queda igual', () => {
        expect(paidOutOf({ egreso: 100, ingreso: 0 })).toBe(100);
        expect(netOf({ egreso: 100, ingreso: 40 })).toBe(-60);
    });

    it('filtra los pagos parciales de una entidad', () => {
        const snapshot = { partials: [{ entity_id: 3 }, { entity_id: 4 }] };

        expect(partialsOfEntity(snapshot, '3')).toEqual([{ entity_id: 3 }]);
        expect(partialsOfEntity({}, 3)).toEqual([]);
    });
});
