# Movie Booker

Movie Booker is a cinema booking app built with React Native and Expo (Expo Router + NativeWind) for the Mobile Development course at The British University in Egypt. Users can search movies across all cinemas, choose a cinema, screen and showtime, pick seats, pay, and get a QR ticket.

## Features

- Sign in and register with **Supabase Authentication**
- Movies, cinemas, showtimes, bookings and seats stored in **Supabase** (cloud database)
- Real movie posters from the **TMDB API** and trailers from the **YouTube Data API**
- Seat map with Standard, Premium and VIP seats (max 8 per booking) and taken seats shown live
- Payment form with validation (card, mobile wallet, Fawry)
- QR ticket after payment, booking history and cancellation
- **Camera QR scanner** to check a ticket at the cinema entrance
- Profile: edit name and phone, notifications, language, payment methods, help
- Light and dark theme, floating glass tab bar
- Unit tests with Jest

## Architecture

MVVM:

- `app/` – screens (Views)
- `src/viewmodels/` – one hook per screen with its state and rules (ViewModels)
- `src/context/` – shared state (signed-in user, booking in progress)
- `src/services/` – the only place that talks to Supabase, YouTube and TMDB
- `src/models/`, `src/utils/` – types and pure helper functions

## Setup

1. Install the packages:
   ```bash
   npm install
   ```
2. Create a free Supabase project. In **SQL Editor**, run the files in the `supabase/` folder in this order:
   `schema.sql`, `seed.sql`, `grants.sql`, `movie_views.sql`, `verify_ticket.sql`, `real_movies.sql`.
   In **Authentication → Sign In / Providers → Email**, turn off **Confirm email**.
3. Copy `.env.example` to `.env.local` and fill in your own keys:
   ```
   EXPO_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
   EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-public-key
   EXPO_PUBLIC_YOUTUBE_API_KEY=your-youtube-api-key
   EXPO_PUBLIC_TMDB_API_KEY=your-tmdb-api-key
   ```
   `.env.local` is ignored by Git. Never commit real keys.
4. Start the app and open it in Expo Go:
   ```bash
   npx expo start --clear
   ```

## Tests

```bash
npm test -- --verbose
```

Three test files in `__tests__/` check the movie search filter, the seat map and price total, and form validation.

## Screens and team split

The 12 screens were split between the four team members (three each), as in the Phase 1 report.

| # | Screen | File | Team member |
|---|--------|------|-------------|
| 1 | Home | `app/(tabs)/index.tsx` | Ziad Sameh |
| 2 | Search | `app/(tabs)/search.tsx` | Ziad Sameh |
| 3 | Movie Details | `app/movie/[id].tsx` | Ziad Sameh |
| 4 | Cinemas | `app/(tabs)/cinemas.tsx` | Zeyad Ashraf |
| 5 | Cinema Details | `app/cinema/[id].tsx` | Zeyad Ashraf |
| 6 | Showtimes | `app/showtimes/[movieId].tsx` | Zeyad Ashraf |
| 7 | Seat Selection | `app/seats/[showtimeId].tsx` | Ammar Yasser |
| 8 | Booking Summary | `app/summary.tsx` | Ammar Yasser |
| 9 | Payment | `app/payment.tsx` | Ammar Yasser |
| 10 | Booking Confirmation | `app/confirmation.tsx` | Nancy Mohamed |
| 11 | My Tickets | `app/(tabs)/tickets.tsx` | Nancy Mohamed |
| 12 | Profile | `app/(tabs)/profile.tsx` | Nancy Mohamed |
| – | Sign In, Register | `app/sign-in.tsx`, `app/register.tsx` | Shared |
| – | Scan Ticket (camera) | `app/scan.tsx` | Nancy Mohamed |
| – | Profile settings | `app/settings/` | Shared |

## Team

Ziad Sameh (233802), Zeyad Ashraf (245975), Ammar Yasser (240607), Nancy Mohamed (241001).
