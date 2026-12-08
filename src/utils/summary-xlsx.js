import writeXlsxFile from 'write-excel-file/universal-single-thread';
import i18n, { getActiveLanguage, t } from '@/i18n';
import { ExpenseType } from '@/utils/enums';

export const AMOUNT_FORMAT = '#,##0.00';
const COLUMN_WIDTHS = [24, 32, 10, 9, 16, 9];

const roundAmount = (value) => {
    const rounded = Math.round(Number(value ?? 0) * 100) / 100;
    return Object.is(rounded, -0) ? 0 : rounded;
};

const amountCell = (value, bold = false) => ({
    value: roundAmount(value),
    type: Number,
    format: AMOUNT_FORMAT,
    ...(bold && { fontWeight: 'bold' }),
});

const textCell = (value, bold = false) => {
    const text = String(value ?? '');
    if (!text) return null;
    return bold ? { value: text, fontWeight: 'bold' } : text;
};

export function buildSummarySheet(rows = [], { language = getActiveLanguage() } = {}) {
    const tr = i18n.getFixedT(
        String(language ?? '')
            .toLowerCase()
            .startsWith('es')
            ? 'es'
            : 'en',
    );
    const withEntity = rows.some((r) => r.entity != null);
    const pick = (cells) => (withEntity ? cells : cells.slice(1));

    const data = [
        pick(
            [
                'export.entity',
                'export.name',
                'export.type',
                'export.currency',
                'export.amount',
                'export.quota',
            ].map((key) => textCell(tr(key), true)),
        ),
    ];

    const totals = new Map();
    for (const r of rows) {
        const currency = r.currency ?? '';
        if (!totals.has(currency)) totals.set(currency, 0);
        if (!r.postponed) {
            const amount = Number(r.amount ?? 0);
            totals.set(currency, totals.get(currency) + (r.isIncome ? amount : -amount));
        }
        data.push(
            pick([
                textCell(r.entity),
                textCell(r.name),
                textCell(r.isIncome ? tr('export.income') : tr('export.expense')),
                textCell(currency),
                amountCell(r.amount),
                textCell(r.quota),
            ]),
        );
    }

    if (totals.size) {
        data.push(pick(Array(COLUMN_WIDTHS.length).fill(null)));
        for (const [currency, total] of totals) {
            data.push(
                pick([
                    null,
                    textCell(tr('export.total'), true),
                    null,
                    textCell(currency, true),
                    amountCell(total, true),
                    null,
                ]),
            );
        }
    }

    return {
        data,
        sheet: tr('export.sheetName'),
        columns: pick(COLUMN_WIDTHS).map((width) => ({ width })),
        stickyRowsCount: 1,
    };
}

export function summaryRowsFromActiveItems(items = []) {
    return items.map((it) => {
        const total = Number(it.number_of_quotas ?? 0);
        const next = Number(it.payed_quotas ?? 0) + 1;
        const number = total > 0 ? Math.min(next, total) : next;
        return {
            name: it.name,
            isIncome: it.type === ExpenseType.INGRESO,
            currency: it.currency_type,
            amount: it.amount_per_quota,
            quota: it.fixed_expense ? '' : `${number}/${total}`,
            postponed: Boolean(it.is_postponed),
        };
    });
}

export function summaryRowsFromGroups(groups = [], { includePostponed = false } = {}) {
    return groups.flatMap((g) =>
        summaryRowsFromActiveItems(
            g.items.filter((it) => includePostponed || !it.is_postponed),
        ).map((r) => ({ entity: g.name, ...r })),
    );
}

export function groupsSummaryFileLabel(groups = []) {
    return groups.length === 1 ? groups[0].name : 'dashboard';
}

export function summaryRowsFromSettlementItems(items = []) {
    return items.map((it) => {
        const n = it.quota_number;
        let quota = '';
        if (!it.fixed_expense && n)
            quota = it.number_of_quotas ? `${n}/${it.number_of_quotas}` : `${n}`;
        return {
            entity: it.entity_name ?? t('common.noEntity'),
            name: it.name,
            isIncome: it.type === ExpenseType.INGRESO,
            currency: it.currency ?? '',
            amount: it.amount_per_quota,
            quota,
            postponed: false,
        };
    });
}

export function summaryFileName(entityName, date = new Date()) {
    const slug =
        String(entityName ?? '')
            .normalize('NFD')
            .replace(/[̀-ͯ]/g, '')
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '_')
            .replace(/^_+|_+$/g, '') || 'entidad';
    const pad = (v) => String(v).padStart(2, '0');
    const day = `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
    return `resumen_${slug}_${day}.xlsx`;
}

export function summaryXlsxBlob({ data, ...options }) {
    return writeXlsxFile(data, options).toBlob();
}

export function downloadBlob(blob, fileName) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 0);
}
