/**
 * Admin Control Center Controller (ES Module)
 * Manages all portfolio content, section headers/titles, per-tile visibility,
 * SEO metadata, passcode updates, live localStorage sync, and content.js/JSON export.
 */

import {
  getActiveContent,
  getActiveFeatureFlags,
  saveActiveContent,
  saveActiveFeatureFlags,
  resetPortfolioStorage
} from './data/content.js';

let currentContent = null;
let currentFlags = null;

function escapeHtml(value) {
  if (value === null || value === undefined) return '';
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

document.addEventListener('DOMContentLoaded', () => {
  initAuth();

  currentContent = getActiveContent();
  currentFlags = getActiveFeatureFlags();

  initTabs();
  renderTogglesTab();
  renderHeroTab();
  renderAboutTab();
  renderExperienceTab();
  renderProjectsTab();
  renderSkillsTab();
  renderContactTab();
  renderDeployTab();

  document.getElementById('btn-save-all')?.addEventListener('click', saveAllData);

  if (window.lucide && typeof window.lucide.createIcons === 'function') {
    window.lucide.createIcons();
  }
});

/* ==========================================================================
   AUTHENTICATION GATE
   ========================================================================== */
function initAuth() {
  const loginOverlay = document.getElementById('login-overlay');
  const adminPanel = document.getElementById('admin-panel');
  const loginForm = document.getElementById('login-form');
  const passcodeInput = document.getElementById('passcode-input');
  const loginError = document.getElementById('login-error');
  const btnLogout = document.getElementById('btn-logout');

  const isAuthenticated = sessionStorage.getItem('portfolio_admin_auth') === 'true';
  if (isAuthenticated) {
    loginOverlay.style.display = 'none';
    adminPanel.style.display = 'flex';
  } else {
    loginOverlay.style.display = 'flex';
    adminPanel.style.display = 'none';
  }

  loginForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const entered = passcodeInput.value.trim();
    const storedPass = localStorage.getItem('portfolio_admin_passcode') || 'admin123';

    if (entered === storedPass) {
      sessionStorage.setItem('portfolio_admin_auth', 'true');
      loginOverlay.style.display = 'none';
      adminPanel.style.display = 'flex';
      loginError.style.display = 'none';
      showToast('Authenticated successfully.');
    } else {
      loginError.style.display = 'block';
      passcodeInput.value = '';
      passcodeInput.focus();
    }
  });

  btnLogout?.addEventListener('click', () => {
    sessionStorage.removeItem('portfolio_admin_auth');
    adminPanel.style.display = 'none';
    loginOverlay.style.display = 'flex';
    if (passcodeInput) {
      passcodeInput.value = '';
      passcodeInput.focus();
    }
    showToast('Logged out of Admin Control Center.');
  });
}

/* ==========================================================================
   TABS NAVIGATION
   ========================================================================== */
function initTabs() {
  const sidebarItems = [...document.querySelectorAll('.sidebar-item')];
  const tabViews = document.querySelectorAll('.admin-tab-view');

  function activateTab(item) {
    const tabKey = item.getAttribute('data-tab');

    sidebarItems.forEach(i => {
      const isCurrent = i === item;
      i.classList.toggle('active', isCurrent);
      i.setAttribute('aria-selected', isCurrent ? 'true' : 'false');
    });
    tabViews.forEach(v => v.classList.remove('active'));
    document.getElementById(`view-${tabKey}`)?.classList.add('active');

    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      window.lucide.createIcons();
    }
  }

  sidebarItems.forEach((item, idx) => {
    item.addEventListener('click', () => activateTab(item));
    item.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
        e.preventDefault();
        const next = sidebarItems[(idx + 1) % sidebarItems.length];
        next.focus();
        activateTab(next);
      } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
        e.preventDefault();
        const prev = sidebarItems[(idx - 1 + sidebarItems.length) % sidebarItems.length];
        prev.focus();
        activateTab(prev);
      }
    });
  });
}

/* ==========================================================================
   TAB 1: VISIBILITY, SECTION HEADERS & UI TOGGLES
   ========================================================================== */
