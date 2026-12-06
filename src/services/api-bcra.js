import { parseExchangeRates } from '@/utils/parse-exchange-rates';

const EXCHANGE_RATES_URL = 'https://api.bcra.gob.ar/estadisticascambiarias/v1.0/Cotizaciones';

export async function fetchExchangeRates() {
    const res = await fetch(EXCHANGE_RATES_URL);
    if (!res.ok) {
        throw new Error(`Exchange rates request failed: ${res.status}`);
    }
    return parseExchangeRates(await res.json());
}
