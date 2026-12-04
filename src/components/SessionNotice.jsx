import { useShallow } from 'zustand/react/shallow';
import Icon from '@/components/Icon';
import { useSettlementStore } from '@/store/use-settlement-store';
import { sessionMarkState, sessionNoticeLines } from '@/utils/session-notice';

export function currentSessionNoticeLines(gasto, action, options = {}) {
    if (!gasto) return [];
    return sessionNoticeLines(gasto, action, {
        ...sessionMarkState(useSettlementStore.getState(), gasto.id),
        ...options,
    });
}

export function useSessionNoticeLines(gasto, action, name) {
    const mark = useSettlementStore(useShallow((s) => sessionMarkState(s, gasto?.id)));
    return sessionNoticeLines(gasto, action, { ...mark, name });
}

export function SessionNoticeText({ lines }) {
    return lines.map((line) => (
        <span key={line} className="block mt-2">
            {line}
        </span>
    ));
}

export default function SessionNotice({ gasto, action, name }) {
    const lines = useSessionNoticeLines(gasto, action, name);
    if (!lines.length) return null;

    return (
        <div
            role="note"
            className="flex items-start gap-2 rounded-lg border border-sky-500/40 bg-sky-500/10 px-3 py-2 text-xs text-sky-700 dark:text-sky-300"
        >
            <Icon name="playlist_add_check" className="text-base shrink-0 mt-px" />
            <div>
                {lines.map((line) => (
                    <p key={line}>{line}</p>
                ))}
            </div>
        </div>
    );
}
