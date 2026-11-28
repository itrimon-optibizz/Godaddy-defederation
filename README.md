# LDC Support — Professional Multi-Page Website

A complete, production-ready website for **LDC Support** — an independent Microsoft 365 consultancy specializing in GoDaddy defederation, Entra ID security, Intune endpoint management, and cloud administration for US businesses.

Converted from a single-page Tailwind/HTML source into a professional multi-page vanilla HTML/CSS/JS website with PHP backend.

---

## 📁 Project Structure

```
Website/
├── index.html              # Home — Hero, Overview, Why Defederate (6 benefits)
├── comparison.html         # Comparison Matrix + Interactive Savings Estimator
├── process.html            # 5-Step Process + Interactive Architecture Explorer
├── services.html           # 8 Additional Services with Category Filters
├── faq.html                # 7-Question Numbered FAQ Accordion
├── contact.html            # Lead Form with Email/Database Delivery Choice
├── css/
│   └── style.css           # Complete Microsoft/Fluent Design System (vanilla CSS)
├── js/
│   └── main.js             # All interactive components (ESM-free, no build step)
├── php/
│   ├── contact.php         # Form handler: email + SQLite/MySQL database
│   └── database/
│       ├── .htaccess       # Denies direct web access to SQLite DB
│       └── (submissions.db created automatically)
├── database.sql            # MySQL schema for GoDaddy cPanel / other hosts
├── images/                 # Add your logos, screenshots, diagrams here
└── README.md               # This file
```

---

## ✨ Features Preserved from Source

### Interactive Components
- **Hero Path Switcher** — Segmented tabs: "Already on GoDaddy M365" ↔ "Defederate + Security Hardening"
- **Architecture Explorer** — Toggle between "GoDaddy Federated" and "Direct Microsoft" layered diagram
- **Savings Estimator** — Dual plan selectors, user slider, goal checkboxes, live calculations
- **Services Filter** — Category tabs (All / Security & Compliance / Admin & Support / Migrations & MSP)
- **FAQ Accordion** — Microsoft-style numbered (01/ 02/) expand/collapse with "Expand All / Collapse All"
- **Sticky Sub-Navigation** — Scroll-spy active indicators for all sections
- **Lead Form** — 9 fields + delivery method choice (Email / Database) + privacy consent

### Content Sections
1. **Overview** — "What is a Tenant?", "The Reseller Lock", "Direct Liberation" (3 cards)
2. **Why Defederate** — 6 benefit cards with icons and footer badges
3. **Comparison Matrix** — 4-column table: Current GoDaddy / Migration / Defederation (Recommended)
4. **Savings Estimator** — Real-time annual cost comparison with savings breakdown
5. **5-Step Process** — Discovery → Preparation → Cutover → Hardening → Handover
6. **Additional Services** — 8 service cards across 3 categories, filterable
7. **FAQ** — 7 numbered questions with full answers
8. **Consultation Form** — Full lead capture with estimator pre-fill capability

---

## 🚀 Deployment

### 1. Quick Deploy (Any PHP Host — GoDaddy, Bluehost, SiteGround, etc.)
```bash
# Copy the entire Website/ folder to your web root (public_html, www, htdocs)
# Ensure PHP is enabled (7.4+ recommended)
# The SQLite database will be created automatically on first form submission
```

### 2. Configure Email Delivery
Edit `php/contact.php` — **required for email to work**:
```php
define('CONTACT_EMAIL_TO',      'your-real-inbox@yourdomain.com');
define('CONTACT_EMAIL_FROM',    'noreply@yourdomain.com');  // Must be from YOUR domain
```

> ⚠️ **Important**: On shared hosting (GoDaddy, etc.), PHP `mail()` often requires the `From` address to match your hosting domain. Use an address like `noreply@yourdomain.com` that exists on your hosting account.

### 3. Database Options

| Option | Setup Required | Best For |
|--------|----------------|----------|
| **SQLite (default)** | None — auto-creates `php/database/submissions.db` | Quick deploy, low traffic, simple hosting |
| **MySQL** | Import `database.sql`, add credentials to `contact.php` | High traffic, existing MySQL, GoDaddy cPanel |

**To use MySQL**: Uncomment and fill in the MySQL constants in `php/contact.php`:
```php
define('MYSQL_HOST', 'localhost');
define('MYSQL_DB',   'your_database_name');
define('MYSQL_USER', 'your_db_user');
define('MYSQL_PASS', 'your_db_password');
```

### 4. File Permissions (SQLite)
The `php/database/` folder must be writable by the web server:
```bash
chmod 775 php/database/
# Or via your hosting file manager: set folder permissions to 775 or 777
```