function renderTogglesTab() {
  const secContainer = document.getElementById('sections-toggles-grid');
  const headersContainer = document.getElementById('section-headers-grid');
  const featContainer = document.getElementById('features-toggles-grid');
  if (!secContainer || !headersContainer || !featContainer) return;

  const sectionsConfig = [
    { id: 'hero', name: 'Hero Section', desc: 'Name, role, value statement, and primary CTAs.' },
    { id: 'about', name: 'About Section', desc: 'Background biography and location/status card.' },
    { id: 'experience', name: 'Experience Section', desc: 'Work history cards and impact bullets.' },
    { id: 'projects', name: 'Projects Section', desc: '2-column project tiles and case studies.' },
    { id: 'skills', name: 'Skills Section', desc: 'Grouped technical skill tiles.' },
    { id: 'contact', name: 'Contact Section', desc: 'Direct mailto CTA and social links.' }
  ];

  secContainer.innerHTML = sectionsConfig.map(s => {
    const isChecked = currentFlags.sections?.[s.id] !== false;
    return `
      <div class="toggle-card">
        <div class="toggle-card-info">
          <span class="toggle-card-title">${escapeHtml(s.name)}</span>
          <span class="toggle-card-desc">${escapeHtml(s.desc)}</span>
        </div>
        <label class="toggle-switch">
          <input type="checkbox" data-toggle-type="sections" data-toggle-key="${escapeHtml(s.id)}" ${isChecked ? 'checked' : ''}>
          <span class="toggle-slider"></span>
        </label>
      </div>
    `;
  }).join('');

  const headerSections = [
    { id: 'about', name: 'About' },
    { id: 'experience', name: 'Experience' },
    { id: 'projects', name: 'Projects' },
    { id: 'skills', name: 'Skills' },
    { id: 'contact', name: 'Contact' }
  ];

  headersContainer.innerHTML = headerSections.map(s => {
    const secData = currentContent.sections?.[s.id] || {};
    const titleVal = s.id === 'contact' ? (currentContent.contact?.heading || secData.title || s.name) : (secData.title || '');
    const vis = currentFlags.sectionHeaders?.[s.id] || { showLabel: true, showTitle: true };
    return `
      <div class="section-header-row" data-sec-id="${escapeHtml(s.id)}">
        <div class="section-header-name">${escapeHtml(s.name)}</div>
        <label class="admin-field">
          <span class="admin-label">Small Label</span>
          <input type="text" class="admin-input sec-label-input" value="${escapeHtml(secData.label || s.name)}">
        </label>
        <label class="admin-field">
          <span class="admin-label">Section Title</span>
          <input type="text" class="admin-input sec-title-input" value="${escapeHtml(titleVal)}">
        </label>
        <div class="section-header-switches">
          <label class="inline-toggle-label">
            <span>Label</span>
            <span class="toggle-switch">
              <input type="checkbox" class="sec-show-label" ${vis.showLabel !== false ? 'checked' : ''}>
              <span class="toggle-slider"></span>
            </span>
          </label>
          <label class="inline-toggle-label">
            <span>Title</span>
            <span class="toggle-switch">
              <input type="checkbox" class="sec-show-title" ${vis.showTitle !== false ? 'checked' : ''}>
              <span class="toggle-slider"></span>
            </span>
          </label>
        </div>
      </div>
    `;
  }).join('');

  document.getElementById('btn-save-section-headers')?.addEventListener('click', () => {
    currentContent.sections = currentContent.sections || {};
    currentFlags.sectionHeaders = currentFlags.sectionHeaders || {};

    headersContainer.querySelectorAll('.section-header-row').forEach(row => {
      const secId = row.getAttribute('data-sec-id');
      const label = row.querySelector('.sec-label-input').value.trim();
      const title = row.querySelector('.sec-title-input').value.trim();
      const showLabel = row.querySelector('.sec-show-label').checked;
      const showTitle = row.querySelector('.sec-show-title').checked;

      currentContent.sections[secId] = { label, title };
      if (secId === 'contact') {
        currentContent.contact = currentContent.contact || {};
        currentContent.contact.heading = title;
        setValue('contact-heading', title);
      }
      currentFlags.sectionHeaders[secId] = { showLabel, showTitle };
    });

    saveActiveContent(currentContent);
    saveActiveFeatureFlags(currentFlags);
    showToast('Section labels, titles, and header visibility saved.');
  });

  const featuresConfig = [
    { id: 'availabilityBadge', name: 'Hero Availability Pill', desc: 'Green availability badge above hero name.' },
    { id: 'heroProjectsBtn', name: 'Hero Projects Button', desc: 'Primary CTA button linking to #projects.' },
    { id: 'resumeDownload', name: 'Resume Download Buttons', desc: 'Resume PDF links in hero and mobile drawer.' },
    { id: 'heroSocials', name: 'Hero Social Row', desc: 'GitHub, LinkedIn, and Email links in hero.' },
    { id: 'aboutMeta', name: 'About Location & Status Box', desc: 'Side metadata box in the About section.' },
    { id: 'projectThumbnails', name: 'Project Card Thumbnails', desc: '16:9 cover images inside project tiles.' },
    { id: 'caseStudyModal', name: 'Case Study Modals', desc: 'Case Study buttons and modal dialogs on projects.' },
    { id: 'contactSocials', name: 'Contact Social Buttons', desc: 'GitHub and LinkedIn buttons in Contact card.' },
    { id: 'themeToggle', name: 'Theme Switcher', desc: 'Light/Dark theme toggle button in header.' },
    { id: 'footer', name: 'Site Footer', desc: 'Show or hide the entire bottom footer.' },
    { id: 'footerSitemap', name: 'Footer Sitemap Link', desc: 'Show sitemap.xml link in the footer.' },
    { id: 'footerBackToTop', name: 'Footer Top Button', desc: 'Show the Back to Top button in the footer.' }
  ];

  featContainer.innerHTML = featuresConfig.map(f => {
    const isChecked = currentFlags.features?.[f.id] !== false;
    return `
      <div class="toggle-card">
        <div class="toggle-card-info">
          <span class="toggle-card-title">${escapeHtml(f.name)}</span>
          <span class="toggle-card-desc">${escapeHtml(f.desc)}</span>
        </div>
        <label class="toggle-switch">
          <input type="checkbox" data-toggle-type="features" data-toggle-key="${escapeHtml(f.id)}" ${isChecked ? 'checked' : ''}>
          <span class="toggle-slider"></span>
        </label>
      </div>
    `;
  }).join('');

  document.querySelectorAll('input[data-toggle-type]').forEach(input => {
    input.addEventListener('change', () => {
      const type = input.getAttribute('data-toggle-type');
      const key = input.getAttribute('data-toggle-key');
      const isEnabled = input.checked;

      if (!currentFlags[type]) currentFlags[type] = {};
      currentFlags[type][key] = isEnabled;

      saveActiveFeatureFlags(currentFlags);
      showToast(`${key} ${isEnabled ? 'shown' : 'hidden'}.`);
    });
  });
}

