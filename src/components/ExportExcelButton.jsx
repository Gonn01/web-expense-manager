import Icon from '@/components/Icon';
import { useSnackbarStore } from '@/store/use-snackbar-store';
import {
    buildSummarySheet,
    downloadBlob,
    summaryFileName,
    summaryXlsxBlob,
} from '@/utils/summary-xlsx';
import { ACTION_BUTTON_CLASS, ACTION_BUTTON_SIZES } from '@/utils/action-button-styles';
import { t } from '@/i18n';

export async function exportSummaryExcel(fileLabel, rows) {
    try {
        const blob = await summaryXlsxBlob(buildSummarySheet(rows));
        downloadBlob(blob, summaryFileName(fileLabel));
    } catch (err) {
        console.error('Error exportando Excel', err);
        useSnackbarStore.getState().show(t('export.exportFailed'), 'error');
    }
}

export default function ExportExcelButton({
    fileLabel,
    getRows,
    label = t('export.exportExcel'),
    title = t('export.exportExcelTitle'),
    size = 'md',
}) {
    const s = ACTION_BUTTON_SIZES[size] ?? ACTION_BUTTON_SIZES.md;

    return (
        <button
            type="button"
            onClick={() => exportSummaryExcel(fileLabel, getRows())}
            title={title}
            aria-label={title}
            className={`${ACTION_BUTTON_CLASS} ${s.button}`}
        >
            <Icon name="download" className={s.icon} />
            {label}
        </button>
    );
}
