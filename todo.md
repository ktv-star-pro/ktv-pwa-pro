# KTV Star Pro — Project TODO

## Database & Backend
- [x] Create Drizzle schema: songs, payments tables
- [x] Implement tRPC procedures: listSongs, searchSongs, getSongsByGenre, getSongsByLanguage
- [x] Implement tRPC procedures: submitPayment, listPayments (admin), approvePayment, rejectPayment
- [x] Add queue persistence helpers (localStorage sync)
- [x] Seed sample songs (Myanmar + English mix)

## Frontend — Pages
- [x] Home page: song list, search bar, filter pills (language/genre)
- [x] Player page: YouTube IFrame, queue UI, controls (play/pause, prev/next, shuffle, volume)
- [x] VIP page: membership benefits, KPay QR placeholder, payment form
- [x] Admin login page: username/password authentication
- [x] Admin panel: song management (add/edit/delete), payment approval UI

## YouTube Integration
- [x] Load YouTube IFrame API
- [x] Implement player with queue management
- [x] Auto-advance to next song when current ends
- [x] Progress bar and time display
- [x] Volume control

## UI & Styling
- [x] Dark mode neon theme with purple/cyan accents
- [x] Responsive mobile-first design
- [x] Navigation bar with Home/Player/VIP/Admin links
- [x] Loading states and error handling
- [x] Smooth transitions and animations

## PWA Configuration
- [x] Create manifest.json with app metadata
- [x] Generate app icons (multiple sizes)
- [x] Create service-worker.js with offline caching
- [x] Test installability on mobile browsers

## Testing & Deployment
- [x] Test all routes and API endpoints
- [x] Verify PWA installation on mobile
- [x] Test offline functionality
- [x] Create checkpoint and publish


## Bug Fixes & Debugging
- [ ] Fix songs list API returning empty results
- [ ] Verify database connection and song seeding
- [ ] Test all API endpoints with real data


## Vercel + Supabase Deployment
- [ ] Export code to GitHub repository
- [ ] Create Supabase project and PostgreSQL database
- [ ] Migrate database schema from TiDB to PostgreSQL
- [ ] Seed sample data to Supabase
- [ ] Configure Vercel deployment
- [ ] Set up environment variables in Vercel
- [ ] Update OAuth callback URLs
- [ ] Test all features on Vercel
- [ ] Verify PWA functionality on production
