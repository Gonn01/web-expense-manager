import i18n, { getActiveLanguage, t } from '@/i18n';
import { ExpenseType } from '@/utils/enums';

export const CsvStatus = Object.freeze({
    PAID: 'paid',
    MARKED: 'marked',
    PENDING: 'pending',
});

const BOM = '\uFEFF';
const EOL = '\r\n';
const NEEDS_QUOTES = /[";,\r\n]/;

const isSpanish = (language) =>
    String(language ?? '')
        .toLowerCase()
        .startsWith('es');

function escapeCell(value) {
    const text = String(value ?? '');
    return NEEDS_QUOTES.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

function formatCsvAmount(value, spanish) {
    const fixed = (Math.round(Number(value ?? 0) * 100) / 100).toFixed(2);
    const normalized = fixed === '-0.00' ? '0.00' : fixed;
    return spanish ? normalized.replace('.', ',') : normalized;
}

export function buildSummaryCsv(rows = [], { language = getActiveLanguage() } = {}) {
    const spanish = isSpanish(language);
    const sep = spanish ? ';' : ',';
    const tr = i18n.getFixedT(spanish ? 'es' : 'en');
    const withEntity = rows.some((r) => r.entity != null);
    const line = (cells) => (withEntity ? cells : cells.slice(1)).join(sep);
    const text = (cells) => line(cells.map(escapeCell));
    const statusLabel = {
        [CsvStatus.PAID]: tr('csv.paid'),
        [CsvStatus.MARKED]: tr('csv.marked'),
        [CsvStatus.PENDING]: tr('csv.pending'),
    };

    const out = [
        text([
            tr('csv.entity'),
            tr('csv.name'),
            tr('csv.type'),
            tr('csv.currency'),
            tr('csv.amount'),
            tr('csv.quota'),
            tr('csv.postponed'),
            tr('csv.status'),
        ]),
    ];

    const totals = new Map();
    for (const r of rows) {
        const currency = r.currency ?? '';
        if (!totals.has(currency)) totals.set(currency, 0);
        if (!r.postponed) {
            const amount = Number(r.amount ?? 0);
            totals.set(currency, totals.get(currency) + (r.isIncome ? amount : -amount));
        }
        out.push(
            line([
                escapeCell(r.entity),
                escapeCell(r.name),
                escapeCell(r.isIncome ? tr('csv.income') : tr('csv.expense')),
                escapeCell(currency),
                formatCsvAmount(r.amount, spanish),
                escapeCell(r.quota),
                escapeCell(r.postponed ? tr('csv.yes') : tr('csv.no')),
                escapeCell(statusLabel[r.status] ?? statusLabel[CsvStatus.PENDING]),
            ]),
        );
    }

    if (totals.size) {
        out.push('');
        for (const [currency, total] of totals) {
            out.push(
                line([
                    '',
                    escapeCell(tr('csv.total')),
                    '',
                    escapeCell(currency),
                    formatCsvAmount(total, spanish),
                    '',
                    '',
                    '',
                ]),
            );
        }
    }

    return BOM + out.join(EOL) + EOL;
}

export function csvRowsFromActiveItems(items = [], isPaid = () => false) {
    return items.map((it) => {
        const marked = !it.is_postponed && isPaid(it);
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
            status: marked ? CsvStatus.MARKED : CsvStatus.PENDING,
        };
    });
}

export function csvRowsFromGroups(
    groups = [],
    { isPaid = () => false, includePostponed = false } = {},
) {
    return groups.flatMap((g) =>
        csvRowsFromActiveItems(
            g.items.filter((it) => includePostponed || !it.is_postponed),
            isPaid,
        ).map((r) => ({ entity: g.name, ...r })),
    );
}

export function groupsCsvFileLabel(groups = []) {
    return groups.length === 1 ? groups[0].name : 'dashboard';
}

const SETTLEMENT_STATUS = {
    aprobado: CsvStatus.PAID,
    pagado: CsvStatus.PAID,
    pendiente: CsvStatus.MARKED,
    reversion_pendiente: CsvStatus.MARKED,
};

export function csvRowsFromSettlementItems(items = []) {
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
            status: it.payment_status
                ? (SETTLEMENT_STATUS[it.payment_status] ?? CsvStatus.PENDING)
                : CsvStatus.PAID,
        };
    });
}

export function summaryCsvFileName(entityName, date = new Date()) {
    const slug =
        String(entityName ?? '')
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '_')
            .replace(/^_+|_+$/g, '') || 'entidad';
    const pad = (v) => String(v).padStart(2, '0');
    const day = `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
    return `resumen_${slug}_${day}.csv`;
}

export function downloadCsv(csv, fileName) {
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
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
