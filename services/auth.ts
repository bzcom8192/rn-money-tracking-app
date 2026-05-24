import * as SecureStore from 'expo-secure-store';

import { MoneyUser } from '@/types';

const SESSION_USER_KEY = 'money-tracking-user';

let cachedUser: MoneyUser | null = null;

export async function getSessionUser(): Promise<MoneyUser | null> {
    if (cachedUser) {
        return cachedUser;
    }

    const storedUser = await SecureStore.getItemAsync(SESSION_USER_KEY);
    if (!storedUser) {
        return null;
    }

    try {
        cachedUser = JSON.parse(storedUser) as MoneyUser;
        return cachedUser;
    } catch {
        await SecureStore.deleteItemAsync(SESSION_USER_KEY);
        cachedUser = null;
        return null;
    }
}

export async function setSessionUser(user: MoneyUser): Promise<void> {
    cachedUser = user;
    await SecureStore.setItemAsync(SESSION_USER_KEY, JSON.stringify(user));
}

export async function clearSessionUser(): Promise<void> {
    cachedUser = null;
    await SecureStore.deleteItemAsync(SESSION_USER_KEY);
}

export function formatUserDisplayName(user: MoneyUser | null): string {
    if (!user) {
        return 'ผู้ใช้งาน';
    }

    const fullName = `${user.fname ?? ''} ${user.lname ?? ''}`.trim();
    return fullName || user.username || 'ผู้ใช้งาน';
}