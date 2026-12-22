import GlobalSnackbar from '@/components/GlobalSnackbar';
import GlobalDialog from '@/components/GlobalDialog';
import InvitationDialogs from '@/components/invitations/InvitationDialogs';

export default function GlobalFeedback() {
    return (
        <>
            <GlobalSnackbar />
            <GlobalDialog />
            <InvitationDialogs />
        </>
    );
}
