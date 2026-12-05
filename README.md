# TILA frontend

Frontend-only React + TypeScript + Vite prototype for the TILA case coordination MVP.

## Run locally

```bash
npm install
cp .env.example .env
npm run dev
```

Open the local URL printed by Vite.

## Build

```bash
npm run build
```

## Included

- Public report submission form with generated reference
- Dashboard with demo charts and live counts
- Incoming report review, duplicate flagging, and case registration
- Case assignment and status/follow-up editing
- Service provider search and filtering
- Referral creation with consent requirement and status updates
- Stalled-case monitoring
- Analytics with CSV export
- Settings demo
- Feature-based React architecture and centralized API client placeholder
- localStorage persistence for demo reports, cases, and referrals

## Notes

This is a frontend demonstration. Data is synthetic and stored in the browser. It is not connected to a real backend, and it must not be used to collect real survivor information. Replace mock services with authenticated Django REST API calls before production use.
