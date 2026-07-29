# Kreative v3.2 - Myanmar Painting Marketplace

A marketplace for original physical painting artworks by Myanmar artists. The site is focused on painting sales only, with categories such as water color, oil painting, acrylic painting, ink painting, pastel painting, traditional painting, and mixed media painting.

## Key Features

### Marketplace
- Painting-only categories: Water Color, Oil Painting, Acrylic Painting, Ink Painting, Pastel Painting, Traditional Painting, Mixed Media Painting
- **Shopping cart (collectors):** add several available paintings from the shop or artwork page, open **Cart** (`/cart`), then **checkout once** — one `Order`, many `OrderItem` lines, **one** platform payment for the total. Each artist ships and gets paid for their own lines.
- Responsive shop with category filters, search, sort, and artwork detail pages
- Artist profiles with verification badges and artwork galleries
- Local upload support for artwork photos, avatars, QR codes, payment screenshots, and delivery proof screenshots

### Payment And Order Flow (collector)
1. **Step 1 — Shipping:** Enter delivery details and create the order (painting is reserved).
2. **Step 2 — Pay platform:** Scan the **admin QR** (configured in Admin → Site Settings), pay the exact total, upload the receipt screenshot and reference.
3. **Step 3 — Wait:** Screen shows that payment is awaiting admin confirmation; collector gets a notification when verified.
4. Admin approves the payment; artist then adds carrier, tracking, and delivery screenshot from the artist dashboard.
5. Admin records payout to the artist. When delivery proof is already saved, the sale can complete without the collector clicking again.

### Troubleshooting
- **`Foreign key constraint violated: collectorId`** — Your browser session still has a user id from an old database (e.g. after `db push` / re-seed). **Sign out and sign in again** (or clear cookies). The API returns `SESSION_STALE` with the same hint.
- **Artwork thumbnails blank after clone** — Run `npm run db:seed`. Demo listings use **full-size** Wikimedia Commons image URLs (no tiny `/thumb/` URLs) plus **picsum.photos** where used. If your network blocks an external host, upload images under **Dashboard → artworks** instead.

### Admin Panel
- Manage payment QR and platform payment details
- Review payment screenshots and verify amounts
- Manage orders, artist shipment proof, and completion status
- Verify, warn, block, and manage users
- Feature artwork listings after admin review
- Review reports for users and artworks

### Artist Dashboard
- Upload and edit painting listings
- **Featured placements:** One lifetime **free** homepage feature request per artist. After that, buy **bundles** (credits + optional verification on the Spotlight plan) from **Dashboard → Featured plans**, pay via the admin QR/instructions in the wizard, upload a receipt; when an admin confirms the order your **feature credits** increase automatically. À la carte **single-feature** pricing uses **`featurePricePaid`** in Site Settings and requires ticking the acknowledgement on the listing flow.
- Add payout details
- Add shipment tracking and delivery screenshot after payment approval
- View sales and pending shipment tasks

### Images (QR, payments, shipping, listings)

- **Listing photos** use a dedicated preview component: **local files** under `public/` load via Next.js Image; **remote HTTPS URLs** (e.g. seed/demo or Unsplash) load via a plain `<img>` so thumbnails still work on strict networks or Windows setups where the image optimizer cannot fetch external URLs.
- **Admin Site Settings** — upload the **platform payment QR** and payment labels; collectors see this in checkout step 2.
- **Collectors** — tap the QR in checkout to open a **zoom lightbox** (+ / −, keyboard `+` / `−`, Escape, click outside to close). Use the same for **payment receipt** review in **Admin → Payments** (thumbnail → zoom).
- **Artists** — after an order is paid, **delivery proof** (parcel/label photo) can be tapped to zoom when viewing the shipment form.
- **Admins** — **Pay Artist** modal: tap the **artist payout QR** to zoom before sending the transfer.

### Removing accounts (e.g. non-painting test users)

In **Admin → Users**, use the **trash** action to delete a **non-admin** account that has **no orders** as buyer or seller. You cannot delete yourself or any user with order history; resolve or archive those cases first. After a fresh clone, run `npm run db:seed` so demo painters and paintings match the painting-only catalog.

## Requirements

- Node.js 18.18 or newer
- MySQL 8 or compatible MySQL database
- npm

## Installation Guide

1. Install dependencies:

```bash
npm install
```

2. Create a `.env` file in the project root:

```env
DATABASE_URL="mysql://root:password@localhost:3306/kreative2"
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="replace-with-a-strong-random-secret"
```

3. Create the MySQL database if it does not exist:

```sql
CREATE DATABASE kreative2;
```

4. Apply the database schema:

```bash
npm run db:push
```

5. Generate the Prisma client:

```bash
npm run db:generate
```

6. Seed demo users and painting listings (remote artwork URLs — no manual image files required):

```bash
npm run db:seed
```

7. Start the development server:

```bash
npm run dev
```

Open `http://localhost:3000`.

## Existing Database Upgrade

If you already have data from the older version, apply the Prisma schema update or run the included migration before using the new painting categories. Old categories such as Photography, Sculpture, Textile, Ceramics, and Installation are mapped into painting-medium categories.

```bash
npm run db:push
npm run db:generate
```

If your deployment uses Prisma migrations instead of `db:push`, apply the migration in `prisma/migrations/20260510023000_painting_only_categories`.

## Demo Accounts

| Role | Email | Password |
| --- | --- | --- |
| Admin | admin@kreative.mm | Admin123! |
| Artist | nilar.tun@kreative.mm | Artist123! |
| Artist | pyae.sone@kreative.mm | Artist123! |
| Artist | khin.sandar@kreative.mm | Artist123! |
| Collector | collector@kreative.mm | Collect123! |

## Useful Commands

```bash
npm run dev          # Start local development
npm run build        # Build for production
npm run start        # Start production server after build
npm run db:push      # Push Prisma schema to database
npm run db:generate  # Generate Prisma client
npm run db:seed      # Seed demo data
npm run db:studio    # Open Prisma Studio
```

## Uploads

Uploaded files are stored under `public/uploads/`.

- `public/uploads/artwork/` - artwork images
- `public/uploads/payment/` - collector payment screenshots
- `public/uploads/qr/` - admin QR codes
- `public/uploads/delivery/` - artist shipment and delivery proof screenshots
- `public/uploads/avatar/` - user avatars

Keep these folders when deploying or backing up the app.

### Who uploads what (quick reference)

| Area | Who | Where in the app |
| --- | --- | --- |
| Artwork photos | Artist | Dashboard → artworks (new/edit) |
| Avatar / banner | User | Profile / settings |
| Platform pay QR | Admin | Admin → Site Settings |
| Artist payout QR | Artist | Dashboard payout / profile |
| Payment screenshot | Collector | Checkout step 2 or order payment modal |
| Delivery proof | Artist | Dashboard order → shipment |

## Tech Stack

- Next.js 15 App Router
- React 18
- TypeScript
- Prisma 5
- MySQL
- NextAuth credentials auth
- Tailwind CSS
- Lucide React icons
- Sonner toasts
