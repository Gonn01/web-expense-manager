import { formatAmount } from '@/utils/format-money';
import { getIntlLocale } from '@/i18n';
import { t } from '@/i18n';
import { ExpenseType } from '@/utils/enums';

function shortDate(iso) {
    return new Date(iso).toLocaleDateString(getIntlLocale(), {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
    });
}

function itemLine(it) {
    const amount = `${formatAmount(it.amount_per_quota)} ${it.currency ?? ''}`.trim();

    let sub;
    if (it.fixed_expense) {
        sub = it.type === ExpenseType.INGRESO ? t('common.fixedIncome') : t('common.fixedExpense');
    } else if (it.quota_number) {
        sub = it.number_of_quotas
            ? t('share.installmentProgress', {
                  number: it.quota_number,
                  total: it.number_of_quotas,
              })
            : t('share.installmentNumber', { number: it.quota_number });
    } else {
        sub = it.type === ExpenseType.INGRESO ? t('common.collection') : t('common.payment');
    }

    return `• ${it.name}: ${amount} · ${sub}`;
}

function groupByCurrency(items) {
    const map = new Map();
    for (const it of items) {
        const cur = it.currency || 'S/M';
        if (!map.has(cur)) map.set(cur, []);
        map.get(cur).push(it);
    }
    return map;
}

const DIVIDER = '────────';

const sum = (arr) => arr.reduce((s, it) => s + Number(it.amount_per_quota ?? 0), 0);

function sectionText(title, items, totalLabel, cur) {
    return [title, ...items.map(itemLine), `${totalLabel} ${formatAmount(sum(items))} ${cur}`].join(
        '\n',
    );
}

export function buildSettlementEntityText(entityName, items = []) {
    const blocks = [`*${entityName}*`];

    for (const [cur, curItems] of groupByCurrency(items)) {
        const egresos = curItems.filter((i) => i.type !== ExpenseType.INGRESO);
        const ingresos = curItems.filter((i) => i.type === ExpenseType.INGRESO);

        if (egresos.length) {
            blocks.push(
                sectionText(t('share.paid', { currency: cur }), egresos, t('share.totalPaid'), cur),
            );
        }
        if (ingresos.length) {
            blocks.push(
                sectionText(
                    t('share.collected', { currency: cur }),
                    ingresos,
                    t('share.totalCollected'),
                    cur,
                ),
            );
        }
    }

    return blocks.join('\n\n');
}

export function buildSettlementSnapshotText(snapshot, monthLabelText) {
    const items = Array.isArray(snapshot?.items) ? snapshot.items : [];
    const totals = snapshot?.totals ?? {};

    let header = t('share.settlementOf', { month: monthLabelText });
    if (snapshot?.started_at && snapshot?.finished_at) {
        header += `\n_${shortDate(snapshot.started_at)} → ${shortDate(snapshot.finished_at)}_`;
    }
    const blocks = [header];

    const groups = new Map();
    for (const it of items) {
        const key = it.entity_name ?? t('common.noEntity');
        if (!groups.has(key)) groups.set(key, []);
        groups.get(key).push(it);
    }
    const entityTexts = [...groups].map(([name, its]) => buildSettlementEntityText(name, its));
    blocks.push(DIVIDER);
    blocks.push(entityTexts.join(`\n\n${DIVIDER}\n\n`));
    blocks.push(DIVIDER);

    const byCurrency = totals.byCurrency ?? {};
    if (Object.keys(byCurrency).length) {
        const lines = Object.entries(byCurrency).map(([cur, b]) => {
            const net = Number(b.ingreso ?? 0) - Number(b.egreso ?? 0);
            return `• ${t('share.currencyLine', { currency: cur, paid: formatAmount(b.egreso), collected: formatAmount(b.ingreso), net: formatAmount(net) })}`;
        });
        blocks.push([t('share.monthTotals'), ...lines].join('\n'));
    }
    blocks.push(
        `_${t('share.itemsEntities', { items: totals.items ?? items.length, entities: totals.entities ?? groups.size })}_`,
    );

    return blocks.join('\n\n');
}