/* ==========================================================================
   TAB 2: PROFILE & HERO
   ========================================================================== */
function renderHeroTab() {
  const form = document.getElementById('form-hero');
  if (!form) return;

  const { profile = {}, hero = {} } = currentContent;

  setValue('hero-name', profile.name || '');
  setValue('hero-role-tag', profile.roleTag || profile.title || '');
  setValue('hero-value-prop', hero.valueProp || '');
  setValue('hero-projects-cta', hero.projectsCtaText || 'View Projects');
  setValue('hero-resume-cta', hero.resumeCtaText || 'Resume');
  setValue('hero-availability', profile.availability || '');
  setValue('hero-location', profile.location || '');
  setValue('hero-email', profile.email || '');
  setValue('hero-resume-url', profile.resumeUrl || 'assets/resume.pdf');
  setValue('hero-github', profile.github || '');
  setValue('hero-linkedin', profile.linkedin || '');

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    currentContent.profile = currentContent.profile || {};
    currentContent.profile.name = getValue('hero-name');
    currentContent.profile.roleTag = getValue('hero-role-tag');
    currentContent.profile.title = getValue('hero-role-tag');
    currentContent.profile.availability = getValue('hero-availability');
    currentContent.profile.location = getValue('hero-location');
    currentContent.profile.email = getValue('hero-email');
    currentContent.profile.resumeUrl = getValue('hero-resume-url');
    currentContent.profile.github = getValue('hero-github');
    currentContent.profile.linkedin = getValue('hero-linkedin');

    currentContent.hero = {
      valueProp: getValue('hero-value-prop'),
      projectsCtaText: getValue('hero-projects-cta') || 'View Projects',
      resumeCtaText: getValue('hero-resume-cta') || 'Resume'
    };

    saveActiveContent(currentContent);
    showToast('Profile & Hero settings saved.');
  });
}

/* ==========================================================================
   TAB 3: ABOUT
   ========================================================================== */
