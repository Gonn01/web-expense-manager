import InviteUnknownEmailDialog from './InviteUnknownEmailDialog';
import InvitationEmailDialog from './InvitationEmailDialog';
import ShareInvitationModal from './ShareInvitationModal';

export default function InvitationDialogs() {
    return (
        <>
            <InviteUnknownEmailDialog />
            <InvitationEmailDialog />
            <ShareInvitationModal />
        </>
    );
}
