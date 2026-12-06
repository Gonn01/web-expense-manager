import { register } from '@/services/api';

export function useRegisterData() {
    const registerUser = (data) => register(data);

    return { registerUser };
}