function renderAboutTab() {
  const form = document.getElementById('form-about');
  if (!form) return;

  const about = currentContent.about || { paragraphs: [] };
  setValue('about-paragraphs', (about.paragraphs || []).join('\n\n'));

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const paragraphs = getValue('about-paragraphs').split('\n\n').map(p => p.trim()).filter(Boolean);
    currentContent.about = { paragraphs };
    saveActiveContent(currentContent);
    showToast('About section saved.');
  });
}

/* ==========================================================================
   TAB 4: EXPERIENCE TIMELINE (WITH PER-ITEM VISIBILITY)
   ========================================================================== */
function renderExperienceTab() {
  const container = document.getElementById('experience-items-container');
  const btnAdd = document.getElementById('btn-add-experience');
  const btnSave = document.getElementById('btn-save-experience');
  if (!container) return;

  function renderList() {
    const list = currentContent.experience || [];
    container.innerHTML = list.map((exp, idx) => `
      <div class="item-row exp-item" data-idx="${idx}">
        <div class="item-row-header">
          <span class="item-row-title">${escapeHtml(exp.role || 'New Position')} @ ${escapeHtml(exp.company || 'Company')}</span>
          <div class="item-row-actions">
            <label class="inline-toggle-label">
              <span>Visible</span>
              <span class="toggle-switch">
                <input type="checkbox" class="exp-visible" ${exp.visible !== false ? 'checked' : ''}>
                <span class="toggle-slider"></span>
              </span>
            </label>
            <button type="button" class="btn-remove-item btn-del-exp" data-idx="${idx}">
              <i data-lucide="trash-2"></i> Delete
            </button>
          </div>
        </div>

        <div class="form-2col" style="margin-bottom: var(--space-4);">
          <label class="admin-field">
            <span class="admin-label">Role Title</span>
            <input type="text" class="admin-input exp-role" value="${escapeHtml(exp.role || '')}">
          </label>
          <label class="admin-field">
            <span class="admin-label">Company Name</span>
            <input type="text" class="admin-input exp-company" value="${escapeHtml(exp.company || '')}">
          </label>
        </div>

        <div class="form-2col" style="margin-bottom: var(--space-4);">
          <label class="admin-field">
            <span class="admin-label">Period</span>
            <input type="text" class="admin-input exp-period" value="${escapeHtml(exp.period || '')}">
          </label>
          <label class="admin-field">
            <span class="admin-label">Location</span>
            <input type="text" class="admin-input exp-location" value="${escapeHtml(exp.location || '')}">
          </label>
        </div>

        <label class="admin-field" style="margin-bottom: var(--space-4);">
          <span class="admin-label">Impact Bullets (One per line)</span>
          <textarea class="admin-textarea exp-bullets" rows="4">${escapeHtml((exp.bullets || []).join('\n'))}</textarea>
        </label>

        <label class="admin-field">
          <span class="admin-label">Tech Chips (Comma Separated)</span>
          <input type="text" class="admin-input exp-skills" value="${escapeHtml((exp.skills || []).join(', '))}">
        </label>
      </div>
    `).join('');

    container.querySelectorAll('.btn-del-exp').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.getAttribute('data-idx'), 10);
        currentContent.experience.splice(idx, 1);
        renderList();
        showToast('Experience position removed.');
      });
    });

    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      window.lucide.createIcons();
    }
  }

  renderList();

  btnAdd?.addEventListener('click', () => {
    currentContent.experience = currentContent.experience || [];
    currentContent.experience.unshift({
      visible: true,
      role: "Software Engineer",
      company: "Company Name",
      period: "2024 — Present",
      location: "Remote",
      bullets: ["Describe a measurable engineering contribution."],
      skills: ["Python", "JavaScript", "Frappe", "ERPNext"]
    });
    renderList();
    showToast('New position added to top.');
  });

  btnSave?.addEventListener('click', () => {
    const updated = [];
    container.querySelectorAll('.exp-item').forEach(card => {
      updated.push({
        visible: card.querySelector('.exp-visible').checked,
        role: card.querySelector('.exp-role').value.trim(),
        company: card.querySelector('.exp-company').value.trim(),
        period: card.querySelector('.exp-period').value.trim(),
        location: card.querySelector('.exp-location').value.trim(),
        bullets: card.querySelector('.exp-bullets').value.split('\n').map(b => b.trim()).filter(Boolean),
        skills: card.querySelector('.exp-skills').value.split(',').map(s => s.trim()).filter(Boolean)
      });
    });

    currentContent.experience = updated;
    saveActiveContent(currentContent);
    showToast('All experience timeline entries saved.');
  });
}

