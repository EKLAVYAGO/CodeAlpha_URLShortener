import { showToast, formatNumber, showSkeleton } from './utils.js';
import { validateURL, validateAlias, showFieldError, clearFieldError, clearAllErrors } from './validation.js';
import { API } from './api.js';
import { initURLManager, refreshURLs } from './urls.js';

// Initialize Dashboard
async function initDashboard() {
  await loadStats();
  initURLManager();
  initCreateUrlSection();
}

// Load summary statistics
async function loadStats() {
  const statsGrid = document.getElementById('statsGrid');
  // Show skeleton loading (4 skeleton stat cards)
  statsGrid.innerHTML = Array.from({length: 4}, () => `
    <div class="stat-card glass-card">
      <div class="skeleton skeleton-avatar" style="width:48px;height:48px;border-radius:12px"></div>
      <div style="flex:1">
        <div class="skeleton skeleton-title" style="width:60px;height:28px;margin-bottom:4px"></div>
        <div class="skeleton skeleton-text" style="width:80px;height:14px"></div>
      </div>
    </div>
  `).join('');

  try {
    // Get all URLs to compute stats
    const response = await API.getAllURLs({ page: 1, limit: 1000 });
    const allUrls = response.data.urls;
    const totalLinks = response.data.total;
    const totalClicks = allUrls.reduce((sum, u) => sum + (u.clicks || 0), 0);
    const activeLinks = allUrls.filter(u => u.status === 'active').length;
    const expiredLinks = allUrls.filter(u => u.status === 'expired').length;

    statsGrid.innerHTML = `
      <div class="stat-card glass-card" style="animation:slideUp 0.3s ease 0.0s both">
        <div class="stat-icon links">🔗</div>
        <div class="stat-info">
          <div class="stat-value">${formatNumber(totalLinks)}</div>
          <div class="stat-label">Total Links</div>
        </div>
        <div class="stat-trend up">+12% ↑</div>
      </div>
      <div class="stat-card glass-card" style="animation:slideUp 0.3s ease 0.1s both">
        <div class="stat-icon clicks">👁️</div>
        <div class="stat-info">
          <div class="stat-value">${formatNumber(totalClicks)}</div>
          <div class="stat-label">Total Clicks</div>
        </div>
        <div class="stat-trend up">+8% ↑</div>
      </div>
      <div class="stat-card glass-card" style="animation:slideUp 0.3s ease 0.2s both">
        <div class="stat-icon active">✅</div>
        <div class="stat-info">
          <div class="stat-value">${formatNumber(activeLinks)}</div>
          <div class="stat-label">Active Links</div>
        </div>
        <div class="stat-trend up">+5% ↑</div>
      </div>
      <div class="stat-card glass-card" style="animation:slideUp 0.3s ease 0.3s both">
        <div class="stat-icon expired">⏰</div>
        <div class="stat-info">
          <div class="stat-value">${formatNumber(expiredLinks)}</div>
          <div class="stat-label">Expired Links</div>
        </div>
        <div class="stat-trend down">-2% ↓</div>
      </div>
    `;
  } catch (err) {
    showToast('Failed to load statistics', 'error');
  }
}

// Create URL Section
function initCreateUrlSection() {
  const createBtn = document.getElementById('createUrlBtn');
  const emptyCreateBtn = document.getElementById('emptyCreateBtn');
  const section = document.getElementById('createUrlSection');
  const closeBtn = document.getElementById('closeCreateSection');
  const form = document.getElementById('createUrlForm');

  function toggleCreateSection() {
    const isHidden = section.style.display === 'none';
    section.style.display = isHidden ? 'block' : 'none';
    if (isHidden) document.getElementById('newUrl').focus();
  }

  createBtn.addEventListener('click', toggleCreateSection);
  emptyCreateBtn?.addEventListener('click', toggleCreateSection);
  closeBtn.addEventListener('click', () => { section.style.display = 'none'; });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    clearAllErrors(form);

    const urlInput = document.getElementById('newUrl');
    const aliasInput = document.getElementById('newAlias');
    const expiryInput = document.getElementById('newExpiry');
    const submitBtn = document.getElementById('submitUrlBtn');

    // Validate URL
    const urlResult = validateURL(urlInput.value);
    if (!urlResult.valid) {
      showFieldError(urlInput, urlResult.message);
      return;
    }

    // Validate alias if provided
    if (aliasInput.value.trim()) {
      const aliasResult = validateAlias(aliasInput.value.trim());
      if (!aliasResult.valid) {
        showFieldError(aliasInput, aliasResult.message);
        return;
      }
    }

    // Submit
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<span class="spinner"></span> Creating...';

    try {
      const response = await API.generateShortURL({
        originalUrl: urlInput.value.trim(),
        customAlias: aliasInput.value.trim() || undefined,
        expiresAt: expiryInput.value || undefined
      });

      if (response.success) {
        showToast(`URL shortened! → ${response.data.shortUrl}`, 'success');
        form.reset();
        section.style.display = 'none';
        await loadStats();
        refreshURLs();
      }
    } catch (err) {
      showToast('Failed to create short URL', 'error');
    } finally {
      submitBtn.disabled = false;
      submitBtn.innerHTML = '⚡ Shorten';
    }
  });
}

document.addEventListener('DOMContentLoaded', initDashboard);
