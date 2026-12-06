import { useEffect, useState } from 'react';
import { fetchExchangeRates } from '@/services/api-bcra';

const CACHE_DURATION_MS = 5 * 60 * 1000;
let _cache = null;
let _cacheTime = null;
let _inFlight = null;

const isFresh = () => _cache && _cacheTime && Date.now() - _cacheTime < CACHE_DURATION_MS;

function requestRates() {
    if (!_inFlight) {
        _inFlight = fetchExchangeRates()
            .then((parsed) => {
                _cache = parsed;
                _cacheTime = Date.now();
                return parsed;
            })
            .finally(() => {
                _inFlight = null;
            });
    }
    return _inFlight;
}

export function useExchangeRates() {
    const [rates, setRates] = useState(_cache);
    const [loading, setLoading] = useState(!_cache);

    useEffect(() => {
        if (isFresh()) {
            setRates(_cache);
            setLoading(false);
            return;
        }

        let alive = true;
        setLoading(true);
        requestRates()
            .then((parsed) => {
                if (alive) setRates(parsed);
            })
            .catch((err) => console.error('Error fetching exchange rates:', err))
            .finally(() => {
                if (alive) setLoading(false);
            });

        return () => {
            alive = false;
        };
    }, []);

    return { rates, loading };
}
