import { t } from '@/i18n';
import PublicDocument from '../privacidad/components/PublicDocument';
import {
    ACCOUNT_DELETION_SECTIONS,
    ACCOUNT_DELETION_UPDATED_AT,
} from './account-deletion-sections';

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
