// projectsData is loaded globally from js/projects-data.js

const projectsEditorialList = document.getElementById('projectsEditorialList');
const previewAddressBar = document.getElementById('previewAddressBar');
const previewImageStage = document.getElementById('previewImageStage');
const previewDetails = document.getElementById('previewDetails');
const previewCategory = document.getElementById('previewCategory');
const previewIndexTag = document.getElementById('previewIndexTag');
const previewTitle = document.getElementById('previewTitle');
const previewDesc = document.getElementById('previewDesc');
const previewTechStack = document.getElementById('previewTechStack');
const previewActions = document.getElementById('previewActions');
const previewPrevBtn = document.getElementById('previewPrevBtn');
const previewNextBtn = document.getElementById('previewNextBtn');
const previewCounter = document.getElementById('previewCounter');

function escapeHtml(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function sanitizeUrl(url) {
  if (!url || typeof url !== 'string') return '#';
  const trimmed = url.trim();
  if (/^(https?:\/\/|\/|#)/i.test(trimmed)) {
    return escapeHtml(trimmed);
  }
  return '#';
}

function getTechIcon(name) {
  const lower = name.toLowerCase();
  if (lower.includes('typescript') || lower === 'ts') return "<i class='bx bxl-typescript'></i>";
  if (lower.includes('react')) return "<i class='bx bxl-react'></i>";
  if (lower.includes('vite')) return "<i class='bx bxs-zap'></i>";
  if (lower.includes('recharts') || lower.includes('chart')) return "<i class='bx bx-line-chart'></i>";
  if (lower.includes('tailwind')) return "<i class='bx bxl-tailwind-css'></i>";
  if (lower.includes('html')) return "<i class='bx bxl-html5'></i>";
  if (lower.includes('css')) return "<i class='bx bxl-css3'></i>";
  if (lower.includes('javascript') || lower === 'js') return "<i class='bx bxl-javascript'></i>";
  if (lower.includes('api') || lower.includes('tmdb') || lower.includes('rest')) return "<i class='bx bx-transfer-alt'></i>";
  if (lower.includes('php')) return "<i class='bx bxl-php'></i>";
  if (lower.includes('mysql') || lower.includes('database')) return "<i class='bx bx-data'></i>";
  if (lower.includes('bootstrap')) return "<i class='bx bxl-bootstrap'></i>";
  return "<i class='bx bx-code-alt'></i>";
}

function buildTechChipsHtml(techStack) {
  return (techStack || [])
    .map(tech => `
      <span class="tech-chip">
        ${getTechIcon(tech)}
        <span>${escapeHtml(tech)}</span>
      </span>
    `).join('');
}

function buildActionButtonsHtml(project) {
  const safeDemoLink = sanitizeUrl(project.demoLink);
  const safeGithubLink = sanitizeUrl(project.githubLink);
  let html = '';

  if (project.demoLink) {
    html += `
      <a href="${safeDemoLink}" target="_blank" rel="noopener noreferrer" class="btn btn-sm btn-project-live">
        <i class='bx bx-link-external' aria-hidden="true"></i>
        <span>Live Preview</span>
      </a>
    `;
  }
  if (project.githubLink) {
    html += `
      <a href="${safeGithubLink}" target="_blank" rel="noopener noreferrer" class="btn btn-sm btn-project-code">
        <i class='bx bxl-github' aria-hidden="true"></i>
        <span>Source Code</span>
      </a>
    `;
  }
  return html;
}

function buildImageMediaHtml(project, className = '') {
  const safeTitle = escapeHtml(project.title);
  const safeDesc = escapeHtml(project.desc);
  const imageUrl = project.imageUrl || 'img/placeholder.png';
  const imgAttrs = `alt="${safeTitle} - ${safeDesc.slice(0, 75)} preview" loading="eager" decoding="async" width="600" height="380"`;

  if (project.webpUrl) {
    return `
      <picture class="${className}">
        <source srcset="${escapeHtml(project.webpUrl)}" type="image/webp" />
        <img src="${escapeHtml(imageUrl)}" ${imgAttrs} onerror="this.onerror=null;if(this.parentElement.tagName==='PICTURE'){this.parentElement.querySelectorAll('source').forEach(function(s){s.remove();});}this.src='img/placeholder.png'" />
      </picture>
    `;
  }

  return `<img class="${className}" src="${escapeHtml(imageUrl)}" ${imgAttrs} onerror="this.onerror=null;this.src='img/placeholder.png'" />`;
}

function initEditorialProjects(projects) {
  if (!projectsEditorialList || !projects || projects.length === 0) return;

  let activeIndex = 0;
  let detailTimer = null;
  const totalCount = projects.length;
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. Render Stacked Preview Images (instant cross-fade, zero flicker or layout shift)
  if (previewImageStage) {
    previewImageStage.innerHTML = projects.map((project, idx) => `
      <div class="preview-slide-item ${idx === 0 ? 'is-active' : ''}" data-preview-idx="${idx}">
        ${buildImageMediaHtml(project)}
      </div>
    `).join('');
  }

  // 2. Render Editorial Project List + Inline Mobile Previews
  projectsEditorialList.innerHTML = projects.map((project, idx) => {
    const numStr = String(idx + 1).padStart(2, '0');
    const safeTitle = escapeHtml(project.title);
    const safeDesc = escapeHtml(project.desc);
    const safeCategory = escapeHtml(project.category || 'WEB APP');
    const addressUrl = escapeHtml(project.addressUrl || (project.title.toLowerCase().replace(/\s+/g, '') + '.app'));

    return `
      <div class="project-list-row-wrap ${idx === 0 ? 'is-open' : ''}" role="listitem" data-row-index="${idx}">
        <button
          type="button"
          class="project-list-item ${idx === 0 ? 'is-active' : ''}"
          data-index="${idx}"
          aria-pressed="${idx === 0 ? 'true' : 'false'}"
        >
          <span class="project-row-left">
            <span class="project-row-index">${numStr}</span>
            <span class="project-row-title">${safeTitle}</span>
          </span>
          <span class="project-row-right">
            <span class="project-row-category">${safeCategory}</span>
            <i class='bx bx-right-arrow-alt project-row-arrow' aria-hidden="true"></i>
          </span>
        </button>

        <!-- Mobile Inline Preview Accordion (rendered below selected item on <= 720px) -->
        <div class="project-inline-preview">
          <div class="project-inline-inner">
            <div class="project-inline-content">
              <div class="project-browser-frame">
                <div class="browser-header-bar">
                  <div class="browser-dots" aria-hidden="true">
                    <span class="browser-dot dot-red"></span>
                    <span class="browser-dot dot-yellow"></span>
                    <span class="browser-dot dot-green"></span>
                  </div>
                  <span class="browser-address-bar">${addressUrl}</span>
                </div>
                <div class="project-image-wrap">
                  ${buildImageMediaHtml(project)}
                </div>
              </div>
              <span class="project-category-badge">${safeCategory}</span>
              <p class="preview-desc">${safeDesc}</p>
              <div class="project-tech-stack">
                ${buildTechChipsHtml(project.techStack)}
              </div>
              <div class="project-actions">
                ${buildActionButtonsHtml(project)}
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
  }).join('');

  const rowWraps = Array.from(projectsEditorialList.querySelectorAll('.project-list-row-wrap'));
  const rowButtons = Array.from(projectsEditorialList.querySelectorAll('.project-list-item'));
  const slideItems = previewImageStage ? Array.from(previewImageStage.querySelectorAll('.preview-slide-item')) : [];

  function applyProjectDetails(project, idx) {
    const numStr = String(idx + 1).padStart(2, '0');
    const totalStr = String(totalCount).padStart(2, '0');

    if (previewAddressBar) {
      previewAddressBar.textContent = project.addressUrl || (project.title.toLowerCase().replace(/\s+/g, '') + '.app');
    }
    if (previewCounter) {
      previewCounter.textContent = `${numStr} / ${totalStr}`;
    }
    if (previewCategory) {
      previewCategory.textContent = project.category || 'WEB APP';
    }
    if (previewIndexTag) {
      previewIndexTag.textContent = `NO. ${numStr}`;
    }
    if (previewTitle) {
      previewTitle.textContent = project.title;
    }
    if (previewDesc) {
      previewDesc.textContent = project.desc;
    }
    if (previewTechStack) {
      previewTechStack.innerHTML = buildTechChipsHtml(project.techStack);
    }
    if (previewActions) {
      previewActions.innerHTML = buildActionButtonsHtml(project);
    }
  }

  function setActiveProject(idx, animateDetails = true) {
    if (idx < 0 || idx >= totalCount) return;

    const changed = (idx !== activeIndex);
    activeIndex = idx;
    const project = projects[idx];

    // Sync left list active highlight & mobile accordion state
    rowButtons.forEach((btn, i) => {
      const isCurrent = (i === idx);
      btn.classList.toggle('is-active', isCurrent);
      btn.setAttribute('aria-pressed', isCurrent ? 'true' : 'false');
    });

    rowWraps.forEach((wrap, i) => {
      wrap.classList.toggle('is-open', i === idx);
    });

    // Cross-fade stacked screenshot images
    slideItems.forEach((slide, i) => {
      slide.classList.toggle('is-active', i === idx);
    });

    if (!animateDetails || !changed || prefersReducedMotion || !previewDetails) {
      applyProjectDetails(project, idx);
      return;
    }

    clearTimeout(detailTimer);
    previewDetails.classList.add('is-updating');
    detailTimer = setTimeout(() => {
      applyProjectDetails(project, idx);
      previewDetails.classList.remove('is-updating');
    }, 110);
  }

  // Initialize first project details without transition delay
  applyProjectDetails(projects[0], 0);

  // Bind hover, focus & click interactions on each row
  rowButtons.forEach((btn, idx) => {
    btn.addEventListener('mouseenter', () => {
      if (window.innerWidth > 720) {
        setActiveProject(idx, true);
      }
    });

    btn.addEventListener('focus', () => {
      setActiveProject(idx, true);
    });

    btn.addEventListener('click', () => {
      setActiveProject(idx, true);
    });
  });

  // Prev / Next controls in preview header
  if (previewPrevBtn) {
    previewPrevBtn.addEventListener('click', () => {
      const prevIdx = (activeIndex - 1 + totalCount) % totalCount;
      setActiveProject(prevIdx, true);
    });
  }

  if (previewNextBtn) {
    previewNextBtn.addEventListener('click', () => {
      const nextIdx = (activeIndex + 1) % totalCount;
      setActiveProject(nextIdx, true);
    });
  }
}

// Hydrate Editorial Projects Section
if (projectsEditorialList) {
  const sorted = [...(typeof projectsData !== 'undefined' ? projectsData : [])].sort((a, b) => {
    return (a.order || 99) - (b.order || 99);
  });
  initEditorialProjects(sorted);
}
