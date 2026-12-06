import { describe, expect, it } from 'vitest';
import { applySalaryRaise } from './apply-salary-raise';

describe('applySalaryRaise', () => {
    it('aplica el porcentaje y redondea a dos decimales', () => {
        expect(applySalaryRaise(1000, 10)).toBe(1100);
        expect(applySalaryRaise(333.33, 3.5)).toBe(345);
    });

    it('un descuento mayor al 100% deja el sueldo en cero', () => {
        expect(applySalaryRaise(1000, -150)).toBe(0);
    });
});
