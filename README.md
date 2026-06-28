# BuildTrust — India's Skilled Construction Hub

BuildTrust is a secure, background-verified platform that connects customers directly with skilled construction professionals (masons, electricians, plumbers, painters, and carpenters) without any middlemen or brokerage fees. By implementing a secure escrow payment gateway, BuildTrust ensures that daily wages are held in trust and only released once the job is completed to the customer's satisfaction.

---

## 🚀 Key Features

*   **Verified Professional Directory:** Browse and filter background-verified specialists by role, rating, and location.
*   **Safe Escrow Payments:** Daily wages are locked securely in an escrow vault and released only upon validated job completion.
*   **Dynamic Live Tracking:** Real-time GPS tracking and dynamic routing showing the worker's exact transit path to the customer's job site.
*   **Interactive Worker & Customer Dashboards:** Dedicated views for workers to manage job invitations, earnings ledger, and project history, and for customers to search, book, and review professionals.
*   **Admin Command Center:** High-level platform statistics, banner management, dynamic commission configurations, and referral rewards tracking.
*   **Direct Chat:** Real-time communications interface between customers and hired professionals.

---

## 🛠️ Tech Stack

*   **Frontend Library:** React 19 (TypeScript)
*   **Build Tool:** Vite
*   **Styling:** Tailwind CSS & Custom CSS
*   **Animations:** Motion (Framer Motion)
*   **Icons:** Lucide React
*   **Map Services:** MapLibre GL
*   **Backend Database & Auth:** Supabase BaaS

---

## ⚙️ Setup & Installation

### Prerequisites
Make sure you have [Node.js](https://nodejs.org/) installed (v18+ recommended).

### 1. Clone & Install Dependencies
Navigate to your project directory and run:
```bash
npm install
----
### 2. Configure Environment Variables

Create a .env file in the root directory add your Supabase credentials:

VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_PUBLISHABLE_KEY=your_supabase_anon_publishable_key
---
### 3. Run Locally
