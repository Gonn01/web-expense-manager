export const PRIVACY_POLICY_UPDATED_AT = new Date(2026, 11, 22);

export const PRIVACY_SECTIONS = [
    {
        id: 'data',
        items: ['account', 'finances', 'preferences', 'notifications', 'password', 'invitations'],
    },
    { id: 'use', items: ['service', 'shared', 'account', 'noAds'] },
    {
        id: 'sharing',
        items: ['people', 'firebase', 'pusher', 'push', 'analytics', 'hosting', 'rates'],
    },
    { id: 'device', items: ['web', 'app', 'logout', 'noTracking'] },
    { id: 'security', items: ['https', 'isolation', 'session', 'attempts'] },
    { id: 'retention', items: ['logical', 'shared', 'invitations', 'account'] },
    { id: 'rights', items: ['access', 'request', 'law', 'invited', 'authority'] },
    { id: 'changes', items: ['update'] },
];
