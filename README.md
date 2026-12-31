# Doc Diane Clinic: Frontend

Next.js 14 web app. Setup steps are in the [main README](https://github.com/teamsugalcode-rgb/backend-doc-diane#readme). The backend must be running.

```
app/            One folder per screen (App Router)
components/     layout, ui, patients, prescriptions, medicines
hooks/          Sign-in check, pagination, debounce
lib/            API client, endpoint wrappers, navigation, Sig text, dates
store/          Login session (Zustand)
types/          Shared types
public/brand/   Clinic logo (copied from ../image)
public/rx/      Artwork on the printed prescription
```

`NEXT_PUBLIC_API_URL` (in `.env.local`) is built in: restart `npm run dev` or rebuild after changing it.
