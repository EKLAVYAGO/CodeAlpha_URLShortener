import { showToast, copyToClipboard, formatDate, formatRelativeTime, formatNumber, truncateURL, debounce } from './utils.js';
import { validateURL, validateAlias, showFieldError, clearFieldError, clearAllErrors } from './validation.js';
import { API } from './api.js';

// State
let currentPage = 1;
let currentSearch = '';
let currentStatus = 'all';
let currentSort = 'newest';
let currentView = 'grid';
const ITEMS_PER_PAGE = 6;
let deleteTargetId = null;

export function initURLManager() {
  loadURLs();
  initSearch();
  initFilters();
  initSort();
  initViewToggle();
  initEditModal();
  initDeleteModal();
  initShareModal();
}

export function refreshURLs() {
  loadURLs();
}

async function loadURLs() {
  const container = document.getElementById('urlCards');
  const emptyState = document.getElementById('emptyState');
  const pagination = document.getElementById('urlPagination');
  
  // Show skeleton
  container.className = currentView === 'grid' ? 'url-cards' : 'url-list';
  container.innerHTML = generateSkeletons(ITEMS_PER_PAGE);
  emptyState.style.display = 'none';
  
  try {
    const response = await API.getAllURLs({
      page: currentPage,
      limit: ITEMS_PER_PAGE,
      search: currentSearch,
      status: currentStatus,
      sort: currentSort
    });

    const { urls, total, page, totalPages } = response.data;

    if (urls.length === 0) {
      container.innerHTML = '';
      emptyState.style.display = 'flex';
      pagination.innerHTML = '';
      return;
    }

    emptyState.style.display = 'none';

    if (currentView === 'grid') {
      renderGridView(urls, container);
    } else {
      renderListView(urls, container);
    }

    renderPagination({ page, totalPages, total }, pagination);
    attachCardActions(container);
  } catch (err) {
    showToast('Failed to load URLs', 'error');
    container.innerHTML = '';
  }
}

function renderGridView(urls, container) {
  container.className = 'url-cards';
  container.innerHTML = urls.map((url, i) => `
    <div class="url-card" data-id="${url.id}" style="animation:slideUp 0.3s ease ${i * 0.05}s both">
      <div class="url-card-header">
        <span class="badge ${url.status === 'active' ? 'badge-active' : 'badge-expired'}">
          ${url.status === 'active' ? '● Active' : '● Expired'}
        </span>
        <div class="url-card-qr" title="QR Code Placeholder">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" opacity="0.5">
            <rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/>
            <rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="3" height="3"/>
            <rect x="18" y="14" width="3" height="3"/><rect x="14" y="18" width="3" height="3"/>
            <rect x="18" y="18" width="3" height="3"/>
          </svg>
        </div>
      </div>
      <div class="url-card-body">
        <div class="short-url-link">
          <a href="https://snip.link/${url.shortCode}" target="_blank" rel="noopener">snip.link/${url.shortCode}</a>
        </div>
        <span class="original-url" title="${url.originalUrl}">${truncateURL(url.originalUrl, 45)}</span>
        <div class="url-meta">
          <span class="url-meta-item">📅 ${formatRelativeTime(url.createdAt)}</span>
          ${url.expiresAt ? `<span class="url-meta-item">⏰ ${formatDate(url.expiresAt)}</span>` : ''}
          <span class="url-clicks">👁️ ${formatNumber(url.clicks)}</span>
        </div>
      </div>
      <div class="url-card-footer">
        <div class="url-card-actions">
          <button class="url-action-btn" data-action="copy" data-url="https://snip.link/${url.shortCode}"><span class="tooltip">Copy</span>📋</button>
          <button class="url-action-btn" data-action="visit" data-url="${url.originalUrl}"><span class="tooltip">Visit</span>🔗</button>
          <button class="url-action-btn" data-action="edit" data-id="${url.id}"><span class="tooltip">Edit</span>✏️</button>
          <button class="url-action-btn" data-action="share" data-url="https://snip.link/${url.shortCode}"><span class="tooltip">Share</span>📤</button>
          <button class="url-action-btn" data-action="analytics" data-id="${url.id}"><span class="tooltip">Analytics</span>📊</button>
          <button class="url-action-btn" data-action="qr" data-url="https://snip.link/${url.shortCode}"><span class="tooltip">QR Code</span>📱</button>
          <button class="url-action-btn" data-action="delete" data-id="${url.id}" data-code="${url.shortCode}"><span class="tooltip">Delete</span>🗑️</button>
        </div>
      </div>
    </div>
  `).join('');
}

