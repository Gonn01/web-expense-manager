import { t } from '@/i18n';
import PublicDocument from '../privacidad/components/PublicDocument';
import { TERMS_SECTIONS, TERMS_UPDATED_AT } from './terms-sections';

export default function Terminos() {
    return (
        <PublicDocument
            namespace="terms"
            sections={TERMS_SECTIONS}
            updatedAt={TERMS_UPDATED_AT}
            links={[
                { to: '/privacidad', label: t('privacy.title') },
                { to: '/eliminar-cuenta', label: t('accountDeletion.link') },
            ]}
        />
    );
}
