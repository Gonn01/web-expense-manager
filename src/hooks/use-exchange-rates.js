import { useEffect, useState } from 'react';
import { parseExchangeRates } from '@/utils/parse-exchange-rates';

const CACHE_DURATION_MS = 5 * 60 * 1000;
const EXCHANGE_RATES_URL = 'https://api.bcra.gob.ar/estadisticascambiarias/v1.0/Cotizaciones';
let _cache = null;
let _cacheTime = null;
let _inFlight = null;

const isFresh = () => _cache && _cacheTime && Date.now() - _cacheTime < CACHE_DURATION_MS;

function requestRates() {
    if (!_inFlight) {
        _inFlight = fetch(EXCHANGE_RATES_URL)
            .then(async (res) => {
                if (!res.ok) {
                    throw new Error(`Exchange rates request failed: ${res.status}`);
                }
                const parsed = parseExchangeRates(await res.json());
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
