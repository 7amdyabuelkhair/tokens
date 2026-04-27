# Token Sales Manager (New Version)

This is a new rebuilt web app with a cleaner design and your requested workflow.

## Pages

1. **Dashboard & Pricing**
   - Day profit
   - Total profit
   - Team payout today
   - Owner revenue today
   - Pricing tiers (unlimited):
     - Example: `< 100` => `0.90`
     - `>= 100` => `0.95`

2. **Sales Team**
   - Add new sales person
   - Select person from list
   - Show person info + WhatsApp link with Egypt prefix `+2`
   - Add sale (tokens) for selected person
   - Auto calculate team price from pricing tiers
   - Full sales history per person

3. **Owner Revenue**
   - Enter total revenue owner received after selling tokens
   - Profit formula:
     - `profit = owner total revenue - total team payouts`

## Supabase Setup

1. Open Supabase -> SQL Editor.
2. Run all SQL from `schema.sql`.
3. Confirm tables exist:
   - `pricing_tiers`
   - `sales_team`
   - `team_sales`
   - `owner_revenue`

## API Keys

Update `config.js` if needed:

```js
window.APP_CONFIG = {
  supabaseUrl: "https://YOUR_PROJECT.supabase.co",
  supabaseAnonKey: "YOUR_ANON_KEY"
};
```

## Run Locally

Use local server:

```bash
python -m http.server 5500
```

Open:

`http://localhost:5500`