/* ==========================================================================
   TAB 5: PROJECTS & CASE STUDIES (WITH PER-TILE VISIBILITY)
   ========================================================================== */
function renderProjectsTab() {
  const container = document.getElementById('projects-items-container');
  const btnAdd = document.getElementById('btn-add-project');
  const btnSave = document.getElementById('btn-save-projects');
  if (!container) return;

  function renderList() {
    const list = currentContent.projects || [];
    container.innerHTML = list.map((proj, idx) => `
      <div class="item-row proj-item" data-idx="${idx}">
        <div class="item-row-header">
          <span class="item-row-title">${escapeHtml(proj.title || 'Untitled Project')} (${escapeHtml(proj.category || 'General')})</span>
          <div class="item-row-actions">
            <label class="inline-toggle-label">
              <span>Visible</span>
              <span class="toggle-switch">
                <input type="checkbox" class="proj-visible" ${proj.visible !== false ? 'checked' : ''}>
                <span class="toggle-slider"></span>
              </span>
            </label>
            <button type="button" class="btn-remove-item btn-del-proj" data-idx="${idx}">
              <i data-lucide="trash-2"></i> Delete
            </button>
          </div>
        </div>

        <div class="form-2col" style="margin-bottom: var(--space-4);">
          <label class="admin-field">
            <span class="admin-label">Project Title</span>
            <input type="text" class="admin-input proj-title" value="${escapeHtml(proj.title || '')}">
          </label>
          <label class="admin-field">
            <span class="admin-label">Category</span>
            <input type="text" class="admin-input proj-category" value="${escapeHtml(proj.category || 'ERP / Frappe')}">
          </label>
        </div>

        <label class="admin-field" style="margin-bottom: var(--space-4);">
          <span class="admin-label">My Role</span>
          <input type="text" class="admin-input proj-role" value="${escapeHtml(proj.role || '')}">
        </label>

        <label class="admin-field" style="margin-bottom: var(--space-4);">
          <span class="admin-label">Card Summary Description</span>
          <textarea class="admin-textarea proj-summary" rows="2">${escapeHtml(proj.summary || '')}</textarea>
        </label>

        <div class="form-2col" style="margin-bottom: var(--space-4);">
          <label class="admin-field">
            <span class="admin-label">Outcome</span>
            <input type="text" class="admin-input proj-outcome" value="${escapeHtml(proj.outcome || '')}">
          </label>
          <label class="admin-field">
            <span class="admin-label">Thumbnail URL</span>
            <input type="text" class="admin-input proj-thumbnail" value="${escapeHtml(proj.thumbnail || 'assets/images/nexis_erp_thumbnail.png')}">
          </label>
        </div>

        <div class="form-2col" style="margin-bottom: var(--space-4);">
          <label class="admin-field">
            <span class="admin-label">GitHub Repository URL</span>
            <input type="url" class="admin-input proj-github" value="${escapeHtml(proj.github || 'https://github.com')}">
          </label>
          <label class="admin-field">
            <span class="admin-label">Tech Tags (Comma Separated)</span>
            <input type="text" class="admin-input proj-tags" value="${escapeHtml((proj.tags || []).join(', '))}">
          </label>
        </div>

        <div style="background-color: var(--surface); border: 1px solid var(--border); border-radius: var(--radius-md); padding: var(--space-4); margin-top: var(--space-4);">
          <h4 style="font-size: var(--text-xs); font-family: var(--font-mono); text-transform: uppercase; letter-spacing: 0.05em; color: var(--accent); margin-bottom: var(--space-3);">
            Case Study Modal Content
          </h4>

          <label class="admin-field" style="margin-bottom: var(--space-3);">
            <span class="admin-label">1. Problem Statement</span>
            <textarea class="admin-textarea cs-problem" rows="2">${escapeHtml(proj.caseStudy?.problem || '')}</textarea>
          </label>

          <label class="admin-field" style="margin-bottom: var(--space-3);">
            <span class="admin-label">2. Approach &amp; Engineering Solution</span>
            <textarea class="admin-textarea cs-solution" rows="2">${escapeHtml(proj.caseStudy?.solution || '')}</textarea>
          </label>

          <label class="admin-field" style="margin-bottom: var(--space-3);">
            <span class="admin-label">3. Systems Architecture String</span>
            <input type="text" class="admin-input cs-architecture" value="${escapeHtml(proj.caseStudy?.architecture || '')}">
          </label>

          <label class="admin-field">
            <span class="admin-label">4. Results Bullets (One per line)</span>
            <textarea class="admin-textarea cs-results" rows="3">${escapeHtml((proj.caseStudy?.results || []).join('\n'))}</textarea>
          </label>
        </div>
      </div>
    `).join('');

    container.querySelectorAll('.btn-del-proj').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.getAttribute('data-idx'), 10);
        currentContent.projects.splice(idx, 1);
        renderList();
        showToast('Project removed.');
      });
    });

    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      window.lucide.createIcons();
    }
  }

  renderList();

  btnAdd?.addEventListener('click', () => {
    currentContent.projects = currentContent.projects || [];
    currentContent.projects.push({
      id: `project-${Date.now()}`,
      visible: true,
      title: "New Project",
      category: "ERP / Frappe",
      summary: "Concise description of what this system does.",
      role: "Developer",
      outcome: "Measured outcome or key result.",
      thumbnail: "assets/images/nexis_erp_thumbnail.png",
      github: "https://github.com",
      tags: ["Python", "Frappe", "JavaScript"],
      caseStudy: {
        problem: "Describe the problem.",
        solution: "Describe the engineering solution.",
        architecture: "Component A -> Component B -> Database",
        results: ["Key result"]
      }
    });
    renderList();
    showToast('New project created.');
  });

  btnSave?.addEventListener('click', () => {
    const updated = [];
    container.querySelectorAll('.proj-item').forEach((card, idx) => {
      const orig = currentContent.projects[idx] || {};
      updated.push({
        id: orig.id || `proj-${idx}`,
        visible: card.querySelector('.proj-visible').checked,
        title: card.querySelector('.proj-title').value.trim(),
        category: card.querySelector('.proj-category').value.trim(),
        role: card.querySelector('.proj-role').value.trim(),
        summary: card.querySelector('.proj-summary').value.trim(),
        outcome: card.querySelector('.proj-outcome').value.trim(),
        thumbnail: card.querySelector('.proj-thumbnail').value.trim(),
        github: card.querySelector('.proj-github').value.trim(),
        tags: card.querySelector('.proj-tags').value.split(',').map(t => t.trim()).filter(Boolean),
        caseStudy: {
          problem: card.querySelector('.cs-problem').value.trim(),
          solution: card.querySelector('.cs-solution').value.trim(),
          architecture: card.querySelector('.cs-architecture').value.trim(),
          results: card.querySelector('.cs-results').value.split('\n').map(r => r.trim()).filter(Boolean)
        }
      });
    });

    currentContent.projects = updated;
    saveActiveContent(currentContent);
    showToast('All projects and case studies saved.');
  });
}

