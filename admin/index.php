<?php
require_once __DIR__ . '/auth.php';
header('X-Robots-Tag: noindex, nofollow');
$csrf = pt_csrf_token();
?>
<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="robots" content="noindex, nofollow" />
  <title>Admin Dashboard | Pranamya Tutorials</title>
  <link rel="icon" href="../assets/logo.png" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&family=Nunito:wght@700;800;900&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="assets/admin.css?v=6" />
</head>
<body data-csrf="<?php echo htmlspecialchars($csrf, ENT_QUOTES, 'UTF-8'); ?>">

  <!-- Auth / First-Run Setup Gate -->
  <div id="auth-screen" class="auth-screen" hidden>
    <div class="auth-card">
      <div class="auth-brand">
        <img src="../assets/logo.png" alt="" width="48" height="48" />
        <div>
          <h1>Pranamya <span>Tutorials</span></h1>
          <p id="auth-subtitle">Admin Dashboard</p>
        </div>
      </div>

      <form id="setup-form" class="auth-form" hidden>
        <div class="auth-banner">First-time setup: create your admin username and password. To prove you own this site, open <code>data/admin_setup.json</code> in your hosting File Manager and copy the setup code from it.</div>
        <label for="setup-code">Setup Code</label>
        <input id="setup-code" name="setup_code" type="text" required autocomplete="off" spellcheck="false" placeholder="From data/admin_setup.json" />
        <label for="setup-user">Admin Username</label>
        <input id="setup-user" name="username" type="text" value="admin" minlength="3" required autocomplete="username" />
        <label for="setup-pass">Password (min 8 characters)</label>
        <input id="setup-pass" name="password" type="password" minlength="8" required autocomplete="new-password" placeholder="Choose a strong password" />
        <label for="setup-pass2">Confirm Password</label>
        <input id="setup-pass2" name="password_confirm" type="password" minlength="8" required autocomplete="new-password" placeholder="Re-enter password" />
        <p class="auth-error" id="setup-error" role="alert"></p>
        <button type="submit" class="btn btn-primary btn-full">Create Admin Account</button>
      </form>

      <form id="login-form" class="auth-form" hidden>
        <label for="login-user">Username</label>
        <input id="login-user" name="username" type="text" required autocomplete="username" placeholder="admin" />
        <label for="login-pass">Password</label>
        <input id="login-pass" name="password" type="password" required autocomplete="current-password" placeholder="Enter your password" />
        <p class="auth-error" id="login-error" role="alert"></p>
        <button type="submit" class="btn btn-primary btn-full">Sign In to Dashboard</button>
      </form>

      <a class="auth-back" href="../index.html">← Back to pranamyatutorials.com</a>
    </div>
  </div>

  <!-- Main Admin Shell -->
  <div id="app-shell" class="app-shell" hidden>
    <div id="sidebar-backdrop" class="sidebar-backdrop" hidden></div>
    <aside id="sidebar" class="sidebar" aria-label="Admin navigation">
      <div class="sidebar-brand">
        <img src="../assets/logo.png" alt="" width="40" height="40" />
        <div>
          <strong>Pranamya</strong>
          <small>Admin Panel</small>
        </div>
      </div>

      <nav class="sidebar-nav">
        <button type="button" class="nav-item active" data-view="overview">
          <svg class="ico nav-ico" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg> Overview &amp; Analytics
        </button>
        <button type="button" class="nav-item" data-view="visitors">
          <svg class="ico nav-ico" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="8" r="4"/><path d="M2 21c0-4 3-6 7-6s7 2 7 6M16 4.3a4 4 0 0 1 0 7.4M19 15.5c2 .8 3 2.7 3 5.5"/></svg> Site Visitors
        </button>
        <button type="button" class="nav-item" data-view="enquiries">
          <svg class="ico nav-ico" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1M9 10h6M9 14h6"/></svg> Enquiries CRM
          <span class="nav-badge" id="nav-new-badge" hidden>0</span>
        </button>
        <button type="button" class="nav-item" data-view="leadgen">
          <svg class="ico nav-ico" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/></svg> Lead Generation
        </button>
        <button type="button" class="nav-item" data-view="cms">
          <svg class="ico nav-ico" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20l1-4L16.5 4.5a2.1 2.1 0 0 1 3 3L8 19z"/><path d="M14.5 6.5l3 3"/></svg> Website CMS
        </button>
        <button type="button" class="nav-item" data-view="gallery">
          <svg class="ico nav-ico" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.5" cy="9.5" r="1.5"/><path d="M21 16l-5-5L5 20"/></svg> Photo Gallery
        </button>
        <button type="button" class="nav-item" data-view="settings">
          <svg class="ico nav-ico" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg> Security &amp; Settings
        </button>
      </nav>

      <div class="sidebar-footer">
        <a href="../index.html" target="_blank" rel="noreferrer" class="sidebar-link">View Live Site ↗</a>
        <button type="button" id="logout-btn" class="sidebar-logout">Sign Out</button>
      </div>
    </aside>

    <div class="main-area">
      <header class="topbar">
        <div class="topbar-left">
          <button type="button" id="mobile-menu-btn" class="icon-btn" aria-label="Toggle menu"><svg class="ico" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg></button>
          <h2 id="view-title">Overview &amp; Analytics</h2>
        </div>
        <div class="topbar-right">
          <button type="button" id="refresh-btn" class="btn btn-ghost"><svg class="ico" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 11a8 8 0 1 0-2.3 6.3"/><path d="M20 5v6h-6"/></svg> Refresh</button>
          <span class="user-pill" id="admin-user-pill">admin</span>
        </div>
      </header>

      <main class="content">
        <!-- VIEW 1: OVERVIEW & ANALYTICS -->
        <section id="view-overview" class="view-section">
          <div class="kpi-grid">
            <div class="kpi-card">
              <span class="kpi-label">Total Enquiries</span>
              <strong class="kpi-value" id="kpi-total">0</strong>
              <small class="kpi-sub">All recorded leads</small>
            </div>
            <div class="kpi-card kpi-accent">
              <span class="kpi-label">New / Uncontacted</span>
              <strong class="kpi-value" id="kpi-new">0</strong>
              <small class="kpi-sub">Needs follow-up</small>
            </div>
            <div class="kpi-card">
              <span class="kpi-label">Demo Scheduled</span>
              <strong class="kpi-value" id="kpi-demo">0</strong>
              <small class="kpi-sub">Upcoming trial classes</small>
            </div>
            <div class="kpi-card kpi-success">
              <span class="kpi-label">Enrolled</span>
              <strong class="kpi-value" id="kpi-enrolled">0</strong>
              <small class="kpi-sub" id="kpi-conv">0% conversion rate</small>
            </div>
          </div>

          <div class="charts-grid">
            <div class="panel">
              <div class="panel-head">
                <h3>Enquiries by Class &amp; Board</h3>
                <span class="panel-meta">Distribution</span>
              </div>
              <div id="course-chart" class="bar-chart"></div>
            </div>
            <div class="panel">
              <div class="panel-head">
                <h3>Lead Pipeline Status</h3>
                <span class="panel-meta">Funnel</span>
              </div>
              <div id="status-chart" class="bar-chart"></div>
            </div>
          </div>

          <div class="panel">
            <div class="panel-head">
              <h3>Recent Enquiries</h3>
              <button type="button" class="btn btn-ghost btn-sm" id="goto-enquiries-btn">View All →</button>
            </div>
            <div class="table-wrap">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Course</th>
                    <th>Phone</th>
                    <th>Status</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody id="recent-enquiries-body"></tbody>
              </table>
            </div>
          </div>
        </section>

        <!-- VIEW 1.5: SITE VISITORS -->
        <section id="view-visitors" class="view-section" hidden>
          <div class="kpi-grid">
            <div class="kpi-card">
              <span class="kpi-label">Site Visitors Today</span>
              <strong class="kpi-value" id="kpi-visitors-today">0</strong>
              <small class="kpi-sub">Each device counts once a day</small>
            </div>
            <div class="kpi-card">
              <span class="kpi-label">Visitors, Last 7 Days</span>
              <strong class="kpi-value" id="kpi-visitors-7">0</strong>
              <small class="kpi-sub">Sum of daily visitors</small>
            </div>
            <div class="kpi-card">
              <span class="kpi-label">Visitors, Last 30 Days</span>
              <strong class="kpi-value" id="kpi-visitors-30">0</strong>
              <small class="kpi-sub">Sum of daily visitors</small>
            </div>
            <div class="kpi-card">
              <span class="kpi-label">Page Views, Last 30 Days</span>
              <strong class="kpi-value" id="kpi-views-30">0</strong>
              <small class="kpi-sub">All pages opened</small>
            </div>
          </div>

          <div class="charts-grid">
            <div class="panel">
              <div class="panel-head">
                <h3>Daily Site Visitors</h3>
                <span class="panel-meta">Last 14 days</span>
              </div>
              <div id="visitors-chart" class="bar-chart"></div>
            </div>
            <div class="panel">
              <div class="panel-head">
                <h3>Most Viewed Pages</h3>
                <span class="panel-meta">Last 30 days</span>
              </div>
              <div id="pages-chart" class="bar-chart"></div>
            </div>
          </div>
        </section>

        <!-- VIEW 2: ENQUIRIES CRM -->
        <section id="view-enquiries" class="view-section" hidden>
          <div class="panel">
            <div class="toolbar">
              <div class="toolbar-filters">
                <input type="search" id="crm-search" placeholder="Search student, parent, phone, ID…" />
                <select id="crm-status-filter" aria-label="Filter by status">
                  <option value="">All Statuses</option>
                  <option value="New">New</option>
                  <option value="Contacted">Contacted</option>
                  <option value="Demo Scheduled">Demo Scheduled</option>
                  <option value="Enrolled">Enrolled</option>
                  <option value="Closed">Closed</option>
                </select>
                <select id="crm-course-filter" aria-label="Filter by course">
                  <option value="">All Courses</option>
                </select>
              </div>
              <div class="toolbar-actions">
                <button type="button" id="add-enquiry-btn" class="btn btn-primary">+ Add Enquiry</button>
                <a href="api.php?action=export_csv" class="btn btn-ghost"><svg class="ico" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11M7 11l5 5 5-5M4 20h16"/></svg> Export CSV</a>
              </div>
            </div>

            <div class="table-wrap">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>Student &amp; Parent</th>
                    <th>Course &amp; Source</th>
                    <th>Contact</th>
                    <th>Status</th>
                    <th>Notes</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody id="crm-table-body"></tbody>
              </table>
            </div>
          </div>
        </section>

        <!-- VIEW 2.5: LEAD GENERATION -->
        <section id="view-leadgen" class="view-section" hidden>
          <div class="charts-grid">
            <div class="panel">
              <div class="panel-head">
                <h3>Lead Attribution by Source</h3>
                <span class="panel-meta">Channels</span>
              </div>
              <div id="source-chart" class="bar-chart"></div>
            </div>

            <div class="panel">
              <div class="panel-head">
                <h3>UTM Campaign Link Builder</h3>
                <span class="panel-meta">Trackable Links</span>
              </div>
              <p class="muted" style="margin-bottom:12px;">Create tracked links for Google Maps, Instagram bio, WhatsApp Status, Justdial, or printed Rajajinagar flyers. Every enquiry from these links auto-tags its source in your CRM.</p>
              <div class="form-grid two-col">
                <div>
                  <label for="utm-page">Target Page</label>
                  <select id="utm-page">
                    <option value="https://pranamyatutorials.com/">Homepage</option>
                    <option value="https://pranamyatutorials.com/sslc-class-10-coaching-rajajinagar.html">Class 10 / SSLC Page</option>
                    <option value="https://pranamyatutorials.com/puc-coaching-rajajinagar.html">1st &amp; 2nd PUC Page</option>
                    <option value="https://pranamyatutorials.com/classes-8-9-tuition-rajajinagar.html">Classes 8 &amp; 9 Page</option>
                    <option value="https://pranamyatutorials.com/contact.html">Contact &amp; Demo Page</option>
                  </select>
                </div>
                <div>
                  <label for="utm-source">Channel / Source</label>
                  <select id="utm-source">
                    <option value="google-maps">Google Business / Maps</option>
                    <option value="instagram">Instagram</option>
                    <option value="whatsapp-status">WhatsApp Status</option>
                    <option value="justdial">Justdial / Directory</option>
                    <option value="flyer-qr">Printed Flyer / Poster</option>
                    <option value="referral">Parent Referral</option>
                  </select>
                </div>
              </div>
              <div style="margin-top:10px;">
                <label for="utm-campaign">Campaign Name</label>
                <input id="utm-campaign" type="text" value="admissions-2026" placeholder="e.g. sslc-batch-2026" />
              </div>
              <div style="margin-top:10px;">
                <label for="utm-output">Generated Tracking URL</label>
                <div style="display:flex;gap:8px;">
                  <input id="utm-output" type="text" readonly />
                  <button type="button" id="copy-utm-btn" class="btn btn-primary" style="white-space:nowrap;">Copy Link</button>
                </div>
              </div>
            </div>
          </div>

          <div class="panel">
            <div class="panel-head">
              <h3>Website Callback Lead-Capture Widget</h3>
              <button type="button" id="save-leadgen-btn" class="btn btn-primary btn-sm">Save Widget Settings</button>
            </div>
            <div class="form-grid two-col">
              <label class="checkbox-row" style="grid-column:1/-1;">
                <input type="checkbox" id="lg-cb-enabled" />
                <span>Show floating "Free Callback" lead-capture button on the homepage</span>
              </label>
              <div>
                <label for="lg-cb-btn">Floating Button Label</label>
                <input id="lg-cb-btn" type="text" />
              </div>
              <div>
                <label for="lg-cb-title">Popup Headline</label>
                <input id="lg-cb-title" type="text" />
              </div>
              <div style="grid-column:1/-1;">
                <label for="lg-cb-sub">Popup Subtitle</label>
                <input id="lg-cb-sub" type="text" />
              </div>
            </div>
          </div>

          <div class="panel">
            <div class="panel-head">
              <h3>Quick WhatsApp Follow-Up Queue</h3>
              <select id="lg-template-select" style="max-width:240px;" aria-label="Choose WhatsApp template"></select>
            </div>
            <p class="muted" style="margin-bottom:12px;">Leads with status <strong>New</strong> or <strong>Contacted</strong> ready for instant 1-click WhatsApp follow-up using your selected template.</p>
            <div class="table-wrap">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Course</th>
                    <th>Source</th>
                    <th>Status</th>
                    <th>Instant Outreach</th>
                  </tr>
                </thead>
                <tbody id="followup-queue-body"></tbody>
              </table>
            </div>
          </div>
        </section>

        <!-- VIEW 3: WEBSITE CMS -->
        <section id="view-cms" class="view-section" hidden>
          <div class="cms-header">
            <div class="cms-tabs" role="tablist">
              <button type="button" class="cms-tab active" data-cms-tab="general">Announcement &amp; Contact</button>
              <button type="button" class="cms-tab" data-cms-tab="hero">Homepage Hero</button>
              <button type="button" class="cms-tab" data-cms-tab="courses">Courses (8–12)</button>
              <button type="button" class="cms-tab" data-cms-tab="faculty">Faculty</button>
              <button type="button" class="cms-tab" data-cms-tab="faqs">FAQs</button>
            </div>
            <button type="button" id="save-cms-btn" class="btn btn-primary">Save Website Changes</button>
          </div>

          <!-- CMS Tab: General & Contact -->
          <div id="cms-tab-general" class="cms-pane">
            <div class="panel">
              <h3>Top Announcement Banner</h3>
              <div class="form-grid">
                <label class="checkbox-row">
                  <input type="checkbox" id="cms-ann-enabled" />
                  <span>Show top announcement bar on website</span>
                </label>
                <div>
                  <label for="cms-ann-text">Banner Message</label>
                  <input id="cms-ann-text" type="text" />
                </div>
                <div>
                  <label for="cms-ann-cta">CTA Link Label</label>
                  <input id="cms-ann-cta" type="text" />
                </div>
              </div>
            </div>

            <div class="panel">
              <h3>Institute Contact Details</h3>
              <div class="form-grid two-col">
                <div>
                  <label for="cms-phone1">Primary Phone</label>
                  <input id="cms-phone1" type="text" />
                </div>
                <div>
                  <label for="cms-whatsapp">WhatsApp Number (with 91)</label>
                  <input id="cms-whatsapp" type="text" />
                </div>
                <div>
                  <label for="cms-phone2">Secondary Phone</label>
                  <input id="cms-phone2" type="text" />
                </div>
                <div>
                  <label for="cms-phone3">Third Phone</label>
                  <input id="cms-phone3" type="text" />
                </div>
                <div>
                  <label for="cms-email">Email Address</label>
                  <input id="cms-email" type="email" />
                </div>
                <div>
                  <label for="cms-address">Street Address</label>
                  <input id="cms-address" type="text" />
                </div>
              </div>
            </div>
          </div>

          <!-- CMS Tab: Homepage Hero -->
          <div id="cms-tab-hero" class="cms-pane" hidden>
            <div class="panel">
              <h3>Hero Photo</h3>
              <div class="hero-photo-row">
                <img id="hero-photo-preview" alt="Current hero photo" />
                <div>
                  <p class="muted">The big photo at the top of the homepage. A wide (landscape) photo works best.</p>
                  <div class="photo-actions">
                    <label class="btn btn-ghost btn-sm file-btn">Change Photo<input type="file" id="hero-photo-input" accept="image/jpeg,image/png,image/webp" /></label>
                    <button type="button" class="btn btn-ghost btn-sm" id="hero-photo-reset">Use Original Photo</button>
                  </div>
                </div>
              </div>
            </div>
            <div class="panel">
              <h3>Hero Text</h3>
              <p class="muted" style="margin-bottom:12px;">Leave a box empty to go back to the original wording.</p>
              <div class="form-grid two-col" id="hero-fields"></div>
            </div>
          </div>

          <!-- CMS Tab: Courses -->
          <div id="cms-tab-courses" class="cms-pane" hidden>
            <div class="panel-actions-bar">
              <p class="muted">Changes appear in the homepage course section. Added courses also appear in the enquiry forms. The separate class pages have their own text.</p>
              <button type="button" id="add-course-btn" class="btn btn-ghost">+ Add Course</button>
            </div>
            <div id="cms-courses-list" class="stack"></div>
          </div>

          <!-- CMS Tab: Faculty -->
          <div id="cms-tab-faculty" class="cms-pane" hidden>
            <div class="panel-actions-bar">
              <p class="muted">Changes reflect dynamically on the homepage faculty cards and profile dialog.</p>
              <button type="button" id="add-faculty-btn" class="btn btn-ghost">+ Add Faculty Member</button>
            </div>
            <div id="cms-faculty-list" class="stack"></div>
          </div>

          <!-- CMS Tab: FAQs -->
          <div id="cms-tab-faqs" class="cms-pane" hidden>
            <div class="panel-actions-bar">
              <p class="muted">Edit or add frequently asked questions shown on the homepage.</p>
              <button type="button" id="add-faq-btn" class="btn btn-ghost">+ Add FAQ Item</button>
            </div>
            <div id="cms-faqs-list" class="stack"></div>
          </div>
        </section>

        <!-- VIEW 4: SETTINGS & SECURITY -->
        <section id="view-gallery" class="view-section" hidden>
          <div class="panel-actions-bar">
            <p class="muted">The first six photos also appear on the homepage. Get parents' permission before adding photos of students.</p>
            <div class="photo-actions">
              <label class="btn btn-ghost file-btn">+ Add Photos<input type="file" id="gallery-input" accept="image/jpeg,image/png,image/webp" multiple /></label>
              <button type="button" class="btn btn-primary" id="save-gallery-btn">Save Gallery</button>
            </div>
          </div>
          <div id="gallery-list" class="gallery-admin-grid"></div>
        </section>

        <section id="view-settings" class="view-section" hidden>
          <div class="charts-grid">
            <div class="panel">
              <h3>Change Admin Password</h3>
              <form id="password-form" class="stack">
                <div>
                  <label for="pw-current">Current Password</label>
                  <input id="pw-current" type="password" required autocomplete="current-password" />
                </div>
                <div>
                  <label for="pw-new">New Password (min 8 characters)</label>
                  <input id="pw-new" type="password" minlength="8" required autocomplete="new-password" />
                </div>
                <div>
                  <label for="pw-confirm">Confirm New Password</label>
                  <input id="pw-confirm" type="password" minlength="8" required autocomplete="new-password" />
                </div>
                <button type="submit" class="btn btn-primary">Update Password</button>
              </form>
            </div>

            <div class="panel">
              <h3>Quick SEO &amp; Live Links</h3>
              <ul class="quick-links-list">
                <li><a href="../index.html" target="_blank" rel="noreferrer">Homepage (pranamyatutorials.com) ↗</a></li>
                <li><a href="../sitemap.xml" target="_blank" rel="noreferrer">XML Sitemap (/sitemap.xml) ↗</a></li>
                <li><a href="../robots.txt" target="_blank" rel="noreferrer">Robots Policy (/robots.txt) ↗</a></li>
                <li><a href="../llms.txt" target="_blank" rel="noreferrer">AI Summary (/llms.txt) ↗</a></li>
                <li><a href="../.well-known/mcp/server-card.json" target="_blank" rel="noreferrer">MCP Server Card ↗</a></li>
              </ul>
              <p class="muted" style="margin-top:14px;">All JSON data files inside <code>/data/</code> are blocked from public download via <code>data/.htaccess</code> and excluded from GitHub Actions overwrites.</p>
            </div>
          </div>
        </section>
      </main>
    </div>
  </div>

  <!-- Modal: Add Enquiry -->
  <dialog id="add-enquiry-modal" class="modal">
    <form id="add-enquiry-form" class="modal-card">
      <div class="modal-head">
        <h3>Add New Enquiry</h3>
        <button type="button" class="icon-btn" data-close-modal="add-enquiry-modal" aria-label="Close"><svg class="ico" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
      </div>
      <div class="form-grid two-col">
        <div>
          <label for="add-student">Student Name *</label>
          <input id="add-student" name="student_name" required />
        </div>
        <div>
          <label for="add-parent">Parent Name</label>
          <input id="add-parent" name="parent_name" />
        </div>
        <div>
          <label for="add-phone">Phone Number *</label>
          <input id="add-phone" name="phone" type="tel" inputmode="numeric" placeholder="10-digit mobile number" required />
        </div>
        <div>
          <label for="add-email">Email</label>
          <input id="add-email" name="email" type="email" />
        </div>
        <div>
          <label for="add-course">Class &amp; Board *</label>
          <select id="add-course" name="course" required>
            <option value="Class 8 – Karnataka State">Class 8 – Karnataka State</option>
            <option value="Class 8 – CBSE">Class 8 – CBSE</option>
            <option value="Class 8 – ICSE">Class 8 – ICSE</option>
            <option value="Class 9 – Karnataka State">Class 9 – Karnataka State</option>
            <option value="Class 9 – CBSE">Class 9 – CBSE</option>
            <option value="Class 9 – ICSE">Class 9 – ICSE</option>
            <option value="Class 10 / SSLC – Karnataka State">Class 10 / SSLC – Karnataka State</option>
            <option value="Class 10 – CBSE">Class 10 – CBSE</option>
            <option value="Class 10 – ICSE">Class 10 – ICSE</option>
            <option value="1st PUC – Science">1st PUC – Science</option>
            <option value="1st PUC – Commerce">1st PUC – Commerce</option>
            <option value="2nd PUC – Science">2nd PUC – Science</option>
            <option value="2nd PUC – Commerce">2nd PUC – Commerce</option>
          </select>
        </div>
        <div>
          <label for="add-source">Lead Source</label>
          <select id="add-source" name="source">
            <option value="Walk-in">Walk-in</option>
            <option value="Phone Call">Phone Call</option>
            <option value="WhatsApp">WhatsApp</option>
            <option value="Referral">Referral</option>
            <option value="Website">Website</option>
          </select>
        </div>
      </div>
      <div style="margin-top:12px;">
        <label for="add-notes">Counselor Notes / Message</label>
        <textarea id="add-notes" name="notes" rows="3" placeholder="Demo date, batch preference, or follow-up notes…"></textarea>
      </div>
      <div class="modal-foot">
        <button type="button" class="btn btn-ghost" data-close-modal="add-enquiry-modal">Cancel</button>
        <button type="submit" class="btn btn-primary">Save Enquiry</button>
      </div>
    </form>
  </dialog>

  <!-- Modal: Edit Enquiry Notes -->
  <dialog id="notes-modal" class="modal">
    <form id="notes-form" class="modal-card">
      <div class="modal-head">
        <h3 id="notes-modal-title">Edit Notes</h3>
        <button type="button" class="icon-btn" data-close-modal="notes-modal" aria-label="Close"><svg class="ico" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
      </div>
      <input type="hidden" id="notes-enquiry-id" />
      <p class="muted" id="notes-enquiry-msg" style="margin-bottom:12px;"></p>
      <label for="notes-textarea">Internal Counselor Notes</label>
      <textarea id="notes-textarea" rows="4" placeholder="Add call summary, demo schedule, fee discussion…"></textarea>
      <div class="modal-foot">
        <button type="button" class="btn btn-ghost" data-close-modal="notes-modal">Cancel</button>
        <button type="submit" class="btn btn-primary">Save Notes</button>
      </div>
    </form>
  </dialog>

  <div id="toast" class="toast" role="status" aria-live="polite" hidden></div>

  <script src="../phone-input.js" defer></script>
  <script src="assets/admin.js?v=9" defer></script>
</body>
</html>
