import { t } from '@/i18n';

const MARKED_CONSEQUENCE = {
    edit: 'sessionNotice.markedEdit',
    delete: 'sessionNotice.markedDelete',
    revert: 'sessionNotice.markedRevert',
    share: 'sessionNotice.markedShare',
    transfer: 'sessionNotice.markedTransfer',
};

export function sessionNoticeLines(gasto, action, { marked, active, name } = {}) {
    if (!gasto) return [];
    if (marked) {
        const state =
            gasto.type === 'INGRESO' ? 'sessionNotice.markedCollected' : 'sessionNotice.markedPaid';
        return [t(state), t(MARKED_CONSEQUENCE[action], { name: name ?? t('people.otherPerson') })];
    }
    if (gasto.is_postponed) {
        const state = active ? 'sessionNotice.postponedCurrent' : 'sessionNotice.postponedNext';
        return action === 'delete' ? [t(state)] : [t(state), t('sessionNotice.postponedKept')];
    }
    return [];
}

export function sessionMarkState(state, gastoId) {
    return {
        marked: Boolean(state.checkedExpenses[String(gastoId)]),
        active: state.active,
    };
}