function renderListView(urls, container) {
  container.className = 'url-list';
  container.innerHTML = urls.map((url, i) => `
    <div class="url-list-item" data-id="${url.id}" style="animation:slideUp 0.3s ease ${i * 0.05}s both">
      <span class="badge ${url.status === 'active' ? 'badge-active' : 'badge-expired'}" style="flex-shrink:0">
        ${url.status === 'active' ? '● Active' : '● Expired'}
      </span>
      <div class="url-list-info">
        <div class="short-url">snip.link/${url.shortCode}</div>
        <div class="original-url">${truncateURL(url.originalUrl, 60)}</div>
      </div>
      <div class="url-list-meta">
        <span class="url-meta-item">📅 ${formatRelativeTime(url.createdAt)}</span>
        <span class="url-clicks">👁️ ${formatNumber(url.clicks)}</span>
      </div>
      <div class="url-list-actions">
        <button class="url-action-btn" data-action="copy" data-url="https://snip.link/${url.shortCode}" title="Copy">📋</button>
        <button class="url-action-btn" data-action="edit" data-id="${url.id}" title="Edit">✏️</button>
        <button class="url-action-btn" data-action="share" data-url="https://snip.link/${url.shortCode}" title="Share">📤</button>
        <button class="url-action-btn" data-action="delete" data-id="${url.id}" data-code="${url.shortCode}" title="Delete">🗑️</button>
      </div>
    </div>
  `).join('');
}

function renderPagination({ page, totalPages, total }, container) {
  if (totalPages <= 1) { container.innerHTML = ''; return; }
  
  let buttons = '';
  buttons += `<button class="pagination-btn" data-page="${page-1}" ${page <= 1 ? 'disabled' : ''}>‹ Prev</button>`;
  
  // Show page numbers with ellipsis logic
  const maxVisible = 5;
  let startPage = Math.max(1, page - Math.floor(maxVisible / 2));
  let endPage = Math.min(totalPages, startPage + maxVisible - 1);
  if (endPage - startPage < maxVisible - 1) startPage = Math.max(1, endPage - maxVisible + 1);
  
  if (startPage > 1) {
    buttons += `<button class="pagination-btn" data-page="1">1</button>`;
    if (startPage > 2) buttons += `<span class="pagination-info">...</span>`;
  }
  
  for (let i = startPage; i <= endPage; i++) {
    buttons += `<button class="pagination-btn ${i === page ? 'active' : ''}" data-page="${i}">${i}</button>`;
  }
  
  if (endPage < totalPages) {
    if (endPage < totalPages - 1) buttons += `<span class="pagination-info">...</span>`;
    buttons += `<button class="pagination-btn" data-page="${totalPages}">${totalPages}</button>`;
  }
  
  buttons += `<button class="pagination-btn" data-page="${page+1}" ${page >= totalPages ? 'disabled' : ''}>Next ›</button>`;
  buttons += `<span class="pagination-info">Page ${page} of ${totalPages}</span>`;
  
  container.innerHTML = buttons;
  
  container.querySelectorAll('.pagination-btn[data-page]').forEach(btn => {
    btn.addEventListener('click', () => {
      const targetPage = parseInt(btn.dataset.page);
      if (targetPage >= 1 && targetPage <= totalPages && targetPage !== page) {
        currentPage = targetPage;
        loadURLs();
        window.scrollTo({ top: document.getElementById('urlToolbar').offsetTop - 80, behavior: 'smooth' });
      }
    });
  });
}

function attachCardActions(container) {
  // Use event delegation — remove old listener, add new
  container.onclick = async (e) => {
    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    
    const action = btn.dataset.action;
    switch (action) {
      case 'copy': {
        const success = await copyToClipboard(btn.dataset.url);
        showToast(success ? 'Copied to clipboard!' : 'Failed to copy', success ? 'success' : 'error');
        break;
      }
      case 'visit':
        window.open(btn.dataset.url.startsWith('http') ? btn.dataset.url : 'https://' + btn.dataset.url, '_blank');
        break;
      case 'edit':
        openEditModal(btn.dataset.id);
        break;
      case 'delete':
        openDeleteModal(btn.dataset.id, btn.dataset.code);
        break;
      case 'share':
        openShareModal(btn.dataset.url);
        break;
      case 'analytics':
        window.location.href = `analytics.html?id=${btn.dataset.id}`;
        break;
      case 'qr':
        showToast('QR Code download will be available with backend integration', 'info');
        break;
    }
  };
}