/* ==========================================================================
   TAB 6: SKILLS MATRIX (WITH PER-CATEGORY VISIBILITY)
   ========================================================================== */
function renderSkillsTab() {
  const container = document.getElementById('skills-items-container');
  const btnAdd = document.getElementById('btn-add-skill-category');
  const btnSave = document.getElementById('btn-save-skills');
  if (!container) return;

  function renderList() {
    const skillsObj = currentContent.skills || {};
    const hiddenSkills = currentFlags.hiddenSkills || {};
    container.innerHTML = Object.entries(skillsObj).map(([cat, skills], idx) => `
      <div class="item-row skill-cat-row" data-idx="${idx}">
        <div class="item-row-header">
          <input type="text" aria-label="Skill category name" class="admin-input skill-cat-name" value="${escapeHtml(cat)}" style="max-width: 320px; font-weight: var(--font-semibold);">
          <div class="item-row-actions">
            <label class="inline-toggle-label">
              <span>Visible</span>
              <span class="toggle-switch">
                <input type="checkbox" class="skill-cat-visible" ${hiddenSkills[cat] !== true ? 'checked' : ''}>
                <span class="toggle-slider"></span>
              </span>
            </label>
            <button type="button" class="btn-remove-item btn-del-skill-cat" data-cat="${escapeHtml(cat)}">
              <i data-lucide="trash-2"></i> Remove
            </button>
          </div>
        </div>
        <label class="admin-field">
          <span class="admin-label">Skills (Comma-separated tags)</span>
          <textarea class="admin-textarea skill-cat-tags" rows="2">${escapeHtml((skills || []).join(', '))}</textarea>
        </label>
      </div>
    `).join('');

    container.querySelectorAll('.btn-del-skill-cat').forEach(btn => {
      btn.addEventListener('click', () => {
        const cat = btn.getAttribute('data-cat');
        delete currentContent.skills[cat];
        if (currentFlags.hiddenSkills) delete currentFlags.hiddenSkills[cat];
        renderList();
        showToast(`Category "${cat}" removed.`);
      });
    });

    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      window.lucide.createIcons();
    }
  }

  renderList();

  btnAdd?.addEventListener('click', () => {
    currentContent.skills = currentContent.skills || {};
    const newName = `New Category ${Object.keys(currentContent.skills).length + 1}`;
    currentContent.skills[newName] = ["Technology 1", "Technology 2"];
    renderList();
    showToast('New skill category added.');
  });

  btnSave?.addEventListener('click', () => {
    const updated = {};
    const updatedHidden = {};
    container.querySelectorAll('.skill-cat-row').forEach(card => {
      const catName = card.querySelector('.skill-cat-name').value.trim();
      const tags = card.querySelector('.skill-cat-tags').value.split(',').map(t => t.trim()).filter(Boolean);
      const isVisible = card.querySelector('.skill-cat-visible').checked;
      if (catName) {
        updated[catName] = tags;
        if (!isVisible) updatedHidden[catName] = true;
      }
    });

    currentContent.skills = updated;
    currentFlags.hiddenSkills = updatedHidden;
    saveActiveContent(currentContent);
    saveActiveFeatureFlags(currentFlags);
    showToast('Skills matrix saved.');
  });
}

