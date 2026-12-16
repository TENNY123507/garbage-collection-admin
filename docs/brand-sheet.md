# EcoCollect Admin — One-Page Brand Sheet (Task S6)

## 1. Product Identity
- **Product Name:** EcoCollect Admin
- **Tagline:** Smart Waste Collection & Billing Management
- **Logo File:** `public/logo.svg` (Rounded forest-green shield badge with white checkmark and amber collection alert dot)
- **Target Users:** Waste collection operations, finance, and admin teams

## 2. Colour Palette (Mapped to `src/constants/theme.ts`)
| Token Name | Hex Code | Role & Usage |
| :--- | :--- | :--- |
| `primary` | `#15803D` | Main brand green, primary buttons, active nav states |
| `primaryHover` | `#166534` | Button hover states and active borders |
| `secondary` | `#0F172A` | Sidebar background, dark headings, primary typography |
| `accent` | `#F59E0B` | Collection reminders, pending notices, highlights |
| `background` | `#F8FAFC` | App canvas background |
| `surface` | `#FFFFFF` | Cards, data tables, modals |
| `border` | `#E2E8F0` | Card dividers, input borders, table grid lines |
| `textPrimary` | `#0F172A` | Body copy and table cell values |
| `textSecondary` | `#475569` | Subtitles, metadata, helper labels |
| `status.paid` | `#16A34A` | Paid bills & delivered WhatsApp messages |
| `status.partPaid` | `#D97706` | Partially paid bills & queued messages |
| `status.unpaid` | `#DC2626` | Unpaid bills & failed messages |
| `status.overdue` | `#991B1B` | Overdue balances & opted-out alerts |

## 3. Typography & Layout Rules
- **Primary Font:** `Plus Jakarta Sans` / `Inter` (headings: 700 Bold, body: 400 Regular, table numbers: `tabular-nums`)
- **Corner Radius:** `12px` (`rounded-xl`) for cards, `8px` (`rounded-lg`) for inputs and buttons
- **Stitch Consistency Rule:** Every Stitch screen (`customers`, `bills`, `payments`, `messages`, `dashboard`) uses `#15803D` primary green, `#0F172A` slate sidebar, and `#F8FAFC` canvas.
