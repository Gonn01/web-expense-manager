import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { fetchInvitation, register } from '@/services/api';
import { InvitationLink } from '../utils/invitation-link';

export function useRegisterData() {
    const { token } = useParams();
    const [invitation, setInvitation] = useState(() =>
        token ? { status: InvitationLink.LOADING } : null,
    );

    useEffect(() => {
        if (!token) return;
        let active = true;
        fetchInvitation(token)
            .then((data) => active && setInvitation({ status: InvitationLink.VALID, ...data }))
            .catch(() => active && setInvitation({ status: InvitationLink.INVALID }));
        return () => {
            active = false;
        };
    }, [token]);

    const registerUser = (data) => register(data);

    return { registerUser, invitation };
}