// ======= EDIT MODAL =======
function initEditModal() {
  const overlay = document.getElementById('editModalOverlay');
  const closeBtn = document.getElementById('editModalClose');
  const cancelBtn = document.getElementById('editCancelBtn');
  const saveBtn = document.getElementById('editSaveBtn');
  
  function closeEditModal() { overlay.classList.remove('active'); }
  
  closeBtn.addEventListener('click', closeEditModal);
  cancelBtn.addEventListener('click', closeEditModal);
  overlay.addEventListener('click', (e) => { if (e.target === overlay) closeEditModal(); });
  
  saveBtn.addEventListener('click', async () => {
    const form = document.getElementById('editUrlForm');
    clearAllErrors(form);
    const id = document.getElementById('editUrlId').value;
    const originalUrl = document.getElementById('editOriginalUrl').value.trim();
    const alias = document.getElementById('editAlias').value.trim();
    const expiry = document.getElementById('editExpiry').value;
    
    const urlResult = validateURL(originalUrl);
    if (!urlResult.valid) { showFieldError(document.getElementById('editOriginalUrl'), urlResult.message); return; }
    if (alias) {
      const aliasResult = validateAlias(alias);
      if (!aliasResult.valid) { showFieldError(document.getElementById('editAlias'), aliasResult.message); return; }
    }
    
    saveBtn.disabled = true;
    saveBtn.innerHTML = '<span class="spinner"></span> Saving...';
    
    try {
      const response = await API.updateURL(id, { originalUrl, customAlias: alias, expiresAt: expiry || null });
      if (response.success) {
        showToast('URL updated successfully!', 'success');
        closeEditModal();
        loadURLs();
      }
    } catch (err) {
      showToast('Failed to update URL', 'error');
    } finally {
      saveBtn.disabled = false;
      saveBtn.innerHTML = '💾 Save Changes';
    }
  });
}

async function openEditModal(id) {
  try {
    const response = await API.getURLById(id);
    const url = response.data;
    document.getElementById('editUrlId').value = url.id;
    document.getElementById('editOriginalUrl').value = url.originalUrl;
    document.getElementById('editAlias').value = url.customAlias || url.shortCode;
    document.getElementById('editExpiry').value = url.expiresAt ? url.expiresAt.split('T')[0] : '';
    document.getElementById('editModalOverlay').classList.add('active');
  } catch (err) {
    showToast('Failed to load URL details', 'error');
  }
}

// ======= DELETE MODAL =======
function initDeleteModal() {
  const overlay = document.getElementById('deleteModalOverlay');
  const closeBtn = document.getElementById('deleteModalClose');
  const cancelBtn = document.getElementById('deleteCancelBtn');
  const confirmBtn = document.getElementById('deleteConfirmBtn');
  
  function closeDeleteModal() { overlay.classList.remove('active'); deleteTargetId = null; }
  
  closeBtn.addEventListener('click', closeDeleteModal);
  cancelBtn.addEventListener('click', closeDeleteModal);
  overlay.addEventListener('click', (e) => { if (e.target === overlay) closeDeleteModal(); });
  
  confirmBtn.addEventListener('click', async () => {
    if (!deleteTargetId) return;
    confirmBtn.disabled = true;
    confirmBtn.innerHTML = '<span class="spinner"></span> Deleting...';
    
    try {
      const response = await API.deleteURL(deleteTargetId);
      if (response.success) {
        showToast('URL deleted successfully', 'success');
        closeDeleteModal();
        loadURLs();
        // Reload stats too — import loadStats from dashboard or just dispatch event
        // Simple: reload page stats section
      }
    } catch (err) {
      showToast('Failed to delete URL', 'error');
    } finally {
      confirmBtn.disabled = false;
      confirmBtn.innerHTML = '🗑️ Delete';
    }
  });
}

function openDeleteModal(id, shortCode) {
  deleteTargetId = id;
  document.getElementById('deleteUrlPreview').textContent = `snip.link/${shortCode || id}`;
  document.getElementById('deleteModalOverlay').classList.add('active');
}

