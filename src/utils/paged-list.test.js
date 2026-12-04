import { describe, expect, it } from 'vitest';
import { appendPage } from '@/utils/paged-list';

describe('appendPage', () => {
    it('agrega la página siguiente sin repetir elementos ya cargados', () => {
        const items = [{ id: 1 }, { id: 2 }];

        expect(appendPage(items, [{ id: '2' }, { id: 3 }])).toEqual([
            { id: 1 },
            { id: 2 },
            { id: 3 },
        ]);
    });
});
