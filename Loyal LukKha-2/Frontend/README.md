# Loyal LukKha — Frontend

One Platform, Multiple Cafes, Unlimited Rewards.

## Run the project
```bash
cd Frontend
npm install
npm run dev        # opens at http://localhost:5173
npm run build      # production build in /dist
```

## Loyalty rules (built into the app)
| Rule | How it works |
|---|---|
| 1 visit | = **100 points** (staff give points only) |
| 100 points | = **1 stamp**, added automatically |
| 10 stamps | = **1 reward** the customer chooses (Free drink, Free treat, Discount voucher, Special offer) |
| Collecting a reward | customer marks it **Collected** → the 10 stamps are used up (reset), points are kept |

All rules live in `src/utils/loyaltyStore.js` (`POINTS_PER_VISIT`, `POINTS_PER_STAMP`, `STAMPS_FOR_REWARD`, `REWARD_OPTIONS`).

## Roles
- **Customer** – top-bar navigation: Dashboard, My Loyalty Card, My Rewards, Transactions, My Profile.
- **Staff** – sidebar: Dashboard, Customer Management, Give Points, Transactions, Staff Profile. Staff only give points; stamps are calculated for them.
- **Cafe Owner** – sidebar: Dashboard, Customers, Staff (add / remove team members), Transactions, My Profile.
- Every dashboard asks for confirmation before logging out.

## Folder guide
```
Frontend/
├─ index.html                 page shell (Poppins font, title, meta)
├─ public/                    favicon and static files
└─ src/
   ├─ main.jsx                app entry + stylesheet imports
   ├─ App.jsx                 routes, route guards, page transitions
   ├─ assets/                 logo and cafe photo
   ├─ context/AuthContext.jsx login / register / session logic
   ├─ utils/loyaltyStore.js   points, stamps, rewards, staff management (localStorage)
   ├─ utils/format.js         number / date / greeting helpers
   ├─ data/shops.js           shop categories
   ├─ components/
   │  ├─ Navbar · Footer · BrandLogo · PageHero · HeroArt · Splash
   │  ├─ AccountMenu.jsx      profile pop-down (navbar + dashboards)
   │  ├─ ConfirmDialog.jsx    centred confirmation pop-up
   │  ├─ StampCard · AuthShell · Particles · Confetti
   │  ├─ SiteEffects.jsx      scroll progress, reveal, tilt, ripple, spotlight, back-to-top
   │  └─ dashboard/ DashboardShell.jsx · ui.jsx (Stat, Panel, WelcomeBanner, TrendChart,
   │                 TopList, ProfileView, RulesStrip, DataTable ...)
   ├─ pages/                  Home · HowItWorks · Features · Shops · Contact · Login · Register
   │                          CustomerDashboard · StaffDashboard · OwnerDashboard
   └─ styles/
      global.css · site.css · pages.css · auth.css · dashboard.css
      motion.css · premium.css · extras.css · hero.css · portal.css
```

## Design system
Sky blue `#38BDF8` · Dark navy `#0B1F4B` · White · Logo purple `#6D28D9` · Font: Poppins.
Change colours in the `:root` block at the top of `src/styles/global.css`.

## Animation
Motion lives in `motion.css`, `premium.css`, `extras.css`, `hero.css`, `portal.css` and `SiteEffects.jsx`.
Everything switches off automatically for visitors who prefer reduced motion.

## Notes
- Accounts and loyalty data are saved in the browser (localStorage). A backend can replace
  `utils/loyaltyStore.js` and `context/AuthContext.jsx` later.
- The Contact form opens the visitor's email app until a server is added.