// ======= SHARE MODAL =======
function initShareModal() {
  const overlay = document.getElementById('shareModalOverlay');
  const closeBtn = document.getElementById('shareModalClose');
  
  function closeShareModal() { overlay.classList.remove('active'); }
  
  closeBtn.addEventListener('click', closeShareModal);
  overlay.addEventListener('click', (e) => { if (e.target === overlay) closeShareModal(); });
  
  document.getElementById('shareCopyBtn').addEventListener('click', async () => {
    const url = document.getElementById('shareUrlDisplay').textContent;
    const success = await copyToClipboard(url);
    showToast(success ? 'Copied!' : 'Failed to copy', success ? 'success' : 'error');
  });
  
  document.getElementById('shareTwitterBtn').addEventListener('click', () => {
    const url = document.getElementById('shareUrlDisplay').textContent;
    window.open(`https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent('Check out this link!')}`, '_blank');
  });
  
  document.getElementById('shareLinkedInBtn').addEventListener('click', () => {
    const url = document.getElementById('shareUrlDisplay').textContent;
    window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`, '_blank');
  });
  
  document.getElementById('shareEmailBtn').addEventListener('click', () => {
    const url = document.getElementById('shareUrlDisplay').textContent;
    window.location.href = `mailto:?subject=${encodeURIComponent('Check out this link')}&body=${encodeURIComponent(url)}`;
  });
}

function openShareModal(url) {
  document.getElementById('shareUrlDisplay').textContent = url;
  document.getElementById('shareModalOverlay').classList.add('active');
}

// ======= SEARCH =======
function initSearch() {
  const input = document.getElementById('urlSearchInput');
  const globalSearch = document.getElementById('globalSearch');
  
  const debouncedSearch = debounce((value) => {
    currentSearch = value;
    currentPage = 1;
    loadURLs();
  }, 300);
  
  input?.addEventListener('input', (e) => debouncedSearch(e.target.value));
  globalSearch?.addEventListener('input', (e) => {
    input.value = e.target.value;
    debouncedSearch(e.target.value);
  });
}

// ======= FILTERS =======
function initFilters() {
  document.getElementById('statusFilter')?.addEventListener('change', (e) => {
    currentStatus = e.target.value;
    currentPage = 1;
    loadURLs();
  });
}

// ======= SORT =======
function initSort() {
  document.getElementById('sortSelect')?.addEventListener('change', (e) => {
    currentSort = e.target.value;
    currentPage = 1;
    loadURLs();
  });
}

// ======= VIEW TOGGLE =======
function initViewToggle() {
  const gridBtn = document.getElementById('gridViewBtn');
  const listBtn = document.getElementById('listViewBtn');
  
  gridBtn?.addEventListener('click', () => {
    currentView = 'grid';
    gridBtn.classList.add('active');
    listBtn.classList.remove('active');
    loadURLs();
  });
  
  listBtn?.addEventListener('click', () => {
    currentView = 'list';
    listBtn.classList.add('active');
    gridBtn.classList.remove('active');
    loadURLs();
  });
}

// ======= SKELETON =======
function generateSkeletons(count) {
  if (currentView === 'grid') {
    return Array.from({length: count}, () => `
      <div class="url-card skeleton-card" style="background:var(--glass-bg);border:1px solid var(--glass-border);border-radius:var(--radius-lg)">
        <div class="skeleton-card-header" style="padding:20px 20px 0;display:flex;justify-content:space-between">
          <div class="skeleton" style="width:70px;height:22px;border-radius:20px"></div>
          <div class="skeleton" style="width:52px;height:52px;border-radius:8px"></div>
        </div>
        <div class="skeleton-card-body" style="padding:12px 20px 16px">
          <div class="skeleton" style="width:60%;height:20px;margin-bottom:8px;border-radius:4px"></div>
          <div class="skeleton" style="width:85%;height:14px;margin-bottom:12px;border-radius:4px"></div>
          <div style="display:flex;gap:12px">
            <div class="skeleton" style="width:80px;height:14px;border-radius:4px"></div>
            <div class="skeleton" style="width:60px;height:14px;border-radius:4px"></div>
          </div>
        </div>
        <div class="skeleton-card-footer" style="padding:12px 20px;border-top:1px solid var(--border-color);display:flex;gap:4px">
          ${Array.from({length:5}, () => \`<div class="skeleton" style="width:32px;height:32px;border-radius:8px"></div>\`).join('')}
        </div>
      </div>
    `).join('');
  } else {
    return Array.from({length: count}, () => `
      <div class="url-list-item" style="padding:16px 20px">
        <div class="skeleton" style="width:70px;height:22px;border-radius:20px"></div>
        <div style="flex:1">
          <div class="skeleton" style="width:40%;height:18px;margin-bottom:6px;border-radius:4px"></div>
          <div class="skeleton" style="width:70%;height:14px;border-radius:4px"></div>
        </div>
        <div class="skeleton" style="width:80px;height:14px;border-radius:4px"></div>
      </div>
    `).join('');
  }
}