/* ==========================================================================
   TAB 7: CONTACT & FOOTER
   ========================================================================== */
function renderContactTab() {
  const form = document.getElementById('form-contact');
  if (!form) return;

  const contact = currentContent.contact || {};
  const footer = currentContent.footer || {};
  setValue('contact-heading', contact.heading || 'Get in Touch');
  setValue('contact-cta-text', contact.ctaText || 'Email Me');
  setValue('contact-desc', contact.description || '');
  setValue('contact-email-input', contact.email || currentContent.profile?.email || '');
  setValue('contact-loc-input', contact.location || currentContent.profile?.location || '');
  setValue('footer-copyright-input', footer.copyright || (currentContent.profile?.name ? `© 2026 ${currentContent.profile.name}.` : ''));

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const heading = getValue('contact-heading');
    currentContent.contact = {
      heading,
      ctaText: getValue('contact-cta-text') || 'Email Me',
      description: getValue('contact-desc'),
      email: getValue('contact-email-input'),
      location: getValue('contact-loc-input')
    };

    currentContent.sections = currentContent.sections || {};
    currentContent.sections.contact = {
      ...(currentContent.sections.contact || { label: 'Contact' }),
      title: heading
    };

    currentContent.footer = {
      copyright: getValue('footer-copyright-input')
    };

    saveActiveContent(currentContent);
    showToast('Contact & Footer settings saved.');
  });
}

/* ==========================================================================
   TAB 8: SEO, SECURITY & BACKUP
   ========================================================================== */
