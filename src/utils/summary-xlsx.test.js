import { describe, expect, it } from 'vitest';
import {
    AMOUNT_FORMAT,
    buildSummarySheet,
    groupsSummaryFileLabel,
    summaryFileName,
    summaryRowsFromActiveItems,
    summaryRowsFromGroups,
    summaryRowsFromSettlementItems,
    summaryXlsxBlob,
} from './summary-xlsx';

const row = (overrides) => ({
    name: 'Cena',
    isIncome: false,
    currency: 'ARS',
    amount: 1234.56,
    quota: '3/12',
    postponed: false,
    ...overrides,
});

const plain = (cell) => (cell && typeof cell === 'object' ? cell.value : cell);
const values = (sheet) => sheet.data.map((cells) => cells.map(plain));

describe('buildSummarySheet', () => {
    it('cada dato va en su propia celda, con encabezados en español', () => {
        const sheet = buildSummarySheet([row()], { language: 'es' });
        expect(values(sheet).slice(0, 2)).toEqual([
            ['Nombre', 'Tipo', 'Moneda', 'Monto de la cuota', 'Cuota'],
            ['Cena', 'Egreso', 'ARS', 1234.56, '3/12'],
        ]);
        expect(sheet.sheet).toBe('Resumen');
        expect(sheet.columns).toHaveLength(5);
        expect(sheet.stickyRowsCount).toBe(1);
    });

    it('en inglés traduce encabezados y valores', () => {
        const sheet = buildSummarySheet([row({ isIncome: true, postponed: true })], {
            language: 'en',
        });
        expect(values(sheet).slice(0, 2)).toEqual([
            ['Name', 'Type', 'Currency', 'Installment amount', 'Installment'],
            ['Cena', 'Income', 'ARS', 1234.56, '3/12'],
        ]);
        expect(sheet.sheet).toBe('Summary');
    });

    it('el monto es un número con formato, no texto, sea cual sea el idioma', () => {
        for (const language of ['es', 'en']) {
            const amount = buildSummarySheet([row({ amount: 1234567.555 })], { language })
                .data[1][3];
            expect(amount).toEqual({ value: 1234567.56, type: Number, format: AMOUNT_FORMAT });
        }
    });

    it('guarda los nombres tal cual, sin comillas ni escapes', () => {
        const names = ['Cena "Juan"', 'Luz; gas', 'Uno, dos', 'Línea\nnueva'];
        const sheet = buildSummarySheet(
            names.map((name) => row({ name })),
            { language: 'es' },
        );
        expect(
            values(sheet)
                .slice(1, 1 + names.length)
                .map((cells) => cells[0]),
        ).toEqual(names);
    });

    it('agrega una fila vacía y un total neto por moneda sin postergados', () => {
        const sheet = buildSummarySheet(
            [
                row({ amount: 100 }),
                row({ amount: 50, isIncome: true }),
                row({ amount: 999, postponed: true }),
                row({ currency: 'USD', amount: 10.5 }),
            ],
            { language: 'es' },
        );
        expect(values(sheet).slice(5)).toEqual([
            [null, null, null, null, null],
            ['Total', null, 'ARS', -50, null],
            ['Total', null, 'USD', -10.5, null],
        ]);
        expect(sheet.data[6][3]).toMatchObject({ fontWeight: 'bold', format: AMOUNT_FORMAT });
    });

    it('sin filas deja solo el encabezado', () => {
        expect(buildSummarySheet([], { language: 'es' }).data).toHaveLength(1);
    });
});

describe('columna Entidad', () => {
    it('aparece primero solo si las filas traen entidad', () => {
        const con = values(
            buildSummarySheet([row({ entity: 'Galería; Jardín' })], { language: 'es' }),
        );
        expect(con[0][0]).toBe('Entidad');
        expect(con[1]).toEqual(['Galería; Jardín', 'Cena', 'Egreso', 'ARS', 1234.56, '3/12']);
        expect(con[3]).toEqual([null, 'Total', null, 'ARS', -1234.56, null]);

        expect(values(buildSummarySheet([row()], { language: 'en' }))[0][0]).toBe('Name');
    });

    it('las filas del historial llevan la entidad', () => {
        const [r] = summaryRowsFromSettlementItems([
            { name: 'Notebook', entity_name: 'Galeria Jardin', type: 'EGRESO', currency: 'ARS' },
        ]);
        expect(r.entity).toBe('Galeria Jardin');
    });
});

