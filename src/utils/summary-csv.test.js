import { describe, expect, it } from 'vitest';
import {
    CsvStatus,
    buildSummaryCsv,
    csvRowsFromActiveItems,
    csvRowsFromGroups,
    groupsCsvFileLabel,
    csvRowsFromSettlementItems,
    summaryCsvFileName,
} from './summary-csv';

const row = (overrides) => ({
    name: 'Cena',
    isIncome: false,
    currency: 'ARS',
    amount: 1234.56,
    quota: '3/12',
    postponed: false,
    status: CsvStatus.PENDING,
    ...overrides,
});

const lines = (csv) => csv.replace(/^\uFEFF/, '').split('\r\n');

describe('buildSummaryCsv', () => {
    it('empieza con BOM UTF-8', () => {
        expect(buildSummaryCsv([row()], { language: 'es' }).charCodeAt(0)).toBe(0xfeff);
        expect(buildSummaryCsv([], { language: 'en' }).startsWith('\uFEFF')).toBe(true);
    });

    it('en español usa ";" y coma decimal, con textos en español', () => {
        const [header, first] = lines(buildSummaryCsv([row()], { language: 'es' }));
        expect(header).toBe('Nombre;Tipo;Moneda;Monto de la cuota;Cuota;Postergado;Estado');
        expect(first).toBe('Cena;Egreso;ARS;1234,56;3/12;No;Pendiente');
    });

    it('en inglés usa "," y punto decimal, con textos en inglés', () => {
        const csv = buildSummaryCsv(
            [row({ isIncome: true, postponed: true, status: CsvStatus.MARKED })],
            { language: 'en' },
        );
        const [header, first] = lines(csv);
        expect(header).toBe('Name,Type,Currency,Installment amount,Installment,Postponed,Status');
        expect(first).toBe('Cena,Income,ARS,1234.56,3/12,Yes,Marked');
    });

    it('no usa separador de miles ni símbolo de moneda', () => {
        const [, first] = lines(buildSummaryCsv([row({ amount: 1234567.5 })], { language: 'es' }));
        expect(first).toContain(';1234567,50;');
        expect(first).not.toContain('$');
    });

    it('entrecomilla y duplica comillas en nombres con caracteres especiales', () => {
        const names = ['Cena "Juan"', 'Luz; gas', 'Uno, dos', 'Línea\nnueva'];
        const csv = buildSummaryCsv(
            names.map((name) => row({ name })),
            { language: 'es' },
        );
        const body = csv.replace(/^\uFEFF/, '');
        expect(body).toContain('"Cena ""Juan""";Egreso');
        expect(body).toContain('"Luz; gas";Egreso');
        expect(body).toContain('"Uno, dos";Egreso');
        expect(body).toContain('"Línea\nnueva";Egreso');
        expect(lines(buildSummaryCsv([row({ name: 'Simple' })], { language: 'es' }))[1]).toMatch(
            /^Simple;/,
        );
    });

    it('agrega una línea vacía y un total neto por moneda sin postergados', () => {
        const csv = buildSummaryCsv(
            [
                row({ amount: 100 }),
                row({ amount: 50, isIncome: true }),
                row({ amount: 999, postponed: true }),
                row({ currency: 'USD', amount: 10.5, status: CsvStatus.PAID }),
            ],
            { language: 'es' },
        );
        const all = lines(csv);
        expect(all.slice(5)).toEqual(['', 'Total;;ARS;-50,00;;;', 'Total;;USD;-10,50;;;', '']);
    });
});

describe('columna Entidad', () => {
    it('aparece primero solo si las filas traen entidad', () => {
        const con = lines(
            buildSummaryCsv([row({ entity: 'Galería; Jardín' })], { language: 'es' }),
        );
        expect(con[0]).toBe('Entidad;Nombre;Tipo;Moneda;Monto de la cuota;Cuota;Postergado;Estado');
        expect(con[1]).toBe('"Galería; Jardín";Cena;Egreso;ARS;1234,56;3/12;No;Pendiente');
        expect(con[3]).toBe(';Total;;ARS;-1234,56;;;');

        const sin = lines(buildSummaryCsv([row()], { language: 'en' }));
        expect(sin[0].startsWith('Name,')).toBe(true);
    });

    it('las filas del historial llevan la entidad', () => {
        const [r] = csvRowsFromSettlementItems([
            { name: 'Notebook', entity_name: 'Galeria Jardin', type: 'EGRESO', currency: 'ARS' },
        ]);
        expect(r.entity).toBe('Galeria Jardin');
    });
});

describe('filas de entrada', () => {
    it('gastos activos: cuota y estado marcado como en "Copiar"', () => {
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
        const [a, b] = csvRowsFromActiveItems(items, (it) => it.id === 1);
        expect(a).toMatchObject({ quota: '3/12', status: CsvStatus.MARKED, isIncome: false });
        expect(b).toMatchObject({ quota: '', postponed: true, status: CsvStatus.PENDING });
        expect(csvRowsFromActiveItems(items)[0]).toMatchObject({
            quota: '3/12',
            status: CsvStatus.PENDING,
        });
    });

    it('cuenta cerrada: mapea el estado del pago', () => {
        const rows = csvRowsFromSettlementItems([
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
        expect(rows.map((r) => r.status)).toEqual([
            CsvStatus.PAID,
            CsvStatus.MARKED,
            CsvStatus.PENDING,
        ]);
        expect(rows[0].quota).toBe('3/12');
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
        const rows = csvRowsFromGroups(groups);
        expect(rows.map((r) => [r.entity, r.name])).toEqual([
            ['Juan', 'G1'],
            ['Ana', 'G3'],
        ]);
        expect(csvRowsFromGroups(groups, { includePostponed: true })).toHaveLength(3);
    });

    it('nombra el archivo con la entidad si es una sola', () => {
        expect(groupsCsvFileLabel([groups[0]])).toBe('Juan');
        expect(groupsCsvFileLabel(groups)).toBe('dashboard');
    });
});

describe('summaryCsvFileName', () => {
    it('quita acentos, espacios y caracteres raros', () => {
        expect(summaryCsvFileName('José Pérez & Cía.', new Date(2026, 11, 4))).toBe(
            'resumen_jose_perez_cia_2026-12-04.csv',
        );
        expect(summaryCsvFileName('', new Date(2026, 0, 9))).toBe('resumen_entidad_2026-01-09.csv');
    });
});
