import Icon from '@/components/Icon';
import { useSnackbarStore } from '@/store/use-snackbar-store';
import { buildSummaryCsv, downloadCsv, summaryCsvFileName } from '@/utils/summary-csv';
import { ACTION_BUTTON_CLASS, ACTION_BUTTON_SIZES } from '@/utils/action-button-styles';
import { t } from '@/i18n';

export function exportSummaryCsv(fileLabel, rows) {
    try {
        downloadCsv(buildSummaryCsv(rows), summaryCsvFileName(fileLabel));
    } catch (err) {
        console.error('Error exportando CSV', err);
        useSnackbarStore.getState().show(t('csv.exportFailed'), 'error');
    }
}

export default function ExportCsvButton({
    fileLabel,
    getRows,
    label = t('csv.exportCsv'),
    title = t('csv.exportCsvTitle'),
    size = 'md',
}) {
    const s = ACTION_BUTTON_SIZES[size] ?? ACTION_BUTTON_SIZES.md;

    return (
        <button
            type="button"
            onClick={() => exportSummaryCsv(fileLabel, getRows())}
            title={title}
            aria-label={title}
            className={`${ACTION_BUTTON_CLASS} ${s.button}`}
        >
            <Icon name="download" className={s.icon} />
            {label}
        </button>
    );
}
