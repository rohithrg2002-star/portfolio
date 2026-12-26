/**
 * Content Hydration, Feature Flag Dispatcher, and Case Study Modal Controller
 * Renders dynamically from getActiveContent() with HTML escaping and safe URL checks.
 */

import { getActiveContent, getActiveFeatureFlags } from '../data/content.js';
import { openModal, initModalListeners } from './modal.js';

let modalInitialized = false;

function escapeHtml(value) {
  if (value === null || value === undefined) return '';
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function sanitizeUrl(url, fallback = '#') {
  if (!url || typeof url !== 'string') return fallback;
  const trimmed = url.trim();
  if (
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('mailto:') ||
    trimmed.startsWith('/') ||
    trimmed.startsWith('#') ||
    /^[a-zA-Z0-9._-]+(\/[a-zA-Z0-9._-]+)*$/.test(trimmed)
  ) {
    return trimmed;
  }
  return fallback;
}

export function initRender() {
  const content = getActiveContent();
  const flags = getActiveFeatureFlags();

  renderSeo(content);
  renderSectionHeaders(content, flags);
  renderHero(content);
  renderAbout(content);
  renderExperience(content);
  renderProjects(content);
  renderSkills(content, flags);
  renderContact(content);
  renderFooter(content);

  applyFeatureFlags(flags);

  if (!modalInitialized) {
    initModalListeners();
    setupCaseStudyModal();
    modalInitialized = true;
  }

  if (window.lucide && typeof window.lucide.createIcons === 'function') {
    window.lucide.createIcons();
  }
}

function renderSeo(content) {
  const seo = content.seo || {};
  if (seo.title) document.title = seo.title;

  const metaDesc = document.querySelector('meta[name="description"]');
  if (metaDesc && seo.description) metaDesc.setAttribute('content', seo.description);

  const canonical = document.querySelector('link[rel="canonical"]');
  if (canonical && seo.canonicalUrl) canonical.setAttribute('href', sanitizeUrl(seo.canonicalUrl, 'https://alexcarter.dev/'));
}

function renderSectionHeaders(content, flags) {
  const sections = content.sections || {};
  const headerFlags = flags?.sectionHeaders || {};

  ['about', 'experience', 'projects', 'skills', 'contact'].forEach(secId => {
    const secEl = document.getElementById(secId);
    if (!secEl) return;

    const headerEl = secEl.querySelector('.section-header');
    const labelEl = secEl.querySelector('.section-label');
    const titleEl = secEl.querySelector('.section-title');
    const meta = sections[secId] || {};
    const vis = headerFlags[secId] || { showLabel: true, showTitle: true };

    if (labelEl) {
      if (meta.label) labelEl.textContent = meta.label;
      labelEl.style.display = vis.showLabel !== false ? '' : 'none';
    }

    if (titleEl) {
      if (secId === 'contact' && content.contact?.heading) {
        titleEl.textContent = content.contact.heading;
      } else if (meta.title) {
        titleEl.textContent = meta.title;
      }
      titleEl.style.display = vis.showTitle !== false ? '' : 'none';
    }

    if (headerEl) {
      headerEl.style.display = (vis.showLabel === false && vis.showTitle === false) ? 'none' : '';
    }
  });
}

export function applyFeatureFlags(flags) {
  if (!flags) return;

  const sectionMap = {
    hero: document.getElementById('hero'),
    about: document.getElementById('about'),
    experience: document.getElementById('experience'),
    projects: document.getElementById('projects'),
    skills: document.getElementById('skills'),
    contact: document.getElementById('contact')
  };

  Object.entries(flags.sections || {}).forEach(([secId, isEnabled]) => {
    const el = sectionMap[secId];
    if (el) el.style.display = isEnabled !== false ? '' : 'none';

    document.querySelectorAll(`.desktop-nav a[href="#${secId}"]`).forEach(link => {
      link.style.display = isEnabled !== false ? '' : 'none';
    });
    document.querySelectorAll(`.mobile-nav-link[href="#${secId}"]`).forEach(link => {
      const parentLi = link.closest('li');
      if (parentLi) parentLi.style.display = isEnabled !== false ? '' : 'none';
    });
  });

  if (flags.features) {
    const f = flags.features;

    const availBadge = document.querySelector('.hero-status-pill');
    if (availBadge) availBadge.style.display = f.availabilityBadge !== false ? '' : 'none';

    const heroProjectsBtn = document.getElementById('hero-projects-btn');
    if (heroProjectsBtn) heroProjectsBtn.style.display = f.heroProjectsBtn !== false ? '' : 'none';

    document.querySelectorAll('a[download][href*="resume"], #header-resume-btn, #mobile-resume-btn').forEach(a => {
      a.style.display = f.resumeDownload !== false ? '' : 'none';
    });

    const heroSocials = document.querySelector('.hero-socials');
    if (heroSocials) heroSocials.style.display = f.heroSocials !== false ? '' : 'none';

    const aboutMeta = document.querySelector('.about-meta');
    if (aboutMeta) aboutMeta.style.display = f.aboutMeta !== false ? '' : 'none';

    document.querySelectorAll('.project-thumb-box').forEach(el => {
      el.style.display = f.projectThumbnails !== false ? '' : 'none';
    });

    document.querySelectorAll('.case-study-btn').forEach(btn => {
      btn.style.display = f.caseStudyModal !== false ? '' : 'none';
    });

    const contactGithub = document.getElementById('contact-github-link');
    const contactLinkedin = document.getElementById('contact-linkedin-link');
    if (contactGithub) contactGithub.style.display = f.contactSocials !== false ? '' : 'none';
    if (contactLinkedin) contactLinkedin.style.display = f.contactSocials !== false ? '' : 'none';

    const themeBtn = document.getElementById('theme-toggle');
    if (themeBtn) themeBtn.style.display = f.themeToggle !== false ? '' : 'none';

    const footerEl = document.querySelector('.site-footer');
    if (footerEl) footerEl.style.display = f.footer !== false ? '' : 'none';

    const sitemapLink = document.getElementById('footer-sitemap-link');
    if (sitemapLink) sitemapLink.style.display = f.footerSitemap !== false ? '' : 'none';

    const backToTopBtn = document.querySelector('.back-to-top');
    if (backToTopBtn) backToTopBtn.style.display = f.footerBackToTop !== false ? '' : 'none';
  }
}

function renderHero(content) {
  const { profile = {}, hero = {} } = content;

  const fullName = String(profile.name || '').trim();
  const [firstName = '', ...restParts] = fullName ? fullName.split(/\s+/) : [];
  const restName = restParts.length ? ` ${restParts.join(' ')}` : '';

  const firstEl = document.getElementById('hero-first-name');
  if (firstEl && firstName) firstEl.textContent = firstName;

  const lastEl = document.getElementById('hero-last-name');
  if (lastEl) lastEl.textContent = restName;

  const greetLeft = document.getElementById('hero-greeting-left');
  if (greetLeft && hero.greetingLeft) greetLeft.textContent = hero.greetingLeft;

  const greetRight = document.getElementById('hero-greeting-right');
  if (greetRight && hero.greetingRight) greetRight.textContent = hero.greetingRight;

  const kickerEl = document.getElementById('hero-kicker');
  if (kickerEl && hero.kicker) kickerEl.textContent = hero.kicker;

  const roleEl = document.querySelector('.hero-role');
  if (roleEl && (profile.roleTag || profile.title)) {
    roleEl.textContent = profile.roleTag || profile.title;
  }

  document.querySelectorAll('.site-logo').forEach(el => {
    if (profile.name) el.textContent = profile.name;
  });

  const badgeText = document.querySelector('.hero-status-pill .badge');
  if (badgeText && profile.availability) {
    badgeText.innerHTML = `<span class="status-indicator"></span>${escapeHtml(profile.availability)}`;
  }

  const valuePropEl = document.querySelector('.hero-value-prop');
  if (valuePropEl && hero.valueProp) valuePropEl.textContent = hero.valueProp;

  const projBtnText = document.querySelector('#hero-projects-btn span');
  if (projBtnText && hero.projectsCtaText) projBtnText.textContent = hero.projectsCtaText;

  const heroPhoto = document.getElementById('hero-photo');
  if (heroPhoto) {
    const heroPhotoSrc = hero.photo || profile.photo || 'assets/images/hero-placeholder.svg';
    heroPhoto.src = sanitizeUrl(heroPhotoSrc, 'assets/images/hero-placeholder.svg');
    if (profile.name) heroPhoto.alt = profile.name;
  }

  const heroContactBtn = document.getElementById('hero-contact-btn');
  if (heroContactBtn) {
    const contactSpan = heroContactBtn.querySelector('span');
    if (contactSpan && hero.contactCtaText) contactSpan.textContent = hero.contactCtaText;
  }

  const resumeHref = profile.resumeUrl ? sanitizeUrl(profile.resumeUrl, 'assets/resume.pdf') : '';
  ['header-resume-btn', 'mobile-resume-btn'].forEach(id => {
    const btn = document.getElementById(id);
    if (btn && resumeHref) btn.href = resumeHref;
  });

  const githubLink = document.querySelector('.hero-socials a[data-social="github"]');
  if (githubLink && profile.github) githubLink.href = sanitizeUrl(profile.github);

  const linkedinLink = document.querySelector('.hero-socials a[data-social="linkedin"]');
  if (linkedinLink && profile.linkedin) linkedinLink.href = sanitizeUrl(profile.linkedin);

  const mailLink = document.querySelector('.hero-socials a[data-social="email"]');
  if (mailLink && profile.email) {
    mailLink.href = `mailto:${encodeURIComponent(profile.email)}`;
    const span = mailLink.querySelector('span');
    if (span) span.textContent = profile.email;
  }
}

function renderAbout(content) {
  const container = document.getElementById('about-content');
  if (!container || !content.about) return;

  const { paragraphs = [], chips = [] } = content.about;
  const bioHtml = paragraphs.map(p => `<p>${escapeHtml(p)}</p>`).join('');
  const chipsHtml = chips.length
    ? `<div class="about-chips">${chips.map(c => `<span class="tech-chip">${escapeHtml(c)}</span>`).join('')}</div>`
    : '';

  const location = content.profile?.location
    ? `<span><strong>Location</strong> ${escapeHtml(content.profile.location)}</span>`
    : '';

  container.innerHTML = `
    <div class="about-layout">
      <div class="about-bio">
        ${bioHtml}
        ${chipsHtml}
      </div>
      ${location ? `<div class="about-meta">${location}</div>` : ''}
    </div>
  `;
}

function renderExperience(content) {
  const container = document.getElementById('experience-list');
  if (!container || !content.experience) return;

  const visibleItems = content.experience.filter(exp => exp.visible !== false);

  if (!visibleItems.length) {
    container.innerHTML = `<p style="color: var(--text-muted);">No visible experience entries.</p>`;
    return;
  }

  const itemsHtml = visibleItems.map(exp => `
    <article class="timeline-item">
      <header class="timeline-header">
        <h3 class="timeline-role">${escapeHtml(exp.role)}</h3>
        <div class="timeline-company">${escapeHtml(exp.company)}</div>
        <div class="timeline-meta">
          <span>${escapeHtml(exp.period)}</span>
          ${exp.location ? `<span>${escapeHtml(exp.location)}</span>` : ''}
        </div>
      </header>
      <div class="timeline-body">
        <ul class="timeline-bullets">
          ${(exp.bullets || []).map(b => `<li class="timeline-bullet">${escapeHtml(b)}</li>`).join('')}
        </ul>
        <div class="timeline-skills">
          ${(exp.skills || []).map(s => `<span class="tech-chip">${escapeHtml(s)}</span>`).join('')}
        </div>
      </div>
    </article>
  `).join('');

  container.innerHTML = `<div class="timeline-container">${itemsHtml}</div>`;
}

function renderProjects(content) {
  const container = document.getElementById('projects-grid');
  if (!container || !content.projects) return;

  const visibleProjects = content.projects.filter(proj => proj.visible !== false);

  if (!visibleProjects.length) {
    container.innerHTML = `<p style="color: var(--text-muted);">No visible projects.</p>`;
    return;
  }

  const cardsHtml = visibleProjects.map(proj => {
    const thumbUrl = sanitizeUrl(proj.thumbnail, 'assets/images/profile.jpg');
    const githubUrl = sanitizeUrl(proj.github, 'https://github.com');
    return `
      <article class="project-card" data-project-id="${escapeHtml(proj.id)}">
        <div class="project-thumb-box">
          <img src="${escapeHtml(thumbUrl)}" alt="${escapeHtml(proj.title)}" class="project-thumb-img" loading="lazy" width="600" height="338">
        </div>
        <div class="project-card-body">
          <div class="project-meta-line">
            <span class="project-category">${escapeHtml(proj.category)}</span>
            <span class="project-role-chip">${escapeHtml(proj.role)}</span>
          </div>
          <h3 class="project-card-title">${escapeHtml(proj.title)}</h3>
          <p class="project-card-summary">${escapeHtml(proj.summary)}</p>
          ${proj.outcome ? `
            <div class="project-outcome-box">
              <i data-lucide="check-circle-2"></i>
              <span>${escapeHtml(proj.outcome)}</span>
            </div>
          ` : ''}
          <div class="project-card-tags">
            ${(proj.tags || []).map(t => `<span class="tech-chip">${escapeHtml(t)}</span>`).join('')}
          </div>
          <footer class="project-card-footer">
            <button type="button" class="btn btn-sm btn-primary case-study-btn" data-project="${escapeHtml(proj.id)}" aria-haspopup="dialog">
              <span>Case Study</span>
              <i data-lucide="arrow-right" style="width: 14px; height: 14px;"></i>
            </button>
            <a href="${escapeHtml(githubUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-sm btn-ghost btn-icon" aria-label="View ${escapeHtml(proj.title)} on GitHub" title="View Source on GitHub">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"/><path d="M9 18c-4.51 2-5-2-7-2"/></svg>
            </a>
          </footer>
        </div>
      </article>
    `;
  }).join('');

  container.innerHTML = cardsHtml;
}

function renderSkills(content, flags) {
  const container = document.getElementById('skills-container');
  if (!container || !content.skills) return;

  const hidden = flags?.hiddenSkills || {};
  const visibleCategories = Object.entries(content.skills).filter(([cat]) => hidden[cat] !== true);

  if (!visibleCategories.length) {
    container.innerHTML = `<p style="color: var(--text-muted);">No visible skill categories.</p>`;
    return;
  }

  const rowsHtml = visibleCategories.map(([category, skills]) => `
    <div class="skills-group-row">
      <div class="skills-group-title">${escapeHtml(category)}</div>
      <div class="skills-chips-wrap">
        ${(skills || []).map(s => `<span class="tech-chip">${escapeHtml(s)}</span>`).join('')}
      </div>
    </div>
  `).join('');

  container.innerHTML = `<div class="skills-list-card">${rowsHtml}</div>`;
}

function renderContact(content) {
  const contact = content.contact || {};
  const profile = content.profile || {};
  const email = contact.email || profile.email || '';
  const location = contact.location || profile.location || '';

  const descEl = document.getElementById('contact-description');
  if (descEl && contact.description) descEl.textContent = contact.description;

  const mailtoBtn = document.getElementById('contact-mailto-btn');
  if (mailtoBtn) {
    if (email) mailtoBtn.href = `mailto:${encodeURIComponent(email)}`;
    const span = mailtoBtn.querySelector('span');
    if (span && contact.ctaText) span.textContent = contact.ctaText;
  }

  const emailText = document.getElementById('contact-email-display');
  if (emailText && email) {
    emailText.href = `mailto:${encodeURIComponent(email)}`;
    emailText.textContent = email;
  }

  const locEl = document.getElementById('contact-location-display');
  if (locEl && location) locEl.textContent = location;

  const ghLink = document.getElementById('contact-github-link');
  if (ghLink && profile.github) ghLink.href = sanitizeUrl(profile.github);

  const liLink = document.getElementById('contact-linkedin-link');
  if (liLink && profile.linkedin) liLink.href = sanitizeUrl(profile.linkedin);
}

function renderFooter(content) {
  const profile = content.profile || {};
  const footer = content.footer || {};

  const footerMeta = document.getElementById('footer-copyright');
  if (footerMeta) {
    footerMeta.textContent = footer.copyright || (profile.name ? `© 2026 ${profile.name}.` : '');
  }

  const footerGh = document.getElementById('footer-github-link');
  if (footerGh && profile.github) footerGh.href = sanitizeUrl(profile.github);

  const footerLi = document.getElementById('footer-linkedin-link');
  if (footerLi && profile.linkedin) footerLi.href = sanitizeUrl(profile.linkedin);
}

function renderCaseStudyContent(modalBody, project, visibleProjects) {
  const { caseStudy } = project;
  const githubUrl = sanitizeUrl(project.github, 'https://github.com');
  const idx = visibleProjects.findIndex(p => p.id === project.id);
  const prevProj = idx > 0 ? visibleProjects[idx - 1] : null;
  const nextProj = idx >= 0 && idx < visibleProjects.length - 1 ? visibleProjects[idx + 1] : null;

  modalBody.innerHTML = `
    <div class="case-study-hero">
      <div style="margin-bottom: var(--space-2); display: flex; align-items: center; gap: var(--space-2); flex-wrap: wrap;">
        <span class="badge badge-accent">${escapeHtml(project.category)}</span>
        <span class="badge">${escapeHtml(project.role)}</span>
      </div>
      <h2 id="modal-title" class="case-study-title">${escapeHtml(project.title)}</h2>
      <p class="case-study-lead">${escapeHtml(project.summary)}</p>
      ${(project.tags && project.tags.length) ? `
        <div class="project-card-tags" style="margin-top: var(--space-4); margin-bottom: 0;">
          ${project.tags.map(t => `<span class="tech-chip">${escapeHtml(t)}</span>`).join('')}
        </div>
      ` : ''}
    </div>

    <div class="case-study-section">
      <h3 class="case-study-h3">1. The Problem</h3>
      <p>${escapeHtml(caseStudy.problem)}</p>
    </div>

    <div class="case-study-section">
      <h3 class="case-study-h3">2. Approach &amp; Engineering Solution</h3>
      <p>${escapeHtml(caseStudy.solution)}</p>
    </div>

    <div class="case-study-section">
      <h3 class="case-study-h3">3. Systems Architecture</h3>
      <div class="case-study-arch-box">
        <code>${escapeHtml(caseStudy.architecture)}</code>
      </div>
    </div>

    <div class="case-study-section">
      <h3 class="case-study-h3">4. Measurable Results</h3>
      <ul class="case-study-results-list">
        ${(caseStudy.results || []).map(r => `<li class="case-study-result-item">${escapeHtml(r)}</li>`).join('')}
      </ul>
    </div>

    <div class="modal-footer-bar">
      <div style="display: flex; gap: var(--space-2); flex-wrap: wrap;">
        <a href="${escapeHtml(githubUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-sm">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"/><path d="M9 18c-4.51 2-5-2-7-2"/></svg>
          Repository
        </a>
        <button type="button" class="btn btn-ghost btn-sm" data-modal-close>Close</button>
      </div>
      <div class="modal-nav-group">
        ${prevProj ? `<button type="button" class="btn btn-secondary btn-sm case-study-nav-btn" data-project="${escapeHtml(prevProj.id)}">← Prev</button>` : ''}
        ${nextProj ? `<button type="button" class="btn btn-secondary btn-sm case-study-nav-btn" data-project="${escapeHtml(nextProj.id)}">Next →</button>` : ''}
      </div>
    </div>
  `;

  if (window.lucide && typeof window.lucide.createIcons === 'function') {
    window.lucide.createIcons();
  }
}

function setupCaseStudyModal() {
  const modal = document.getElementById('case-study-modal');
  const modalBody = document.getElementById('modal-case-study-body');
  if (!modal || !modalBody) return;

  document.addEventListener('click', (e) => {
    const navBtn = e.target.closest('.case-study-nav-btn');
    const cardBtn = e.target.closest('.case-study-btn');
    const trigger = navBtn || cardBtn;
    if (!trigger) return;

    const content = getActiveContent();
    const visibleProjects = (content.projects || []).filter(p => p.visible !== false && p.caseStudy);
    const projectId = trigger.getAttribute('data-project');
    const project = visibleProjects.find(p => p.id === projectId);
    if (!project) return;

    renderCaseStudyContent(modalBody, project, visibleProjects);

    if (navBtn) {
      modal.querySelector('.modal-dialog')?.scrollTo({ top: 0, behavior: 'smooth' });
      modal.querySelector('[data-modal-close]')?.focus();
    } else {
      openModal(modal, cardBtn);
    }
  });
}
