import { formatNumber, formatDate, showToast } from './utils.js';
import { API } from './api.js';

let currentUrlId = null;
let currentPeriod = '30d';
let analyticsData = null;

async function initAnalytics() {
  const params = new URLSearchParams(window.location.search);
  currentUrlId = params.get('id') || null;
  
  await populateUrlSelector();
  initPeriodSelector();
  await loadAnalytics();
}

async function populateUrlSelector() {
  const selector = document.getElementById('urlSelector');
  try {
    const response = await API.getAllURLs({ page: 1, limit: 100 });
    response.data.urls.forEach(url => {
      const option = document.createElement('option');
      option.value = url.id;
      option.textContent = `snip.link/${url.shortCode} — ${url.originalUrl.substring(0, 40)}...`;
      if (url.id === currentUrlId) option.selected = true;
      selector.appendChild(option);
    });
  } catch (err) {
    console.error('Failed to load URLs for selector', err);
  }
  
  selector.addEventListener('change', (e) => {
    currentUrlId = e.target.value === 'all' ? null : e.target.value;
    loadAnalytics();
  });
}

async function loadAnalytics() {
  showStatsSkeletons();
  
  try {
    const response = await API.getAnalytics(currentUrlId);
    analyticsData = response.data;
    renderStats(analyticsData);
    renderDailyChart(analyticsData.dailyClicks);
    renderMonthlyChart(analyticsData.monthlyClicks);
    renderReferrersTable(analyticsData.referrers);
    renderCountriesTable(analyticsData.countries);
    renderDistribution('devicesList', analyticsData.devices, ['indigo', 'cyan', 'green']);
    renderDistribution('browsersList', analyticsData.browsers, ['indigo', 'violet', 'cyan', 'orange']);
    renderDistribution('osList', analyticsData.os, ['indigo', 'violet', 'cyan', 'green', 'orange']);
  } catch (err) {
    showToast('Failed to load analytics', 'error');
  }
}

function showStatsSkeletons() {
  const container = document.getElementById('analyticsStats');
  container.innerHTML = Array.from({length: 4}, () => `
    <div class="stat-card glass-card">
      <div class="skeleton" style="width:48px;height:48px;border-radius:12px"></div>
      <div style="flex:1"><div class="skeleton" style="width:60px;height:28px;margin-bottom:4px"></div><div class="skeleton" style="width:90px;height:14px"></div></div>
    </div>
  `).join('');
}

function renderStats(data) {
  const container = document.getElementById('analyticsStats');
  container.innerHTML = `
    <div class="stat-card glass-card" style="animation:slideUp 0.3s ease 0.0s both">
      <div class="stat-icon total-clicks">👆</div>
      <div class="stat-info"><div class="stat-value">${formatNumber(data.totalClicks)}</div><div class="stat-label">Total Clicks</div></div>
    </div>
    <div class="stat-card glass-card" style="animation:slideUp 0.3s ease 0.1s both">
      <div class="stat-icon unique-visitors">👥</div>
      <div class="stat-info"><div class="stat-value">${formatNumber(data.uniqueVisitors)}</div><div class="stat-label">Unique Visitors</div></div>
    </div>
    <div class="stat-card glass-card" style="animation:slideUp 0.3s ease 0.2s both">
      <div class="stat-icon top-country">🌍</div>
      <div class="stat-info"><div class="stat-value">${data.topCountry}</div><div class="stat-label">Top Country</div></div>
    </div>
    <div class="stat-card glass-card" style="animation:slideUp 0.3s ease 0.3s both">
      <div class="stat-icon top-browser">🌐</div>
      <div class="stat-info"><div class="stat-value">${data.topBrowser}</div><div class="stat-label">Top Browser</div></div>
    </div>
  `;
}

function renderDailyChart(dailyClicks) {
  const chart = document.getElementById('dailyChart');
  const yLabels = document.getElementById('dailyYLabels');
  
  let days = dailyClicks;
  if (currentPeriod === '7d') days = dailyClicks.slice(-7);
  else if (currentPeriod === '30d') days = dailyClicks.slice(-30);
  
  const maxClicks = Math.max(...days.map(d => d.clicks), 1);
  const yMax = Math.ceil(maxClicks / 50) * 50;
  
  yLabels.innerHTML = Array.from({length: 5}, (_, i) => {
    const val = Math.round(yMax * (4 - i) / 4);
    return `<span>${val}</span>`;
  }).join('');
  
  chart.innerHTML = days.map((d, i) => {
    const height = Math.max((d.clicks / yMax) * 100, 1);
    const date = new Date(d.date);
    const label = date.toLocaleDateString('en', { month: 'short', day: 'numeric' });
    const showLabel = days.length <= 7 || i % Math.ceil(days.length / 7) === 0;
    return `
      <div class="bar-wrapper">
        <div class="bar primary" style="height:${height}%" title="${label}: ${d.clicks} clicks">
          <div class="bar-tooltip">${label}<br><strong>${d.clicks}</strong> clicks</div>
        </div>
        ${showLabel ? `<span class="bar-label">${label}</span>` : `<span class="bar-label"></span>`}
      </div>
    `;
  }).join('');
}

