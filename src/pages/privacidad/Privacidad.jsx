import { t } from '@/i18n';
import PublicDocument from '@/components/PublicDocument.jsx';
import { PRIVACY_POLICY_UPDATED_AT, PRIVACY_SECTIONS } from './utils/privacy-sections.js';

export default function Privacidad() {
    return (
        <PublicDocument
            namespace="privacy"
            sections={PRIVACY_SECTIONS}
            updatedAt={PRIVACY_POLICY_UPDATED_AT}
            links={[
                { to: '/eliminar-cuenta', label: t('accountDeletion.link') },
                { to: '/terminos', label: t('terms.link') },
            ]}
        />
    );
}
