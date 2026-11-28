/* =========================================
   LDC Support — Main JavaScript Module
   ========================================= */

(() => {
  'use strict';

  // =========================================
  // Constants & Data
  // =========================================

  const US_SERVICES = [
    {
      id: 'audit',
      category: 'security',
      icon: 'shield-check',
      badge: 'Post-Defederation Favorite',
      title: 'Tenant Health Check & Security Audit',
      desc: 'Read-only assessment of your Microsoft Secure Score, Entra ID admin roles, MFA enforcement, external sharing, and alignment with CIS / NIST / cyber insurance baselines.',
      bullets: ['Secure Score & admin privilege review', 'SPF, DKIM, DMARC & forwarding audit', 'Prioritized remediation roadmap'],
      ctaValue: 'Microsoft 365 Tenant Health Check & Security Audit'
    },
    {
      id: 'entra',
      category: 'security',
      icon: 'fingerprint',
      badge: 'Identity Protection',
      title: 'Microsoft Entra ID & Identity Security',
      desc: 'Lock down user access after leaving GoDaddy. Implement role-based access control, phishing-resistant MFA, Conditional Access policies, and secure break-glass accounts.',
      bullets: ['Conditional Access & geo-fencing', 'Least-privilege admin role separation', 'Guest access governance & sign-in logs'],
      ctaValue: 'Microsoft Entra ID & Identity Security'
    },
    {
      id: 'intune',
      category: 'security',
      icon: 'laptop',
      badge: 'Device Management',
      title: 'Microsoft Intune & Endpoint Management',
      desc: 'Enroll, configure, and protect company Windows laptops, macOS, iOS, and Android devices across remote and hybrid US teams using Microsoft Intune.',
      bullets: ['Windows Autopilot & Entra Join setup', 'BitLocker encryption & compliance rules', 'App deployment & mobile protection'],
      ctaValue: 'Microsoft Intune & Endpoint Management'
    },
    {
      id: 'defender',
      category: 'security',
      icon: 'mail-check',
      badge: 'Email Protection',
      title: 'Microsoft Defender & Email Security',
      desc: 'Stop spoofing, BEC phishing, and spam delivery issues. Configure Defender for Office 365, Safe Links, Safe Attachments, and strict SPF, DKIM, and DMARC records.',
      bullets: ['Anti-phishing & impersonation policies', 'SPF, DKIM & DMARC enforcement', 'Compromised mailbox rule triage'],
      ctaValue: 'Microsoft Defender & Email Security (SPF/DKIM/DMARC)'
    },
    {
      id: 'setup',
      category: 'admin',
      icon: 'settings',
      badge: 'Core Administration',
      title: 'M365 Setup, Licensing & Administration',
      desc: 'Expert configuration of Exchange Online, SharePoint sites, OneDrive permissions, Microsoft Teams, shared mailboxes, and license cost optimization.',
      bullets: ['New tenant setup or cleanup', 'License audit & cost optimization', 'SharePoint & Teams governance'],
      ctaValue: 'Ongoing Microsoft 365 Managed Support'
    },
    {
      id: 'migration',
      category: 'migration',
      icon: 'arrow-right-left',
      badge: 'Full Migrations',
      title: 'Google Workspace & Email Migrations',
      desc: 'Moving to Microsoft 365 from Google Workspace, Rackspace, IMAP, or on-prem Exchange? We plan, stage, and validate every mailbox and Drive folder.',
      bullets: ['Google Workspace to M365 migrations', 'Tenant-to-tenant M&A consolidations', 'DNS cutover & Outlook setup support'],
      ctaValue: 'Email Migration (Google Workspace / IMAP / Exchange)'
    },
    {
      id: 'cts',
      category: 'migration',
      icon: 'network',
      badge: 'Multi-Tenant & MSP',
      title: 'Cross-Tenant Sync (CTS) & MSP GDAP',
      desc: 'Enable seamless B2B collaboration across multiple Microsoft Entra tenants with Cross-Tenant Synchronization, or configure GDAP and Lighthouse for US MSPs.',
      bullets: ['Cross-Tenant user & attribute sync', 'MSP Granular Delegated Admin (GDAP)', 'Microsoft 365 Lighthouse onboarding'],
      ctaValue: 'Cross-Tenant Sync (CTS) or MSP GDAP/Lighthouse'
    },
    {
      id: 'managed',
      category: 'admin',
      icon: 'headphones',
      badge: 'Ongoing Retainer',
      title: 'Ongoing Microsoft 365 Managed Support',
      desc: 'Reliable monthly administration, employee onboarding/offboarding, license management, security maintenance, and responsive remote troubleshooting.',
      bullets: ['Fast user onboarding & offboarding', 'Monthly security & health checks', 'Direct access to senior M365 expertise'],
      ctaValue: 'Ongoing Microsoft 365 Managed Support'
    }
  ];

  const FAQS = [
    {
      question: 'Do we lose any emails, Teams chats, or OneDrive files during GoDaddy defederation?',
      answer: 'No. Because defederation unlocks your existing Microsoft 365 tenant in-place rather than migrating to a new tenant, 100% of your emails, folders, calendars, OneDrive files, SharePoint sites, and Microsoft Teams chats remain untouched right where they are.'
    },
    {
      question: 'Will my employees have to recreate their Outlook profiles or re-download emails?',
      answer: 'No. In a traditional tenant-to-tenant migration, every user has to delete and rebuild their Outlook profile and re-sync gigabytes of mail. With GoDaddy defederation, your underlying mailbox IDs stay the same—users simply sign in with their updated native Microsoft password.'
    },
    {
      question: 'Can I keep my domain name and website hosted at GoDaddy while defederating Microsoft 365?',
      answer: 'Yes, absolutely. Defederating Microsoft 365 only removes GoDaddy from managing your Microsoft 365 cloud identity and email billing. Your domain registration, DNS zone, and website hosting can stay at GoDaddy (or any other registrar like Cloudflare or AWS) without issue.'
    },
    {
      question: 'What happens to user passwords when you disconnect GoDaddy\'s login page?',
      answer: 'Because GoDaddy uses custom identity federation, disconnecting their login server requires setting a new native Microsoft Entra password for each user at cutover. We prepare this smoothly in advance so users can sign right back in with minimal interruption.'
    },
    {
      question: 'How much downtime should our business expect during the defederation cutover?',
      answer: 'Incoming email flow is not interrupted because your MX records and Exchange Online mailboxes remain in the same tenant. The actual federation switch takes roughly 15–30 minutes and is scheduled during an evening or weekend window.'
    },
    {
      question: 'What happens to that strange "netorgft..." address GoDaddy created?',
      answer: 'When GoDaddy originally created your tenant, they assigned a random default system prefix like netorgft1234567.onmicrosoft.com. After defederation, you continue using your custom business domain (e.g., @yourcompany.com) for all email and logins, and we can add a clean custom .onmicrosoft.com alias.'
    },
    {
      question: 'Will you make any changes to our live environment without approval?',
      answer: 'Never. We start with a read-only assessment, explain the exact sequence of steps, pre-stage replacement licenses safely, and only execute the cutover during an approved change window.'
    }
  ];

  // =========================================
  // Utility Functions
  // =========================================

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&')
      .replace(/</g, '<')
      .replace(/>/g, '>')
      .replace(/"/g, '"')
      .replace(/'/g, '&#039;');
  }

  function createIcon(name, size = 24, className = '') {
    const icons = {
      'check-circle-2': '<polyline points="20 6 9 17 4 12"></polyline><circle cx="12" cy="12" r="10"></circle>',
      'check': '<polyline points="20 6 9 17 4 12"></polyline>',
      'chevron-right': '<polyline points="9 18 15 12 9 6"></polyline>',
      'chevron-down': '<polyline points="6 9 12 15 18 9"></polyline>',
      'arrow-right': '<line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline>',
      'arrow-down': '<polyline points="6 9 12 15 18 9"></polyline>',
      'lock': '<rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path>',
      'ban': '<circle cx="12" cy="12" r="10"></circle><line x1="4.9" y1="4.9" x2="19.1" y2="19.1"></line>',
      'building-2': '<path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18"></path><path d="M6 12H4a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-8a2 2 0 0 0-2-2h-2"></path><path d="M18 9h2a2 2 0 0 1 2 2v9"></path><rect x="6" y="17" width="10" height="2" rx="1"></rect>',
      'mail': '<path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path><polyline points="22,6 12,13 2,6"></polyline>',
      'folder-kanban': '<path d="M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9l-.82-1.2A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2z"></path><line x1="8" y1="6" x2="8" y2="18"></line><line x1="16" y1="6" x2="16" y2="18"></line>',
      'key-round': '<ellipse cx="12" cy="10" rx="5" ry="4"></ellipse><path d="M12 14v8"></path><circle cx="12" cy="10" r="2"></circle>',
      'alert-circle': '<circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line>',
      'unlock': '<rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path><line x1="8" y1="14" x2="16" y2="14"></line>',
      'layout-dashboard': '<rect x="3" y="3" width="7" height="7" rx="1"></rect><rect x="14" y="3" width="7" height="7" rx="1"></rect><rect x="3" y="14" width="7" height="7" rx="1"></rect><rect x="14" y="14" width="7" height="7" rx="1"></rect>',
      'badge-dollar-sign': '<path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2z"></path><path d="M12 6v10"></path><path d="M8 10h8"></path><path d="M8 14h8"></path>',
      'hard-drive-download': '<path d="M12 2v8"></path><polyline points="16 6 12 10 8 6"></polyline><rect x="2" y="12" width="20" height="16" rx="2"></rect><path d="M6 16h12"></path><path d="M10 12v8"></path>',
      'shield-check': '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path><polyline points="9 12 12 15 15 9"></polyline>',
      'puzzle': '<path d="M19.5 3.5A2.121 2.121 0 0 0 14 5 2.121 2.121 0 0 1 9.5 8 2.121 2.121 0 0 0 14 11a2.121 2.121 0 0 1 4.5 0 2.121 2.121 0 0 0 5 0 2.121 2.121 0 0 1-1 3 2.12 2.12 0 0 0 1 3 2.12 2.12 0 0 1 1 3 2.12 2.12 0 0 0 1 3c0 .597.01 1.195-.03 1.787A2.122 2.122 0 0 1 22 19.5 2.121 2.121 0 0 0 19.5 24 2.121 2.121 0 0 1 15 19.5 2.121 2.121 0 0 0 10.5 22 2.121 2.121 0 0 1 7 19.5 2.121 2.121 0 0 0 4 19.5 2.12 2.12 0 0 1 3 16.5 2.12 2.12 0 0 0 0 15 2.121 2.121 0 0 1 3.5 10.5 2.121 2.121 0 0 0 0 5 2.12 2.12 0 0 1 3.5 0 2.121 2.121 0 0 0 7 5 2.12 2.12 0 0 1 10.5 0 2.121 2.121 0 0 0 14 5 2.121 2.121 0 0 1 19.5 3.5z"></path>',
      'globe': '<circle cx="12" cy="12" r="10"></circle><line x1="2" y1="12" x2="22" y2="12"></line><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path>',
      'fingerprint': '<path d="M19.8 21.8a12 12 0 0 1-16.3 0"></path><path d="M18.8 19.4a10 10 0 0 1-13.7 0"></path><path d="M15.5 15.5a7 7 0 0 1-7 0"></path><path d="M11 13a4.5 4.5 0 1 0-9 0"></path><circle cx="8" cy="13" r="2.5"></circle>',
      'laptop': '<rect x="2" y="3" width="20" height="14" rx="2"></rect><line x1="8" y1="21" x2="16" y2="21"></line>',
      'mail-check': '<path d="M22 13V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v12c0 1.1.9 2 2 2h8"></path><polyline points="22,7 12,15 8,11"></polyline>',
      'settings': '<circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path>',
      'arrow-right-left': '<path d="M7 7l10 10"></path><path d="M17 7l-10 10"></path><path d="M3 11h14"></path><path d="M7 13h14"></path>',
      'network': '<rect x="2" y="2" width="20" height="20" rx="2"></rect><path d="M16 2v20"></path><path d="M8 2v20"></path><path d="M2 16h20"></path><path d="M2 8h20"></path>',
      'headphones': '<path d="M3 18v-6a9 9 0 0 1 18 0v6"></path><path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 1 2-2h1a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H3z"></path>',
      'x': '<line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line>',
      'rotate-ccw': '<polyline points="1 4 1 10 7 10"></polyline><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"></path>',
      'trending-down': '<polyline points="23 4 13.5 13.5 8.5 8.5 1 16"></polyline><polyline points="17 16 23 16 23 10"></polyline>',
      'info': '<circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line>',
      'shield-alert': '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line>',
      'calculator': '<rect x="2" y="2" width="20" height="20" rx="2"></rect><path d="M16 2v20"></path><path d="M8 2v20"></path><path d="M2 16h20"></path><path d="M2 8h20"></path>',
      'layers': '<polygon points="12 2 2 7 12 12 22 7 12 2"></polygon><polyline points="2 17 12 22 22 17"></polyline><polyline points="2 12 12 17 22 12"></polyline>',
    };

    const path = icons[name] || '';
    return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="${className}">${path}</svg>`;
  }

  function initLucideIcons(root = document) {
    root.querySelectorAll('[data-lucide]').forEach(el => {
      const name = el.getAttribute('data-lucide');
      const size = el.getAttribute('data-size') || 24;
      const className = el.className || '';
      if (name) {
        el.innerHTML = createIcon(name, size, className);
      }
    });
  }

  // =========================================
  // Hero Path Switcher
  // =========================================

  function initHeroPathSwitcher() {
    const tabDefed = document.getElementById('hero-tab-defed');
    const tabSecurity = document.getElementById('hero-tab-security');
    if (!tabDefed || !tabSecurity) return;

    const badge = document.getElementById('hero-path-badge');
    const title = document.getElementById('hero-path-title');
    const metric = document.getElementById('hero-path-metric');
    const metricSub = document.getElementById('hero-path-metric-sub');
    const bullets = document.getElementById('hero-path-bullets');
    const primaryCta = document.getElementById('hero-primary-cta');

    function setPath(path) {
      if (path === 'defed') {
        tabDefed.className = 'segmented-btn active';
        tabDefed.setAttribute('aria-selected', 'true');
        tabSecurity.className = 'segmented-btn';
        tabSecurity.setAttribute('aria-selected', 'false');

        badge.innerHTML = `${createIcon('check-circle-2', 14)} In-Place Tenant Liberation`;
        title.textContent = 'GoDaddy Microsoft 365 Defederation';
        metric.textContent = '0 GB Moved';
        metricSub.textContent = 'Existing tenant stays intact';
        bullets.innerHTML = `
          <li class="flex items-start gap-2.5"><span class="icon">${createIcon('check', 16)}</span><span>Unlocks full <code>admin.microsoft.com</code> access</span></li>
          <li class="flex items-start gap-2.5"><span class="icon">${createIcon('check', 16)}</span><span>Eliminates 20%–35% GoDaddy renewal markups</span></li>
          <li class="flex items-start gap-2.5"><span class="icon">${createIcon('check', 16)}</span><span>No Outlook profile rebuilds or broken share links</span></li>
          <li class="flex items-start gap-2.5"><span class="icon">${createIcon('check', 16)}</span><span>Direct Microsoft or US CSP license billing</span></li>
        `;
        primaryCta.setAttribute('onclick', "selectServiceAndScroll('GoDaddy Microsoft 365 — Want to Defederate')");
      } else {
        tabSecurity.className = 'segmented-btn active';
        tabSecurity.setAttribute('aria-selected', 'true');
        tabDefed.className = 'segmented-btn';
        tabDefed.setAttribute('aria-selected', 'false');

        badge.innerHTML = `${createIcon('shield-check', 14)} Turnkey Liberation + Hardening`;
        title.textContent = 'Defederation + Entra ID & Email Security';
        metric.textContent = 'Full Hardening';
        metricSub.textContent = 'MFA, SPF/DKIM/DMARC & Defender';
        bullets.innerHTML = `
          <li class="flex items-start gap-2.5"><span class="icon">${createIcon('check', 16)}</span><span>Complete GoDaddy defederation & role cleanup</span></li>
          <li class="flex items-start gap-2.5"><span class="icon">${createIcon('check', 16)}</span><span>Enforce Entra ID MFA & Conditional Access</span></li>
          <li class="flex items-start gap-2.5"><span class="icon">${createIcon('check', 16)}</span><span>Configure SPF, DKIM & DMARC anti-spoofing</span></li>
          <li class="flex items-start gap-2.5"><span class="icon">${createIcon('check', 16)}</span><span>Intune device baseline & Secure Score uplift</span></li>
        `;
        primaryCta.setAttribute('onclick', "selectServiceAndScroll('GoDaddy Defederation + Security Hardening')");
      }
      initLucideIcons(bullets);
    }

    tabDefed.addEventListener('click', () => setPath('defed'));
    tabSecurity.addEventListener('click', () => setPath('security'));
  }

  // =========================================
  // Architecture Explorer
  // =========================================

  function initArchitectureExplorer() {
    const btnGodaddy = document.getElementById('btn-arch-godaddy');
    const btnDirect = document.getElementById('btn-arch-direct');
    if (!btnGodaddy || !btnDirect) return;

    const statePill = document.getElementById('arch-state-pill');
    const cardLogin = document.getElementById('arch-card-login');
    const labelLogin = document.getElementById('arch-label-login');
    const textLogin = document.getElementById('arch-text-login');
    const subLogin = document.getElementById('arch-sub-login');
    const cardAdmin = document.getElementById('arch-card-admin');
    const labelAdmin = document.getElementById('arch-label-admin');
    const textAdmin = document.getElementById('arch-text-admin');
    const subAdmin = document.getElementById('arch-sub-admin');
    const subTenant = document.getElementById('arch-sub-tenant');
    const footerHint = document.getElementById('arch-footer-hint');
    const quickToggle = document.getElementById('arch-quick-toggle');

    function setMode(mode) {
      if (mode === 'godaddy') {
        btnGodaddy.className = 'arch-switch-btn active';
        btnDirect.className = 'arch-switch-btn';

        statePill.textContent = 'GoDaddy Locked';
        statePill.className = 'arch-state-pill arch-state-locked';

        cardLogin.className = 'arch-layer amber';
        labelLogin.className = 'arch-layer-label amber';
        labelLogin.textContent = 'Layer 1 • Sign-In & Identity';
        textLogin.textContent = 'Redirected to GoDaddy Login (sso.godaddy.com)';
        subLogin.textContent = 'GoDaddy intercepts user authentication, blocking native Microsoft Entra Conditional Access and granular MFA rules.';

        cardAdmin.className = 'arch-layer rose';
        labelAdmin.className = 'arch-layer-label rose';
        labelAdmin.textContent = 'Layer 2 • Admin Portal & Billing';
        textAdmin.textContent = 'Hijacked by GoDaddy Reseller Portal';
        subAdmin.textContent = 'Opening admin.microsoft.com bounces back to GoDaddy\'s simplified dashboard with higher renewal markups.';

        subTenant.innerHTML = 'Already hosted on Microsoft servers (<code>netorgft...onmicrosoft.com</code>), simply trapped behind GoDaddy\'s wrapper.';
        footerHint.textContent = 'Compare with Direct Microsoft state:';
        quickToggle.innerHTML = `${createIcon('chevron-right', 14)} Preview Direct State`;
        quickToggle.setAttribute('onclick', "switchArchitectureView('direct')");
      } else {
        btnDirect.className = 'arch-switch-btn active';
        btnGodaddy.className = 'arch-switch-btn';

        statePill.textContent = 'Unlocked Direct';
        statePill.className = 'arch-state-pill arch-state-unlocked';

        cardLogin.className = 'arch-layer green';
        labelLogin.className = 'arch-layer-label green';
        labelLogin.textContent = 'Layer 1 • Sign-In & Identity';
        textLogin.textContent = 'Native Microsoft Sign-In (login.microsoftonline.com)';
        subLogin.textContent = 'GoDaddy wrapper removed! Full Microsoft Entra ID MFA, Conditional Access, Intune & SSO policies unlocked.';

        cardAdmin.className = 'arch-layer green';
        labelAdmin.className = 'arch-layer-label green';
        labelAdmin.textContent = 'Layer 2 • Admin Portal & Billing';
        textAdmin.textContent = 'Full Global Admin & Direct Microsoft Pricing';
        subAdmin.textContent = 'Complete access to admin.microsoft.com, Exchange, SharePoint, Defender & direct Microsoft/CSP license rates.';

        subTenant.textContent = 'Same exact tenant, mailboxes, Teams chats & OneDrive files—now 100% owned and controlled by your business.';
        footerHint.textContent = 'Zero data migration required:';
        quickToggle.innerHTML = `${createIcon('chevron-right', 14)} View Locked State`;
        quickToggle.setAttribute('onclick', "switchArchitectureView('godaddy')");
      }
      initLucideIcons(cardLogin);
      initLucideIcons(cardAdmin);
    }

    window.switchArchitectureView = setMode;
    btnGodaddy.addEventListener('click', () => setMode('godaddy'));
    btnDirect.addEventListener('click', () => setMode('direct'));
  }

  // =========================================
  // Estimator
  // =========================================

  function initEstimator() {
    const userSlider = document.getElementById('user-slider');
    const godaddySelect = document.getElementById('godaddy-plan-select');
    const msSelect = document.getElementById('ms-plan-select');
    if (!userSlider || !godaddySelect || !msSelect) return;

    const goDaddyPlanNotes = {
      '8.99': '10 GB business email only (GoDaddy Email Essentials rate).',
      '9.99': '50 GB email + extra storage/security add-on (GoDaddy Email Plus rate).',
      '14.99': 'Web & mobile Office apps + 50 GB email (GoDaddy Online Business Essentials).',
      '19.99': 'Desktop + web/mobile Office apps + Teams (GoDaddy Business Professional).'
    };

    const msPlanNotes = {
      '4.00': '50 GB business-class Exchange mailbox & calendar ($4.00/user/mo annual).',
      '7.00': 'Web/mobile Word, Excel, PowerPoint, Teams, 1 TB OneDrive & email ($7.00/user/mo).',
      '14.00': 'Full desktop + web/mobile Office apps, Teams, 1 TB OneDrive & email ($14.00/user/mo).'
    };

    const selectedGoals = new Set([
      'Unlock full Microsoft 365 Admin Center',
      'Stop GoDaddy renewal markups'
    ]);

    function onGoDaddyPlanChange() {
      const selectedOption = godaddySelect.options[godaddySelect.selectedIndex];
      const recommendedMs = selectedOption.getAttribute('data-rec-ms');
      if (recommendedMs) {
        msSelect.value = recommendedMs;
      }
      updateEstimator();
    }

    function updateEstimator() {
      const count = parseInt(userSlider.value, 10);
      document.getElementById('slider-user-display').textContent = `${count} ${count === 1 ? 'User' : 'Users'}`;

      const gdRate = parseFloat(godaddySelect.value);
      const msRate = parseFloat(msSelect.value);
      const gdName = godaddySelect.options[godaddySelect.selectedIndex].getAttribute('data-name');
      const msName = msSelect.options[msSelect.selectedIndex].getAttribute('data-name');

      const gdNoteEl = document.getElementById('godaddy-plan-note');
      const msNoteEl = document.getElementById('ms-plan-note');
      if (gdNoteEl && goDaddyPlanNotes[godaddySelect.value]) {
        gdNoteEl.textContent = goDaddyPlanNotes[godaddySelect.value];
      }
      if (msNoteEl && msPlanNotes[msSelect.value]) {
        msNoteEl.textContent = msPlanNotes[msSelect.value];
      }

      const gdAnnual = Math.round(count * gdRate * 12);
      const msAnnual = Math.round(count * msRate * 12);
      const diffAnnual = gdAnnual - msAnnual;
      const diffMonthlyPerUser = gdRate - msRate;

      document.getElementById('est-godaddy-annual').textContent = `$${gdAnnual.toLocaleString()}/yr`;
      document.getElementById('est-godaddy-unit').textContent = `$${gdRate.toFixed(2)}/user/mo`;
      document.getElementById('est-ms-annual').textContent = `$${msAnnual.toLocaleString()}/yr`;
      document.getElementById('est-ms-unit').textContent = `$${msRate.toFixed(2)}/user/mo`;

      const savingsLabelEl = document.getElementById('est-savings-label');
      const savingsAmountEl = document.getElementById('est-annual-savings');
      const savingsSuffixEl = document.getElementById('est-savings-suffix');

      if (diffAnnual >= 0) {
        savingsLabelEl.textContent = 'Estimated Annual License Savings';
        savingsAmountEl.className = 'summary-savings-amount';
        savingsAmountEl.textContent = `$${diffAnnual.toLocaleString()}`;
        savingsSuffixEl.textContent = `/ year ($${diffMonthlyPerUser.toFixed(2)}/user/mo saved)`;
      } else {
        const upgradeDiff = Math.abs(diffAnnual);
        const upgradeMonthly = Math.abs(diffMonthlyPerUser);
        savingsLabelEl.textContent = 'Plan Upgrade Difference';
        savingsAmountEl.className = 'summary-savings-amount';
        savingsAmountEl.style.color = 'var(--ms-blue)';
        savingsAmountEl.textContent = `+$${upgradeDiff.toLocaleString()}`;
        savingsSuffixEl.textContent = `/ year (+$${upgradeMonthly.toFixed(2)}/user/mo for higher tier)`;
      }

      document.getElementById('est-plan-comparison-note').textContent =
        `Comparing GoDaddy ${gdName} ($${gdRate.toFixed(2)}) vs. ${msName} ($${msRate.toFixed(2)}).`;

      const cutoverEl = document.getElementById('est-cutover-time');
      if (count <= 25) {
        cutoverEl.textContent = '1 Evening (~30 mins cutover)';
      } else if (count <= 60) {
        cutoverEl.textContent = '1 Evening / Weekend Window';
      } else {
        cutoverEl.textContent = 'Planned Weekend Cutover Window';
      }
    }

    function togglePainPoint(btnEl, goalText) {
      const box = btnEl.querySelector('.goal-checkbox');
      if (selectedGoals.has(goalText)) {
        selectedGoals.delete(goalText);
        btnEl.setAttribute('aria-checked', 'false');
        btnEl.className = 'goal-btn';
      } else {
        selectedGoals.add(goalText);
        btnEl.setAttribute('aria-checked', 'true');
        btnEl.className = 'goal-btn active';
      }
    }

    function applyEstimatorToForm() {
      const count = parseInt(userSlider.value, 10);
      const usersSelect = document.getElementById('lead-users');
      const descField = document.getElementById('lead-description');

      const gdRate = parseFloat(godaddySelect.value);
      const msRate = parseFloat(msSelect.value);
      const gdName = godaddySelect.options[godaddySelect.selectedIndex].getAttribute('data-name');
      const msName = msSelect.options[msSelect.selectedIndex].getAttribute('data-name');
      const estAnnualSavings = Math.round(count * (gdRate - msRate) * 12);

      if (count <= 5) usersSelect.value = '1 - 5 users';
      else if (count <= 15) usersSelect.value = '6 - 15 users';
      else if (count <= 50) usersSelect.value = '16 - 50 users';
      else if (count <= 100) usersSelect.value = '51 - 100 users';
      else usersSelect.value = '100+ users';

      const goalsList = selectedGoals.size > 0
        ? Array.from(selectedGoals).map(g => `- ${g}`).join('\n')
        : '- General GoDaddy Microsoft 365 Defederation';

      const savingsSummaryLine = estAnnualSavings >= 0
        ? `Estimated Annual Savings: ~$${estAnnualSavings.toLocaleString()}/yr`
        : `Estimated Plan Upgrade Difference: +$${Math.abs(estAnnualSavings).toLocaleString()}/yr`;

      descField.value = `We have approximately ${count} Microsoft 365 ${count === 1 ? 'user' : 'users'} currently on GoDaddy.\n\nCurrent GoDaddy Plan: ${gdName} ($${gdRate.toFixed(2)}/user/mo)\nTarget Microsoft Plan: ${msName} ($${msRate.toFixed(2)}/user/mo)\n${savingsSummaryLine}\n\nKey priorities:\n${goalsList}`;

      selectServiceAndScroll('GoDaddy Microsoft 365 — Want to Defederate');
    }

    window.onGoDaddyPlanChange = onGoDaddyPlanChange;
    window.updateEstimator = updateEstimator;
    window.togglePainPoint = togglePainPoint;
    window.applyEstimatorToForm = applyEstimatorToForm;

    godaddySelect.addEventListener('change', onGoDaddyPlanChange);
    msSelect.addEventListener('change', updateEstimator);
    userSlider.addEventListener('input', updateEstimator);

    // Initialize goal buttons
    document.querySelectorAll('.goal-btn').forEach(btn => {
      const goalText = btn.querySelector('span')?.textContent?.trim();
      if (goalText && selectedGoals.has(goalText)) {
        btn.className = 'goal-btn active';
        btn.setAttribute('aria-checked', 'true');
      }
    });

    updateEstimator();
  }

  // =========================================
  // Services Grid
  // =========================================

  function initServicesGrid() {
    const tabsContainer = document.getElementById('us-service-tabs');
    const grid = document.getElementById('us-services-grid');
    if (!tabsContainer || !grid) return;

    let activeCategory = 'all';

    function filterUSServices(category) {
      activeCategory = category;
      tabsContainer.querySelectorAll('.service-tab').forEach(tab => {
        if (tab.dataset.cat === category) {
          tab.className = 'service-tab active';
        } else {
          tab.className = 'service-tab';
        }
      });
      renderUSServices();
    }

    function renderUSServices() {
      const filtered = activeCategory === 'all'
        ? US_SERVICES
        : US_SERVICES.filter(s => s.category === activeCategory);

      grid.innerHTML = filtered.map(service => `
        <div class="service-card">
          <div>
            <div class="service-header">
              <div class="service-icon">${createIcon(service.icon, 24)}</div>
              <span class="service-badge">${escapeHtml(service.badge)}</span>
            </div>
            <h3 class="service-title">${escapeHtml(service.title)}</h3>
            <p class="service-desc">${escapeHtml(service.desc)}</p>
            <ul class="service-bullets">
              ${service.bullets.map(b => `
                <li><span class="icon">${createIcon('check', 14)}</span><span>${escapeHtml(b)}</span></li>
              `).join('')}
            </ul>
          </div>
          <button type="button" onclick="selectServiceAndScroll('${escapeHtml(service.ctaValue)}')" class="service-cta">
            <span>Request quote</span>
            ${createIcon('chevron-right', 14)}
          </button>
        </div>
      `).join('');

      initLucideIcons(grid);
    }

    window.filterUSServices = filterUSServices;
    tabsContainer.querySelectorAll('.service-tab').forEach(tab => {
      tab.addEventListener('click', () => filterUSServices(tab.dataset.cat));
    });

    renderUSServices();
  }

  // =========================================
  // FAQ Accordion
  // =========================================

  function initFAQ() {
    const container = document.getElementById('faq-accordion');
    if (!container) return;

    function renderFAQs() {
      container.innerHTML = FAQS.map((faq, idx) => {
        const num = String(idx + 1).padStart(2, '0');
        const isOpen = idx === 0;
        return `
          <div class="faq-item">
            <button type="button" onclick="toggleFAQ(${idx})" aria-expanded="${isOpen}" class="faq-question">
              <div class="faq-question-content">
                <span class="faq-number">${num}/</span>
                <span class="faq-text">${escapeHtml(faq.question)}</span>
              </div>
              <span id="faq-icon-${idx}" class="faq-icon ${isOpen ? 'rotate-180' : ''}">${createIcon('chevron-down', 16)}</span>
            </button>
            <div id="faq-panel-${idx}" class="faq-answer ${isOpen ? 'open' : ''}">
              ${escapeHtml(faq.answer)}
            </div>
          </div>
        `;
      }).join('');

      initLucideIcons(container);
    }

    window.toggleFAQ = function(idx) {
      const panel = document.getElementById(`faq-panel-${idx}`);
      const icon = document.getElementById(`faq-icon-${idx}`);
      if (!panel || !icon) return;

      const isHidden = panel.classList.toggle('open');
      panel.classList.toggle('hidden', !isHidden);
      icon.classList.toggle('rotate-180', isHidden);
      const btn = panel.previousElementSibling;
      if (btn) btn.setAttribute('aria-expanded', String(isHidden));
    };

    window.expandAllFAQs = function(expand) {
      FAQS.forEach((_, idx) => {
        const panel = document.getElementById(`faq-panel-${idx}`);
        const icon = document.getElementById(`faq-icon-${idx}`);
        if (!panel || !icon) return;
        panel.classList.toggle('open', expand);
        panel.classList.toggle('hidden', !expand);
        icon.classList.toggle('rotate-180', expand);
        const btn = panel.previousElementSibling;
        if (btn) btn.setAttribute('aria-expanded', String(expand));
      });
    };

    renderFAQs();
  }

  // =========================================
  // Scroll Spy for Sub-navigation
  // =========================================

  function initScrollSpy() {
    const links = document.querySelectorAll('.subnav-link');
    if (!links.length) return;

    const sectionIds = Array.from(links).map(l => l.dataset.spy).filter(Boolean);

    window.addEventListener('scroll', () => {
      const scrollPos = window.scrollY + 140;
      let currentId = sectionIds[0];

      sectionIds.forEach(id => {
        const sec = document.getElementById(id);
        if (sec && sec.offsetTop <= scrollPos) {
          currentId = id;
        }
      });

      links.forEach(link => {
        if (link.dataset.spy === currentId) {
          link.className = 'subnav-link active';
        } else {
          link.className = 'subnav-link';
        }
      });
    }, { passive: true });
  }

  // =========================================
  // Form Handling
  // =========================================

  function selectServiceAndScroll(serviceVal) {
    const selectEl = document.getElementById('lead-service');
    if (selectEl) {
      for (let i = 0; i < selectEl.options.length; i++) {
        if (selectEl.options[i].value === serviceVal) {
          selectEl.selectedIndex = i;
          break;
        }
      }
    }

    const formSection = document.getElementById('consultation-form');
    if (formSection) {
      formSection.scrollIntoView({ behavior: 'smooth' });
      setTimeout(() => {
        const nameInput = document.getElementById('lead-name');
        if (nameInput) nameInput.focus();
      }, 600);
    }
  }

  window.selectServiceAndScroll = selectServiceAndScroll;

  function initContactForm() {
    const form = document.getElementById('m365-lead-form');
    const successBox = document.getElementById('form-success-message');
    const summaryBox = document.getElementById('submission-summary-box');
    if (!form) return;

    form.addEventListener('submit', async (event) => {
      event.preventDefault();

      const name = document.getElementById('lead-name').value;
      const email = document.getElementById('lead-email').value;
      const company = document.getElementById('lead-company').value;
      const users = document.getElementById('lead-users').value;
      const service = document.getElementById('lead-service').value;
      const renewal = document.getElementById('lead-renewal').value;
      const desc = document.getElementById('lead-description').value;
      const contactMethod = document.querySelector('input[name="contact_method"]:checked')?.value || 'Business Email';

      // Show loading state
      const submitBtn = form.querySelector('button[type="submit"]');
      const originalBtnText = submitBtn.innerHTML;
      submitBtn.disabled = true;
      submitBtn.innerHTML = `${createIcon('rotate-ccw', 16, 'animate-spin')} Sending...`;

      try {
        const response = await fetch('php/contact.php', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
          },
          body: JSON.stringify({
            name, email, company, users, service, renewal, desc, contactMethod,
            delivery: document.querySelector('input[name="delivery"]:checked')?.value || 'email'
          })
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.error || 'Unable to send your message. Please try again.');
        }

        // Success - show summary
        summaryBox.innerHTML = `
          <div class="font-semibold text-ms-ink border-b border-slate-200 pb-2 mb-2">Submitted Request Summary</div>
          <div><span class="muted">Contact:</span> <strong class="text-ms-ink">${escapeHtml(name)}</strong> (${escapeHtml(email)})</div>
          <div><span class="muted">Organization:</span> <strong class="text-ms-ink">${escapeHtml(company)}</strong> (${escapeHtml(users)})</div>
          <div><span class="muted">Primary Service:</span> <strong class="blue">${escapeHtml(service)}</strong></div>
          <div><span class="muted">GoDaddy Status:</span> <strong class="text-ms-ink">${escapeHtml(renewal)}</strong></div>
          <div><span class="muted">Preferred Contact:</span> <strong class="text-ms-ink">${escapeHtml(contactMethod)}</strong></div>
          <div class="pt-1"><span class="muted block">Notes:</span> <p class="notes">${escapeHtml(desc)}</p></div>
        `;

        form.classList.add('hidden');
        successBox.classList.add('visible');
        initLucideIcons(summaryBox);
        window.scrollTo({ top: successBox.offsetTop - 100, behavior: 'smooth' });
      } catch (error) {
        alert(error.message);
      } finally {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalBtnText;
      }
    });

    // Reset form button
    window.resetLeadForm = function() {
      form.reset();
      successBox.classList.remove('visible');
      form.classList.remove('hidden');
    };
  }

  // =========================================
  // Modal
  // =========================================

  function initModal() {
    const modal = document.getElementById('privacy-modal');
    if (!modal) return;

    window.openPrivacyModal = function() {
      modal.classList.add('open');
    };

    window.closePrivacyModal = function() {
      modal.classList.remove('open');
    };

    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        closePrivacyModal();
      }
    });

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closePrivacyModal();
    });
  }

  // =========================================
  // Initialize All
  // =========================================

  document.addEventListener('DOMContentLoaded', () => {
    initLucideIcons();
    initHeroPathSwitcher();
    initArchitectureExplorer();
    initEstimator();
    initServicesGrid();
    initFAQ();
    initScrollSpy();
    initContactForm();
    initModal();

    // Smooth scroll for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
      anchor.addEventListener('click', function(e) {
        const targetId = this.getAttribute('href').slice(1);
        const target = document.getElementById(targetId);
        if (target) {
          e.preventDefault();
          target.scrollIntoView({ behavior: 'smooth' });
        }
      });
    });
  });
})();