function renderMonthlyChart(monthlyClicks) {
  const chart = document.getElementById('monthlyChart');
  const yLabels = document.getElementById('monthlyYLabels');
  
  const maxClicks = Math.max(...monthlyClicks.map(m => m.clicks), 1);
  const yMax = Math.ceil(maxClicks / 1000) * 1000;
  
  yLabels.innerHTML = Array.from({length: 5}, (_, i) => {
    const val = yMax * (4 - i) / 4;
    return `<span>${formatNumber(val)}</span>`;
  }).join('');
  
  chart.innerHTML = monthlyClicks.map(m => {
    const height = Math.max((m.clicks / yMax) * 100, 2);
    return `
      <div class="bar-wrapper">
        <div class="bar secondary" style="height:${height}%">
          <div class="bar-tooltip">${m.month}<br><strong>${formatNumber(m.clicks)}</strong></div>
        </div>
        <span class="bar-label">${m.month.substring(0, 3)}</span>
      </div>
    `;
  }).join('');
}

function renderReferrersTable(referrers) {
  const tbody = document.getElementById('referrersBody');
  const colors = ['indigo', 'violet', 'cyan', 'green', 'orange', 'blue'];
  tbody.innerHTML = referrers.map((r, i) => `
    <tr>
      <td><div class="source-cell">${getSourceIcon(r.source)} ${r.source}</div></td>
      <td>${formatNumber(r.visits)}</td>
      <td>
        <div class="progress-cell">
          <div class="progress-bar"><div class="progress-fill ${colors[i % colors.length]}" style="width:${r.percentage}%"></div></div>
          <span class="percentage">${r.percentage}%</span>
        </div>
      </td>
    </tr>
  `).join('');
}

function getSourceIcon(source) {
  const icons = { 'Direct': '🔗', 'Google': '🔍', 'Twitter': '🐦', 'LinkedIn': '💼', 'GitHub': '💻', 'Reddit': '🤖', 'Facebook': '📘' };
  return icons[source] || '🌐';
}

function renderCountriesTable(countries) {
  const tbody = document.getElementById('countriesBody');
  const colors = ['indigo', 'violet', 'cyan', 'green', 'orange', 'blue', 'red'];
  tbody.innerHTML = countries.map((c, i) => `
    <tr>
      <td><div class="source-cell"><span class="flag">${c.flag}</span> ${c.country}</div></td>
      <td>${formatNumber(c.visits)}</td>
      <td>
        <div class="progress-cell">
          <div class="progress-bar"><div class="progress-fill ${colors[i % colors.length]}" style="width:${c.percentage}%"></div></div>
          <span class="percentage">${c.percentage}%</span>
        </div>
      </td>
    </tr>
  `).join('');
}

function renderDistribution(containerId, data, colors) {
  const container = document.getElementById(containerId);
  const deviceIcons = { 'Desktop': '🖥️', 'Mobile': '📱', 'Tablet': '📟', 'Chrome': '🌐', 'Safari': '🧭', 'Firefox': '🦊', 'Edge': '🌊', 'Windows': '🪟', 'macOS': '🍎', 'Linux': '🐧', 'iOS': '📱', 'Android': '🤖' };
  
  container.innerHTML = data.map((item, i) => {
    const name = item.device || item.browser || item.os;
    const icon = deviceIcons[name] || '📊';
    const color = colors[i % colors.length];
    const cssVarColor = color === 'indigo' ? 'var(--accent-primary)' : color === 'violet' ? 'var(--accent-secondary)' : color === 'cyan' ? 'var(--accent-tertiary)' : `var(--${color})`;
    return `
      <div class="distribution-item">
        <div class="dist-icon">${icon}</div>
        <div class="dist-info">
          <div class="dist-label-row">
            <span class="dist-name">${name}</span>
            <span class="dist-value">${item.percentage}%</span>
          </div>
          <div class="dist-bar"><div class="dist-bar-fill" style="width:${item.percentage}%;background:${cssVarColor}" data-color="${color}"></div></div>
        </div>
      </div>
    `;
  }).join('');
}

function initPeriodSelector() {
  document.querySelectorAll('.period-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.period-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentPeriod = btn.dataset.period;
      if (analyticsData) {
        renderDailyChart(analyticsData.dailyClicks);
      }
    });
  });
}

document.addEventListener('DOMContentLoaded', initAnalytics);