describe('archivo xlsx', () => {
    it('genera un libro de Excel (zip) a partir de la hoja', async () => {
        const blob = await summaryXlsxBlob(buildSummarySheet([row()], { language: 'es' }));
        const bytes = new Uint8Array(await blob.arrayBuffer());
        expect(blob.size).toBeGreaterThan(0);
        expect([...bytes.slice(0, 2)]).toEqual([0x50, 0x4b]);
    });
});

describe('filas de entrada', () => {
    it('gastos activos: cuota, tipo y postergado', () => {
        const items = [
            {
                id: 1,
                name: 'Heladera',
                type: 'EGRESO',
                currency_type: 'ARS',
                amount_per_quota: 250,
                payed_quotas: 2,
                number_of_quotas: 12,
                fixed_expense: false,
                is_postponed: false,
            },
            {
                id: 2,
                name: 'Alquiler',
                type: 'INGRESO',
                currency_type: 'USD',
                amount_per_quota: 300,
                fixed_expense: true,
                is_postponed: true,
            },
        ];
        const [a, b] = summaryRowsFromActiveItems(items);
        expect(a).toMatchObject({ quota: '3/12', isIncome: false, postponed: false });
        expect(b).toMatchObject({ quota: '', isIncome: true, postponed: true });
    });

    it('cuenta cerrada: arma la cuota', () => {
        const rows = summaryRowsFromSettlementItems([
            {
                name: 'A',
                type: 'EGRESO',
                currency: 'ARS',
                amount_per_quota: 1,
                quota_number: 3,
                number_of_quotas: 12,
            },
            {
                name: 'B',
                type: 'EGRESO',
                currency: 'ARS',
                amount_per_quota: 1,
                payment_status: 'pendiente',
            },
            {
                name: 'C',
                type: 'EGRESO',
                currency: 'ARS',
                amount_per_quota: 1,
                payment_status: 'rechazado',
            },
        ]);
        expect(rows.map((r) => r.quota)).toEqual(['3/12', '', '']);
    });
});

describe('varias entidades', () => {
    const item = (id, extra) => ({
        id,
        name: `G${id}`,
        type: 'EGRESO',
        currency_type: 'ARS',
        amount_per_quota: 10,
        payed_quotas: 0,
        number_of_quotas: 3,
        fixed_expense: false,
        is_postponed: false,
        ...extra,
    });
    const groups = [
        { id: 1, name: 'Juan', items: [item(1), item(2, { is_postponed: true })] },
        { id: 2, name: 'Ana', items: [item(3)] },
    ];

    it('junta las entidades con su nombre y excluye postergados por defecto', () => {
        const rows = summaryRowsFromGroups(groups);
        expect(rows.map((r) => [r.entity, r.name])).toEqual([
            ['Juan', 'G1'],
            ['Ana', 'G3'],
        ]);
        expect(summaryRowsFromGroups(groups, { includePostponed: true })).toHaveLength(3);
    });

    it('nombra el archivo con la entidad si es una sola', () => {
        expect(groupsSummaryFileLabel([groups[0]])).toBe('Juan');
        expect(groupsSummaryFileLabel(groups)).toBe('dashboard');
    });
});

describe('summaryFileName', () => {
    it('quita acentos, espacios y caracteres raros, con extensión .xlsx', () => {
        expect(summaryFileName('José Pérez & Cía.', new Date(2026, 11, 4))).toBe(
            'resumen_jose_perez_cia_2026-12-04.xlsx',
        );
        expect(summaryFileName('', new Date(2026, 0, 9))).toBe('resumen_entidad_2026-01-09.xlsx');
    });
});
