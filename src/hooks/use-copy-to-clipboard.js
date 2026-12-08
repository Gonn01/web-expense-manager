import { useState } from 'react';
import { useSnackbarStore } from '@/store/use-snackbar-store';
import { t } from '@/i18n';

export function useCopyToClipboard(getText, onCopied) {
    const [copied, setCopied] = useState(false);

    const copy = async () => {
        try {
            await navigator.clipboard.writeText(getText());
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
            onCopied?.();
        } catch (err) {
            console.error('Error copiando al portapapeles', err);
            useSnackbarStore.getState().show(t('common.couldnTCopyToClipboard'), 'error');
        }
    };

    return { copied, copy };
}
