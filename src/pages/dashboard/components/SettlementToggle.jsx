import { useState } from 'react';
import Icon from '@/components/Icon';
import InfoTooltip from '@/components/InfoTooltip';
import { useSettlementStore } from '@/store/use-settlement-store';
import { t } from '@/i18n';

export default function SettlementToggle() {
    const active = useSettlementStore((s) => s.active);
    const startSession = useSettlementStore((s) => s.startSession);
    const [starting, setStarting] = useState(false);

    if (active) return null;

    return (
        <div data-tour="settlement" className="flex items-center gap-1.5">
            <button
                onClick={async () => {
                    setStarting(true);
                    try {
                        await startSession();
                    } finally {
                        setStarting(false);
                    }
                }}
                disabled={starting}
                className="relative cursor-pointer flex items-center h-11 px-4 sm:px-5 rounded-lg border border-black/10 dark:border-white/15 text-slate-700 dark:text-slate-200 font-bold hover:bg-black/5 dark:hover:bg-white/10 transition-colors disabled:opacity-60 disabled:cursor-wait"
            >
                <span className={`flex items-center ${starting ? 'invisible' : ''}`}>
                    <Icon name="playlist_add_check" className="mr-2" />
                    {t('common.settle')}
                </span>
                {starting && (
                    <span className="absolute inset-0 flex items-center justify-center">
                        <span className="w-5 h-5 border-2 border-current/30 border-t-current rounded-full animate-spin" />
                    </span>
                )}
            </button>
            <InfoTooltip align="end" text={t('settlement.modeInfo')} />
        </div>
    );
}
