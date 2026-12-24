# EcoCollect Admin — One-Page Brand Sheet (Task S6)

## 1. Product Identity
- **Product Name:** EcoCollect Admin
- **Tagline:** Smart Waste Collection & Billing Management
- **Logo File:** `public/logo.svg` (Rounded forest-green shield badge with white checkmark and amber collection alert dot)
- **Target Users:** Waste collection operations, finance, and admin teams

## 2. Colour Palette (Mapped to `src/constants/theme.ts`)
| Token Name | Hex Code | Role & Usage |
| :--- | :--- | :--- |
| `primary` | `#234236` | Main brand green, primary buttons, active nav states |
| `primaryHover` | `#1A3229` | Button hover states and active borders |
| `secondary` | `#1C1E1B` | Sidebar background, dark headings, primary typography |
| `accent` | `#B47B2B` | Collection reminders, pending notices, highlights |
| `background` | `#F4F3EF` | App canvas background |
| `surface` | `#FFFFFF` | Cards, data tables, modals |
| `border` | `#D8D5CC` | Card dividers, input borders, table grid lines |
| `textPrimary` | `#1C1E1B` | Body copy and table cell values |
| `textSecondary` | `#575B53` | Subtitles, metadata, helper labels |
| `status.paid` | `#2E5E4E` | Paid bills & delivered WhatsApp messages |
| `status.partPaid` | `#8A5A12` | Partially paid bills & queued messages |
| `status.unpaid` | `#9E3535` | Unpaid bills & failed messages |
| `status.overdue` | `#7A2323` | Overdue balances & opted-out alerts |

## 3. Typography & Layout Rules
- **Primary Font:** `Plus Jakarta Sans` / `Inter` (headings: 700 Bold, body: 400 Regular, table numbers: `tabular-nums`)
- **Corner Radius:** `12px` (`rounded-xl`) for cards, `8px` (`rounded-lg`) for inputs and buttons
- **Stitch Consistency Rule:** Every Stitch screen (`customers`, `bills`, `payments`, `messages`, `dashboard`) uses `#234236` primary green, `#1C1E1B` slate sidebar, and `#F4F3EF` canvas.