The included `.htaccess` in `php/database/` blocks direct browser access to the database file.

### 5. Customize Content
- **Brand colors**: Search/replace `--ms-blue: #0067B8` in `css/style.css` with your brand color
- **Company info**: Update footer, contact emails, phone numbers across HTML files
- **Images**: Add logos, diagrams, team photos to `images/` and reference in HTML

---

## 🎨 Design System

The CSS implements a complete **Microsoft Fluent 2** design system in vanilla CSS:

- **Color palette**: Microsoft Blue (`#0067B8`), Green (`#10B981`), Amber, Rose, Slate scales
- **Typography**: Inter + JetBrains Mono via Google Fonts
- **Spacing**: Consistent 4px base scale (`--space-1` through `--space-24`)
- **Shadows**: `--shadow-fluent`, `--shadow-fluent-hover`, `--shadow-xs`, `--shadow-fluent-nav`
- **Border radius**: `--radius-sm` through `--radius-3xl`, `--radius-full`
- **Components**: Buttons (4 variants), Cards (4 variants), Forms, Tables, Modals, Tabs, Pills
- **Responsive**: Mobile-first breakpoints at 640px, 768px, 1024px
- **Dark mode ready**: CSS custom properties make dark mode trivial to add

---

## 🔧 JavaScript Architecture

`js/main.js` is a single IIFE module (~900 lines) with **zero dependencies**:

- **No build step** — loads directly in browser
- **No frameworks** — vanilla ES6+
- **Lucide icons** — rendered inline via `createIcon()` (no external icon font)
- **Modular init functions** — each component self-contained:
  - `initHeroPathSwitcher()`
  - `initArchitectureExplorer()`
  - `initEstimator()`
  - `initServicesGrid()`
  - `initFAQ()`
  - `initScrollSpy()`
  - `initContactForm()`
  - `initModal()`

---

## 📋 Form Data Schema

The contact form submits JSON to `php/contact.php`:

```json
{
  "name": "Michael Carter",
  "email": "mcarter@company.com",
  "company": "Apex Logistics LLC",
  "users": "6 - 15 users",
  "service": "GoDaddy Microsoft 365 — Want to Defederate",
  "renewal": "Annual renewal coming up (< 60 days)",
  "description": "We have approximately 15 users...",
  "contact_method": "Business Email",
  "delivery": "email"  // or "database"
}
```

On success, the form shows a **submission summary** with all entered data and a "Submit another request" button.

---

## 🔒 Security Features

- **Honeypot field** (`website`) — invisible to humans, catches bots
- **Rate limiting** — 5 submissions/hour per IP (file-based, no Redis needed)
- **Header injection protection** — newlines stripped from email headers
- **Input sanitization** — `FILTER_SANITIZE_SPECIAL_CHARS` / `FILTER_SANITIZE_EMAIL`
- **SQL injection prevention** — PDO prepared statements
- **CORS headers** — configured for same-origin; adjust if needed
- **Credential policy notice** — prominent warning against sending passwords/MFA codes

---

## 🌐 Browser Support

- Chrome 90+, Firefox 88+, Safari 14+, Edge 90+
- Uses: CSS Custom Properties, `fetch()`, `IntersectionObserver` (scroll spy), `backdrop-filter`
- No polyfills included — add if you need IE11 support

---

## 📝 License & Attribution

- **Code**: MIT License — use freely for your own projects
- **Content**: LDC Support branding and copy — replace with your own
- **Icons**: Lucide (ISC License) — inline SVG, no external dependency
- **Fonts**: Inter (OFL), JetBrains Mono (OFL) — loaded from Google Fonts

---

## 🆘 Troubleshooting

| Issue | Solution |
|-------|----------|
| Form shows "Unable to process" | Check PHP error log; verify `CONFIG_EMAIL_TO/FROM`; ensure `mail()` works on host |
| SQLite "unable to open database" | `chmod 775 php/database/` — web server must write to this folder |
| Email not received | Use MySQL instead; or configure SMTP via PHPMailer (not included) |
| Icons not showing | Ensure `js/main.js` loads after DOM; check console for errors |
| Estimator not updating | Verify `oninput`/`onchange` handlers match element IDs |

---

## 📞 Support

For questions about this codebase, open an issue or contact the developer. For LDC Support's actual Microsoft 365 services, visit the deployed site's contact form.

---

*Built by converting a single-page Tailwind HTML source into a maintainable, deployable multi-page vanilla web project — preserving every interactive feature and design detail.*