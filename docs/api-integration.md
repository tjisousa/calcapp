# API Integration

## Frankfurter API

Exchange rates are fetched from the [Frankfurter API](https://www.frankfurter.app/).

### Endpoint

```
GET https://api.frankfurter.dev/v1/latest?base={CURRENCY}&symbols=EUR,USD,GBP,CHF
```

### Response

```json
{
  "base": "EUR",
  "date": "2026-03-04",
  "rates": {
    "USD": 1.08,
    "GBP": 0.86,
    "CHF": 0.95
  }
}
```

### Usage in CalcApp

- Rates are fetched when the app loads and when the base currency changes
- Stored in `CurrencyContext` state
- Each expense stores its `exchangeRate` at creation time
- Totals are converted to the base currency using current rates

### Offline Behavior

- If the API is unreachable, rates remain `null`
- Expenses still function — amounts display in their original currency
- Previously fetched rates are not cached across sessions (future improvement)

### Rate Limits

The Frankfurter API is free and does not require authentication. No documented rate limits, but requests are made sparingly (only on currency change).
