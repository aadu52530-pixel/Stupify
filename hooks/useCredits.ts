
import { useState, useEffect, useCallback } from 'react';

const CREDITS_KEY = 'stupify_credits';
const LAST_VISIT_KEY = 'stupify_last_visit';
const DAILY_CREDITS = 30;
export const EDIT_COST = 6;

export const useCredits = () => {
    const [credits, setCredits] = useState<number>(DAILY_CREDITS);

    useEffect(() => {
        const today = new Date().toLocaleDateString();
        const lastVisit = localStorage.getItem(LAST_VISIT_KEY);

        if (lastVisit === today) {
            const storedCredits = localStorage.getItem(CREDITS_KEY);
            setCredits(storedCredits ? parseInt(storedCredits, 10) : DAILY_CREDITS);
        } else {
            localStorage.setItem(LAST_VISIT_KEY, today);
            localStorage.setItem(CREDITS_KEY, String(DAILY_CREDITS));
            setCredits(DAILY_CREDITS);
        }
    }, []);

    const updateCredits = (newCredits: number) => {
        setCredits(newCredits);
        localStorage.setItem(CREDITS_KEY, String(newCredits));
    };

    const spendCredits = useCallback((amount: number): boolean => {
        if (credits >= amount) {
            updateCredits(credits - amount);
            return true;
        }
        return false;
    }, [credits]);

    const addCredits = useCallback((amount: number) => {
        updateCredits(credits + amount);
    }, [credits]);

    return { credits, spendCredits, addCredits, EDIT_COST };
};