function renderDeployTab() {
  const seoForm = document.getElementById('form-seo');
  const passcodeForm = document.getElementById('form-passcode');
  const btnDownloadContent = document.getElementById('btn-download-content-js');
  const btnExportJson = document.getElementById('btn-export-json');
  const inputImportJson = document.getElementById('input-import-json');
  const btnFactoryReset = document.getElementById('btn-factory-reset');

  const seo = currentContent.seo || {};
  setValue('seo-title', seo.title || '');
  setValue('seo-desc', seo.description || '');
  setValue('seo-canonical', seo.canonicalUrl || '');

  seoForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    currentContent.seo = {
      title: getValue('seo-title'),
      description: getValue('seo-desc'),
      canonicalUrl: getValue('seo-canonical')
    };
    saveActiveContent(currentContent);
    showToast('SEO metadata saved.');
  });

  passcodeForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const nextPass = getValue('new-passcode-input');
    if (nextPass.length < 4) {
      showToast('Passcode must be at least 4 characters.', 'error');
      return;
    }
    localStorage.setItem('portfolio_admin_passcode', nextPass);
    setValue('new-passcode-input', '');
    showToast('Admin passcode updated for this browser.');
  });

  btnDownloadContent?.addEventListener('click', () => {
    const fileContent = generateContentJsFileString(currentContent, currentFlags);
    triggerDownload('content.js', fileContent, 'text/javascript');
    showToast('Downloaded content.js. Replace data/content.js to commit.');
  });

  btnExportJson?.addEventListener('click', () => {
    const backupData = {
      version: "3.1.0",
      exportedAt: new Date().toISOString(),
      content: currentContent,
      featureFlags: currentFlags
    };
    triggerDownload('portfolio-config-backup.json', JSON.stringify(backupData, null, 2), 'application/json');
    showToast('Exported portfolio-config-backup.json.');
  });

  inputImportJson?.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const imported = JSON.parse(event.target.result);
        if (imported.content) {
          currentContent = imported.content;
          saveActiveContent(currentContent);
        }
        if (imported.featureFlags) {
          currentFlags = imported.featureFlags;
          saveActiveFeatureFlags(currentFlags);
        }
        showToast('Configuration imported successfully! Refreshing view...');
        setTimeout(() => window.location.reload(), 1000);
      } catch (err) {
        showToast('Failed to parse JSON backup file.', 'error');
      }
    };
    reader.readAsText(file);
  });

  btnFactoryReset?.addEventListener('click', () => {
    if (confirm('Are you sure you want to reset all data and feature toggles to original defaults?')) {
      resetPortfolioStorage();
      showToast('All settings reset to defaults. Refreshing...');
      setTimeout(() => window.location.reload(), 1000);
    }
  });
}

function saveAllData() {
  saveActiveContent(currentContent);
  saveActiveFeatureFlags(currentFlags);
  showToast('All portfolio modifications saved to browser storage.');
}

function generateContentJsFileString(content, flags) {
  return `/**
 * Central Content Store & Feature Flags
 * Generated via Portfolio Control Center on ${new Date().toISOString()}
 */

export const CONTENT = ${JSON.stringify(content, null, 2)};

export const DEFAULT_FEATURE_FLAGS = ${JSON.stringify(flags, null, 2)};

function deepMerge(target, source) {
  if (!source || typeof source !== 'object') return target;
  const result = Array.isArray(target) ? [...target] : { ...target };

  for (const key of Object.keys(source)) {
    if (source[key] && typeof source[key] === 'object' && !Array.isArray(source[key])) {
      result[key] = deepMerge(target[key] || {}, source[key]);
    } else {
      result[key] = source[key];
    }
  }
  return result;
}

export function getActiveContent() {
  try {
    const raw = localStorage.getItem('portfolio_custom_content');
    if (!raw) return CONTENT;
    return deepMerge(CONTENT, JSON.parse(raw));
  } catch (e) {
    return CONTENT;
  }
}

export function getActiveFeatureFlags() {
  try {
    const raw = localStorage.getItem('portfolio_feature_flags');
    if (!raw) return DEFAULT_FEATURE_FLAGS;
    return deepMerge(DEFAULT_FEATURE_FLAGS, JSON.parse(raw));
  } catch (e) {
    return DEFAULT_FEATURE_FLAGS;
  }
}

export function saveActiveContent(content) {
  try {
    localStorage.setItem('portfolio_custom_content', JSON.stringify(content));
    return true;
  } catch (e) {
    return false;
  }
}

export function saveActiveFeatureFlags(flags) {
  try {
    localStorage.setItem('portfolio_feature_flags', JSON.stringify(flags));
    return true;
  } catch (e) {
    return false;
  }
}

export function resetPortfolioStorage() {
  try {
    localStorage.removeItem('portfolio_custom_content');
    localStorage.removeItem('portfolio_feature_flags');
    return true;
  } catch (e) {
    return false;
  }
}
`;
}

function getValue(id) {
  const el = document.getElementById(id);
  return el ? el.value.trim() : '';
}

function setValue(id, val) {
  const el = document.getElementById(id);
  if (el) el.value = val;
}

function triggerDownload(filename, text, mimeType) {
  const blob = new Blob([text], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function showToast(msg, type = 'success') {
  const toast = document.getElementById('admin-toast');
  const toastMsg = document.getElementById('toast-message');
  if (!toast || !toastMsg) return;

  toastMsg.textContent = msg;
  toast.className = `admin-toast show ${type}`;

  setTimeout(() => {
    toast.classList.remove('show');
  }, 2800);
}
