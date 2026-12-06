import { t } from '@/i18n';
import PublicDocument from '@/components/PublicDocument.jsx';
import {
    ACCOUNT_DELETION_SECTIONS,
    ACCOUNT_DELETION_UPDATED_AT,
} from './utils/account-deletion-sections.js';

export default function EliminarCuenta() {
    return (
        <PublicDocument
            namespace="accountDeletion"
            sections={ACCOUNT_DELETION_SECTIONS}
            updatedAt={ACCOUNT_DELETION_UPDATED_AT}
            links={[{ to: '/privacidad', label: t('privacy.title') }]}
        />
    );
}
