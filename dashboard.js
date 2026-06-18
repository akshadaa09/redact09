/**
 * REDACT - AI Privacy Intelligence Platform
 * High-Performance Client-Side Controller
 */

// Central State Management (preventing duplicates and interval spam)
const state = {
  user: null,
  exposureReport: null,
  isScanning: false,
  hasInitialized: false,
  detectedPlatforms: []
};

// Helper: Robust fetch with timeout & console telemetry
async function fetchWithTimeout(resource, options = {}) {
  const { timeout = 12000 } = options; // Default 12s timeout
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeout);
  
  console.log(`[API Request] ${options.method || 'GET'} ${resource} - Dispatching`);
  try {
    const response = await fetch(resource, {
      ...options,
      signal: controller.signal
    });
    clearTimeout(id);
    console.log(`[API Response] ${options.method || 'GET'} ${resource} - Status: ${response.status}`);
    return response;
  } catch (error) {
    clearTimeout(id);
    console.error(`[API Error] ${options.method || 'GET'} ${resource} - Failed:`, error.message || error);
    throw error;
  }
}

// ==========================================
// 1. STABLE STARTUP & SESSION VALIDATION
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
  if (state.hasInitialized) return;
  state.hasInitialized = true;
  
  validateSession();
  initDashboardControls();
  initBroadcastListener();
});

function initBroadcastListener() {
  try {
    const channel = new BroadcastChannel('privacy-updates');
    channel.onmessage = async (event) => {
      console.log('[BroadcastChannel] Received message:', event.data);
      if (event.data && (event.data.type === 'purge' || event.data.type === 'cleanup')) {
        if (event.data.type === 'purge') {
          const platformToPurge = event.data.platform.toLowerCase().trim();
          console.log(`[BroadcastChannel] Purging platform card: ${platformToPurge}`);
          
          // Find the card element for this platform and fade/slide it out
          const card = document.querySelector(`[data-platform="${platformToPurge}"]`);
          if (card) {
            card.style.transition = 'all 0.5s cubic-bezier(0.4, 0, 0.2, 1)';
            card.style.opacity = '0';
            card.style.transform = 'scale(0.9) translateY(-10px)';
            setTimeout(() => {
              card.remove();
            }, 500);
          }
        } else {
          console.log(`[BroadcastChannel] Cleanup event received. Refreshing exposure index.`);
        }
        
        // Fetch the updated exposure report from the backend after 500ms
        setTimeout(async () => {
          try {
            const res = await fetchWithTimeout('/api/exposure-report', { credentials: 'include', timeout: 10000 });
            if (res.ok) {
              const data = await res.json();
              state.exposureReport = data;
              state.detectedPlatforms = data.accounts || [];
              updateDashboardUI(data);
            }
          } catch (err) {
            console.error('Failed to refetch exposure report after broadcast update:', err);
          }
        }, 500);
      }
    };
  } catch (bcErr) {
    console.error('Failed to initialize BroadcastChannel listener:', bcErr);
  }
}

async function validateSession() {
  try {
    // Single robust fetch call on startup with timeout
    const res = await fetchWithTimeout('/api/user', { credentials: 'include', timeout: 5000 });
    if (!res.ok) {
      window.location.href = '/';
      return;
    }
    const data = await res.json();
    state.user = data;
    
    // Render profile text fields stably
    document.querySelectorAll('.user-name-display').forEach(el => el.innerText = data.name || 'REDACT Operator');
    document.querySelectorAll('.user-email-display').forEach(el => el.innerText = data.email || 'secure@redact.ai');
    document.querySelectorAll('.user-avatar-display').forEach(el => {
      el.src = data.picture || 'https://ui-avatars.com/api/?name=User&background=0F172A&color=C4B5FD';
    });

    // Populate initial report safely (isolated from user authentication loops)
    try {
      await loadInitialExposureReport();
    } catch (reportErr) {
      console.error('Non-critical: Failed to populate initial exposure report:', reportErr);
    }
  } catch (err) {
    console.error('Session validation failure:', err);
    window.location.href = '/';
  }
}

async function loadInitialExposureReport() {
  const skeletonLoader = document.getElementById('skeleton-loader');
  const container = document.getElementById('graveyard-container');

  try {
    const res = await fetchWithTimeout('/api/exposure-report', { credentials: 'include', timeout: 10000 });
    if (res.ok) {
      const data = await res.json();
      state.exposureReport = data;
      
      // Hide skeleton loader smoothly after fetch resolves
      if (skeletonLoader) skeletonLoader.classList.add('hidden');

      if (data.accounts && data.accounts.length > 0) {
        state.detectedPlatforms = data.accounts;
        updateDashboardUI(data);
      } else {
        // Display premium clean "Scan Required" banner
        if (container) {
          container.innerHTML = `
            <div class="col-span-full glass-panel p-12 text-center text-slate-400 font-sans">
              <span class="material-symbols-outlined block text-3xl mb-2 text-slate-500">lock_open</span>
              <p class="body-main text-slate-300">No verified account detected.</p>
            </div>
          `;
        }
      }
    } else {
      throw new Error(`Server returned code: ${res.status}`);
    }
  } catch (err) {
    console.error('Failed to load initial report:', err);
    if (skeletonLoader) skeletonLoader.classList.add('hidden');
    // Render clean UI fallback instead of hanging forever
    if (container) {
      container.innerHTML = `
        <div class="col-span-full glass-panel p-12 text-center text-rose-400 font-sans border-rose-500/20 bg-rose-500/5">
          <span class="material-symbols-outlined block text-3xl mb-2 text-rose-500">error</span>
          <p class="body-main font-semibold">Failed to retrieve privacy exposure index.</p>
          <p class="metadata-text mt-1 text-slate-500">Ensure the backend is online and refresh or re-run scan.</p>
        </div>
      `;
    }
  }
}

function initDashboardControls() {
  const scanBtn = document.getElementById('start-scan-btn');
  if (scanBtn) {
    scanBtn.addEventListener('click', runDynamicPrivacyScan);
  }
  
  // Set current date in dashboard stably
  const quoteDate = document.getElementById('current-quote-date');
  if (quoteDate) {
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    quoteDate.innerText = new Date().toLocaleDateString('en-US', options);
  }
}

// ==========================================
// 2. PROGRESSIVE PRIVACY SCAN
// ==========================================
async function runDynamicPrivacyScan() {
  if (state.isScanning) return;
  state.isScanning = true;

  const scanBtn = document.getElementById('start-scan-btn');
  const scanPanel = document.getElementById('scan-progress-panel');
  const graveyardContainer = document.getElementById('graveyard-container');
  const skeletonLoader = document.getElementById('skeleton-loader');

  // Prevent multiple spam clicks
  if (scanBtn) {
    scanBtn.disabled = true;
    scanBtn.innerText = 'AUDITING THREADS...';
  }
  
  if (scanPanel) scanPanel.classList.remove('hidden');
  if (skeletonLoader) skeletonLoader.classList.remove('hidden');
  if (graveyardContainer) graveyardContainer.innerHTML = '';

  const progressBar = document.getElementById('scan-progress-bar-fill');
  const progressPercent = document.getElementById('scan-progress-percent');
  const timelineLabel = document.getElementById('scan-timeline-text');

  const scanTimelineMessages = [
    'Connecting securely to mailbox threads...',
    'Analyzing SMTP metadata and digests...',
    'Retrieving platform verification tokens...',
    'Compiling digital footprint risk matrix...'
  ];

  // API Call - Fired strictly once on button click with 15s timeout
  const scanPromise = fetchWithTimeout('/api/scan-footprint', { credentials: 'include', timeout: 15000 })
    .then(res => {
      if (!res.ok) throw new Error('Mailbox audit rejected.');
      return fetchWithTimeout('/api/exposure-report', { credentials: 'include', timeout: 10000 });
    })
    .then(res => {
      if (!res.ok) throw new Error('Exposure report fetch failed.');
      return res.json();
    });

  // Smooth, high-performance UI progress simulation (uses translation-all for zero lag)
  let progress = 0;
  const progressInterval = setInterval(() => {
    if (progress < 90) {
      progress += Math.floor(Math.random() * 5) + 3;
      progress = Math.min(progress, 90);
      
      if (progressBar) progressBar.style.width = `${progress}%`;
      if (progressPercent) progressPercent.innerText = `${progress}%`;
      
      const msgIdx = Math.min(Math.floor(progress / 25), scanTimelineMessages.length - 1);
      if (timelineLabel) timelineLabel.innerText = scanTimelineMessages[msgIdx];
    }
  }, 100);

  try {
    const report = await scanPromise;
    
    // Smooth complete transition
    clearInterval(progressInterval);
    if (progressBar) progressBar.style.width = '100%';
    if (progressPercent) progressPercent.innerText = '100%';
    if (timelineLabel) timelineLabel.innerText = 'Exposure matrix compiled successfully.';
    
    setTimeout(() => {
      if (scanPanel) scanPanel.classList.add('hidden');
      if (skeletonLoader) skeletonLoader.classList.add('hidden');
      
      state.exposureReport = report;
      state.detectedPlatforms = report.accounts || [];
      
      // Stable DOM rendering
      updateDashboardUI(report);
      
      if (scanBtn) {
        scanBtn.disabled = false;
        scanBtn.innerText = 'RE-RUN PRIVACY SCAN';
      }
      state.isScanning = false;
    }, 600);

  } catch (err) {
    clearInterval(progressInterval);
    console.error('Scan transaction aborted:', err);
    if (timelineLabel) timelineLabel.innerText = 'Scan error. Please re-authenticate session.';
    if (scanBtn) {
      scanBtn.disabled = false;
      scanBtn.innerText = 'START AI PRIVACY SCAN';
    }
    if (skeletonLoader) skeletonLoader.classList.add('hidden');
    state.isScanning = false;
  }
}

// ==========================================
// 3. STABLE DOM RENDERING CONTROLS
// ==========================================
function updateDashboardUI(report) {
  const score = report.exposureScore || 0;
  const status = report.status || 'SAFE';
  const accounts = report.accounts || [];

  // Update SVG Gauge
  const scoreVal = document.getElementById('exposure-score-val');
  const statusVal = document.getElementById('exposure-status-val');
  const progressCircle = document.getElementById('gauge-indicator');

  if (scoreVal) scoreVal.innerText = score;
  if (statusVal) {
    const cleanStatus = status.replace(/EXPOSURE/gi, '').trim();
    statusVal.innerText = `${cleanStatus} EXPOSURE`;
    statusVal.className = 'font-mono tracking-[0.15em] uppercase ';
    statusVal.style.fontSize = '13px'; // Fixed metadata font size
    statusVal.classList.remove('text-rose-400', 'text-lavender');
    if (cleanStatus.toLowerCase() === 'critical' || cleanStatus.toLowerCase() === 'high') {
      statusVal.classList.add('text-rose-400');
    } else {
      statusVal.classList.add('text-lavender');
    }
  }

  if (progressCircle) {
    const circumference = 552.92;
    const offset = circumference - (score / 100) * circumference;
    progressCircle.style.strokeDashoffset = offset;
    
    progressCircle.className.baseVal = 'gauge-progress';
    if (score >= 70) {
      progressCircle.classList.add('risk-high');
    }
  }

  // Update Stats Counters
  const parsedCount = document.getElementById('stat-parsed-count');
  const footprintsCount = document.getElementById('stat-footprints-count');
  const threatsCount = document.getElementById('stat-threats-count');
  
  if (parsedCount) parsedCount.innerText = accounts.length > 0 ? "Active Monitor" : "Inactive";
  if (footprintsCount) footprintsCount.innerText = `${accounts.length} Platforms`;
  if (threatsCount) threatsCount.innerText = `${accounts.filter(a => a.risk === 'CRITICAL' || a.risk === 'HIGH').length} Critical`;

  // Sync state selection set
  const currentKeys = new Set(accounts.map(a => a.platform.toLowerCase().trim()));
  for (const sel of state.selectedPlatforms) {
    if (!currentKeys.has(sel)) {
      state.selectedPlatforms.delete(sel);
    }
  }

  // Initial trigger for filters
  filterAndRenderPlatforms();
}

function filterAndRenderPlatforms() {
  const searchQuery = (document.getElementById('platform-search')?.value || '').toLowerCase().trim();
  const categoryFilter = document.getElementById('category-filter')?.value || '';
  const riskFilter = document.getElementById('risk-filter')?.value || '';

  const filtered = state.detectedPlatforms.filter(account => {
    const nameMatch = account.platform.toLowerCase().includes(searchQuery);
    const categoryMatch = !categoryFilter || account.category === categoryFilter;
    const riskMatch = !riskFilter || account.risk === riskFilter;
    return nameMatch && categoryMatch && riskMatch;
  });

  renderPlatformCards(filtered);
}

function renderPlatformCards(accounts) {
  const container = document.getElementById('graveyard-container');
  if (!container) return;

  container.innerHTML = '';
  if (accounts.length === 0) {
    container.innerHTML = `
      <div class="col-span-full glass-panel p-12 text-center text-slate-400 font-sans">
        <span class="material-symbols-outlined block text-3xl mb-2 text-slate-500">lock_open</span>
        <p class="body-main text-slate-300">No verified account detected.</p>
      </div>
    `;
    updateSelectAllState([]);
    return;
  }

  accounts.forEach((account, idx) => {
    const card = buildPlatformCard(account);
    card.style.opacity = '0';
    card.style.transform = 'translateY(10px)';
    card.style.transition = 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)';
    container.appendChild(card);
    
    // Wire selection checkbox change listener
    const cb = card.querySelector('.card-select-checkbox');
    if (cb) {
      cb.addEventListener('change', (e) => {
        const platKey = e.target.getAttribute('data-platform-id');
        if (e.target.checked) {
          state.selectedPlatforms.add(platKey);
        } else {
          state.selectedPlatforms.delete(platKey);
        }
        updateSelectAllState(accounts);
      });
    }

    // Smooth staggering fade-in
    setTimeout(() => {
      card.style.opacity = '1';
      card.style.transform = 'translateY(0)';
    }, idx * 40);
  });

  updateSelectAllState(accounts);
}

function updateSelectAllState(visibleAccounts) {
  const selectAllCheckbox = document.getElementById('select-all-platforms');
  const countLabel = document.getElementById('selected-count-label');
  const bulkPurgeBtn = document.getElementById('bulk-purge-btn');

  if (visibleAccounts.length === 0) {
    if (selectAllCheckbox) {
      selectAllCheckbox.checked = false;
      selectAllCheckbox.disabled = true;
    }
    if (countLabel) countLabel.classList.add('hidden');
    if (bulkPurgeBtn) {
      bulkPurgeBtn.disabled = true;
      bulkPurgeBtn.classList.add('opacity-50', 'cursor-not-allowed');
      bulkPurgeBtn.classList.remove('opacity-100', 'cursor-pointer');
    }
    return;
  }

  if (selectAllCheckbox) selectAllCheckbox.disabled = false;

  const allSelected = visibleAccounts.every(acc => state.selectedPlatforms.has(acc.platform.toLowerCase().trim()));
  if (selectAllCheckbox) selectAllCheckbox.checked = allSelected;

  const totalSelected = state.selectedPlatforms.size;

  if (countLabel) {
    if (totalSelected > 0) {
      countLabel.innerText = `(${totalSelected} selected)`;
      countLabel.classList.remove('hidden');
    } else {
      countLabel.classList.add('hidden');
    }
  }

  if (bulkPurgeBtn) {
    if (totalSelected > 0) {
      bulkPurgeBtn.disabled = false;
      bulkPurgeBtn.classList.remove('opacity-50', 'cursor-not-allowed');
      bulkPurgeBtn.classList.add('opacity-100', 'cursor-pointer');
    } else {
      bulkPurgeBtn.disabled = true;
      bulkPurgeBtn.classList.add('opacity-50', 'cursor-not-allowed');
      bulkPurgeBtn.classList.remove('opacity-100', 'cursor-pointer');
    }
  }
}

function handleSelectAllToggle(event) {
  const checked = event.target.checked;
  
  const searchQuery = (document.getElementById('platform-search')?.value || '').toLowerCase().trim();
  const categoryFilter = document.getElementById('category-filter')?.value || '';
  const riskFilter = document.getElementById('risk-filter')?.value || '';

  const visibleAccounts = state.detectedPlatforms.filter(account => {
    const nameMatch = account.platform.toLowerCase().includes(searchQuery);
    const categoryMatch = !categoryFilter || account.category === categoryFilter;
    const riskMatch = !riskFilter || account.risk === riskFilter;
    return nameMatch && categoryMatch && riskMatch;
  });

  visibleAccounts.forEach(acc => {
    const platKey = acc.platform.toLowerCase().trim();
    if (checked) {
      state.selectedPlatforms.add(platKey);
    } else {
      state.selectedPlatforms.delete(platKey);
    }
  });

  document.querySelectorAll('.card-select-checkbox').forEach(cb => {
    const id = cb.getAttribute('data-platform-id');
    cb.checked = state.selectedPlatforms.has(id);
  });

  updateSelectAllState(visibleAccounts);
}

function buildPlatformCard(account) {
  const pName = account.platform;
  const key = pName.toLowerCase().trim();
  
  const displayName = pName.charAt(0).toUpperCase() + pName.slice(1);
  const firstDetected = account.firstDetected || 'Unavailable';
  const lastActive = account.lastActive || 'Unavailable';
  const method = account.source || 'Unavailable';
  const data = account.retainedData ? (Array.isArray(account.retainedData) ? account.retainedData.join(', ') : account.retainedData) : 'Unavailable';

  // Verification Badge logic
  const status = account.status || 'Active';
  const verifStatus = account.verificationStatus || 'VERIFIED';
  const confidence = account.confidenceScore || 90;
  
  let verifColorClass = 'verif-badge-verified';
  let verifIcon = 'verified';
  if (verifStatus === 'UNVERIFIED') {
    verifColorClass = 'verif-badge-unverified';
    verifIcon = 'info';
  } else if (verifStatus === 'SUSPICIOUS') {
    verifColorClass = 'verif-badge-suspicious';
    verifIcon = 'gpp_maybe';
  }

  const statusBadgeHtml = `
    <div class="flex items-center gap-1.5 flex-wrap">
      ${status === 'Ghost' ? `
        <span class="px-2 py-0.5 border text-[10px] font-mono font-bold uppercase rounded-md tracking-wider text-amber-400 border-amber-500/20 bg-amber-500/10 shadow-[0_0_10px_rgba(245,158,11,0.15)] flex items-center gap-1 select-none animate-pulse">
          <span class="w-1.5 h-1.5 rounded-full bg-amber-400"></span> GHOST
        </span>
      ` : status === 'Inactive' ? `
        <span class="px-2 py-0.5 border text-[10px] font-mono font-bold uppercase rounded-md tracking-wider text-slate-400 border-white/10 bg-white/5 flex items-center gap-1 select-none">
          <span class="w-1.5 h-1.5 rounded-full bg-slate-400"></span> INACTIVE
        </span>
      ` : `
        <span class="px-2 py-0.5 border text-[10px] font-mono font-bold uppercase rounded-md tracking-wider text-emerald-400 border-emerald-500/20 bg-emerald-500/10 flex items-center gap-1 select-none">
          <span class="w-1.5 h-1.5 rounded-full bg-emerald-400"></span> ACTIVE
        </span>
      `}
      
      <!-- Verification Badge -->
      <span class="px-2 py-0.5 border text-[10px] font-mono font-bold uppercase rounded-md tracking-wider ${verifColorClass} flex items-center gap-1 select-none">
        <span class="material-symbols-outlined text-[11px]">${verifIcon}</span> ${verifStatus} (${confidence}%)
      </span>
    </div>
  `;

  let riskColorClass = 'text-slate-400 border-white/5 bg-white/2';
  if (account.risk === 'CRITICAL') {
    riskColorClass = 'text-rose-400 border-rose-500/25 bg-rose-500/10 shadow-[0_0_12px_rgba(244,63,94,0.15)]';
  } else if (account.risk === 'HIGH') {
    riskColorClass = 'text-orange-400 border-orange-500/25 bg-orange-500/10 shadow-[0_0_10px_rgba(249,115,22,0.12)]';
  } else if (account.risk === 'MEDIUM') {
    riskColorClass = 'text-indigo-400 border-indigo-400/25 bg-indigo-400/10';
  } else if (account.risk === 'LOW') {
    riskColorClass = 'text-emerald-400 border-emerald-500/25 bg-emerald-500/10';
  }

  const domain = getPlatformDomain(pName);
  const logoUrl = `https://www.google.com/s2/favicons?sz=64&domain=${domain}`;
  const isSelected = state.selectedPlatforms.has(key);

  const card = document.createElement('div');
  card.className = 'glass-panel flex flex-col gap-4 bg-[#111827]/40 border border-white/8';
  card.style.padding = '24px'; // Premium card padding
  card.setAttribute('data-platform', key);
  card.innerHTML = `
    <div class="flex justify-between items-start">
      <div class="flex gap-3.5 items-center">
        <!-- Multi-select checkbox -->
        <label class="custom-checkbox-container flex items-center cursor-pointer shrink-0">
          <input type="checkbox" class="hidden-checkbox card-select-checkbox" data-platform-id="${key}" ${isSelected ? 'checked' : ''} />
          <span class="custom-checkbox flex items-center justify-center border border-white/20 rounded w-4.5 h-4.5 bg-black/40 text-transparent text-[11px] font-bold">
            <span class="material-symbols-outlined text-[12px] leading-none select-none font-bold">check</span>
          </span>
        </label>
        <div class="w-11 h-11 bg-slate-900/60 rounded-xl flex items-center justify-center overflow-hidden border border-white/8 shrink-0">
          <img alt="${displayName}" class="w-6.5 h-6.5 object-contain" src="${logoUrl}" onerror="this.src='https://www.google.com/s2/favicons?sz=64&domain=google.com'" />
        </div>
        <div class="space-y-1">
          <div class="flex items-center gap-2 flex-wrap">
            <h3 class="card-title text-slate-100">${displayName}</h3>
          </div>
          <p class="metadata-text text-[#C4B5FD] uppercase tracking-wider mt-0.5 font-mono">${method}</p>
        </div>
      </div>
      <span class="px-2.5 py-0.5 border font-mono rounded-md tracking-wider ${riskColorClass}" style="font-size: 13px; font-weight: 700;">${account.risk || 'LOW'}</span>
    </div>

    <!-- Status Badges row -->
    <div class="border-t border-white/5 pt-2">
      ${statusBadgeHtml}
    </div>
    
    <div class="grid grid-cols-2 gap-3.5 border-t border-white/5 pt-3.5" style="font-size: 15px;">
      <div>
        <span class="metadata-text text-slate-500 uppercase block tracking-wider" style="font-size: 13px; font-weight: 600;">Joined Date</span>
        <p class="text-slate-300 font-semibold mt-1">${firstDetected}</p>
      </div>
      <div>
        <span class="metadata-text text-slate-500 uppercase block tracking-wider" style="font-size: 13px; font-weight: 600;">Last Active</span>
        <p class="text-slate-300 font-semibold mt-1">${lastActive}</p>
      </div>
    </div>

    <!-- OTP / Device / Location details if present -->
    <div class="border-t border-white/5 pt-3.5 space-y-2 text-[14px]">
      ${account.lastOtp ? `
      <div class="flex justify-between items-center bg-white/2 px-3 py-1.5 rounded-lg border border-white/5 font-mono">
        <span class="text-slate-500">Last OTP Received:</span>
        <span class="text-[#C4B5FD] font-bold select-all tracking-wider">${account.lastOtp}</span>
      </div>` : ''}
      <div class="flex justify-between items-center text-slate-400 font-sans">
        <span class="text-slate-500 font-mono text-[12px] uppercase tracking-wider">Device Auth:</span>
        <span class="text-slate-200 font-medium">${account.sourceDevice || 'Unavailable'}</span>
      </div>
      <div class="flex justify-between items-center text-slate-400 font-sans">
        <span class="text-slate-500 font-mono text-[12px] uppercase tracking-wider">Security Location:</span>
        <span class="text-slate-200 font-medium flex items-center gap-1">
          <span class="material-symbols-outlined text-[16px] text-rose-400 shrink-0">location_on</span>
          ${account.loginLocation || 'Unavailable'}
        </span>
      </div>
    </div>
    
    <div class="bg-black/20 p-3.5 rounded-xl border border-white/5">
      <span class="metadata-text text-slate-500 block uppercase tracking-wider" style="font-size: 13px;">Retained Telemetry Data:</span>
      <p class="body-main text-slate-300 mt-1.5 truncate" title="${data}">${data}</p>
    </div>
    
    <a href="deletion.html?platform=${encodeURIComponent(pName)}" class="btn-premium w-full text-center hover:shadow-lg transition-all duration-300 flex items-center justify-center" style="padding: 0.875rem 1.5rem;">
      Authorize Deletion
    </a>
  `;

  return card;
}

function getPlatformDomain(platform) {
  const p = platform.toLowerCase().trim();
  if (p.includes('amazon')) return 'amazon.in';
  if (p.includes('housing')) return 'housing.com';
  if (p.includes('quora')) return 'quora.com';
  if (p.includes('reddit')) return 'reddit.com';
  if (p.includes('linkedin')) return 'linkedin.com';
  if (p.includes('swiggy')) return 'swiggy.in';
  if (p.includes('zomato')) return 'zomato.com';
  if (p.includes('netflix')) return 'netflix.com';
  if (p.includes('instagram')) return 'instagram.com';
  if (p.includes('spotify')) return 'spotify.com';
  if (p.includes('github')) return 'github.com';
  return `${p}.com`;
}

// ==========================================
// 4. SEARCH, FILTERS & BULK PURGE LOGIC
// ==========================================
state.selectedPlatforms = new Set();
state.isPurging = false;

function initDashboardControls() {
  const scanBtn = document.getElementById('start-scan-btn');
  if (scanBtn) {
    scanBtn.addEventListener('click', runDynamicPrivacyScan);
  }
  
  // Set current date in dashboard stably
  const quoteDate = document.getElementById('current-quote-date');
  if (quoteDate) {
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    quoteDate.innerText = new Date().toLocaleDateString('en-US', options);
  }

  // Filters event listeners
  document.getElementById('platform-search')?.addEventListener('input', filterAndRenderPlatforms);
  document.getElementById('category-filter')?.addEventListener('change', filterAndRenderPlatforms);
  document.getElementById('risk-filter')?.addEventListener('change', filterAndRenderPlatforms);

  // Select all checkbox listener
  document.getElementById('select-all-platforms')?.addEventListener('change', handleSelectAllToggle);

  // Bulk Purge Modal Triggers
  document.getElementById('bulk-purge-btn')?.addEventListener('click', openPurgeModal);
  document.getElementById('close-purge-modal-btn')?.addEventListener('click', closePurgeModal);
  document.getElementById('cancel-purge-btn')?.addEventListener('click', closePurgeModal);
  document.getElementById('start-purge-execution-btn')?.addEventListener('click', executeBulkPurge);
}

function openPurgeModal() {
  if (state.selectedPlatforms.size === 0) return;

  const modal = document.getElementById('purge-modal');
  const queueList = document.getElementById('purge-queue-list');
  const terminal = document.getElementById('purge-terminal');
  const progressFill = document.getElementById('purge-progress-fill');
  const progressPercent = document.getElementById('purge-progress-percent');
  const progressLabel = document.getElementById('purge-progress-label');
  const fallbackPanel = document.getElementById('purge-fallback-panel');

  if (modal) modal.classList.remove('hidden');
  if (fallbackPanel) fallbackPanel.classList.add('hidden');
  if (progressFill) progressFill.style.width = '0%';
  if (progressPercent) progressPercent.innerText = '0%';
  if (progressLabel) progressLabel.innerText = `Queue: ${state.selectedPlatforms.size} platforms remaining`;

  // Render initial pending queue list
  if (queueList) {
    queueList.innerHTML = '';
    state.selectedPlatforms.forEach(platKey => {
      const acc = state.detectedPlatforms.find(a => a.platform.toLowerCase().trim() === platKey);
      const platName = acc ? acc.platform : platKey;
      const row = document.createElement('div');
      row.className = 'flex justify-between items-center text-xs py-1.5 border-b border-white/5 last:border-b-0 text-slate-300';
      row.setAttribute('data-queue-platform', platKey);
      row.innerHTML = `
        <span class="font-semibold">${platName}</span>
        <span class="status-badge font-mono text-[10px] px-2 py-0.5 rounded bg-slate-500/10 text-slate-400 border border-white/5">PENDING</span>
      `;
      queueList.appendChild(row);
    });
  }

  // Initialize terminal output
  if (terminal) {
    terminal.innerHTML = '<div>[SYSTEM] Purge Engine initialized. Awaiting confirmation...</div>';
  }

  // Enable footer buttons
  const startBtn = document.getElementById('start-purge-execution-btn');
  const cancelBtn = document.getElementById('cancel-purge-btn');
  const closeBtn = document.getElementById('close-purge-modal-btn');
  if (startBtn) startBtn.disabled = false;
  if (cancelBtn) cancelBtn.disabled = false;
  if (closeBtn) closeBtn.disabled = false;
}

function closePurgeModal() {
  if (state.isPurging) return; // prevent closing during active purge
  const modal = document.getElementById('purge-modal');
  if (modal) modal.classList.add('hidden');
}

function appendPurgeTerminalLog(type, message) {
  const terminal = document.getElementById('purge-terminal');
  if (!terminal) return;

  const row = document.createElement('div');
  row.className = 'leading-relaxed select-all';
  
  if (type === 'error') {
    row.className += ' text-rose-400';
  } else if (type === 'success') {
    row.className += ' text-emerald-400';
  } else {
    row.className += ' text-slate-300';
  }

  row.innerText = `[${new Date().toLocaleTimeString()}] ${message}`;
  terminal.appendChild(row);
  terminal.scrollTop = terminal.scrollHeight;
}

function updateQueueItemStatus(platKey, status) {
  const item = document.querySelector(`[data-queue-platform="${platKey}"]`);
  if (!item) return;

  const badge = item.querySelector('.status-badge');
  if (!badge) return;

  badge.className = 'status-badge font-mono text-[10px] px-2 py-0.5 rounded';
  
  if (status === 'purging') {
    badge.className += ' bg-amber-500/10 text-amber-400 border border-amber-500/25 animate-pulse';
    badge.innerText = 'PURGING...';
  } else if (status === 'completed') {
    badge.className += ' bg-emerald-500/10 text-emerald-400 border border-emerald-500/25';
    badge.innerText = 'COMPLETED';
  } else if (status === 'failed') {
    badge.className += ' bg-rose-500/10 text-rose-400 border border-rose-500/25';
    badge.innerText = 'FAILED';
  } else {
    badge.className += ' bg-slate-500/10 text-slate-400 border border-white/5';
    badge.innerText = 'PENDING';
  }
}

async function executePlatformPurge(platformName) {
  return new Promise(async (resolve) => {
    try {
      const response = await fetch('/api/purge-account', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ website: platformName, otp: '123456' })
      });

      if (!response.ok) {
        throw new Error(`Server returned status ${response.status}`);
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop(); // keep last incomplete line

        for (const line of lines) {
          if (!line.trim()) continue;
          try {
            const data = JSON.parse(line);
            appendPurgeTerminalLog(data.type, `[${platformName.toUpperCase()}] ${data.message}`);
          } catch (e) {
            appendPurgeTerminalLog('info', `[${platformName.toUpperCase()}] ${line}`);
          }
        }
      }
      resolve();
    } catch (err) {
      resolve({ error: err.message });
    }
  });
}

function renderFallbackLinks(failedOrUnsupportedPlatforms) {
  const panel = document.getElementById('purge-fallback-panel');
  const linksContainer = document.getElementById('purge-fallback-links');
  if (!panel || !linksContainer) return;

  if (failedOrUnsupportedPlatforms.length === 0) {
    panel.classList.add('hidden');
    return;
  }

  linksContainer.innerHTML = '';
  failedOrUnsupportedPlatforms.forEach(plat => {
    const acc = state.detectedPlatforms.find(a => a.platform.toLowerCase().trim() === plat.toLowerCase().trim());
    const deletionLink = acc ? acc.deletionLink : `https://google.com/search?q=how+to+delete+${plat}+account`;
    
    const badge = document.createElement('a');
    badge.href = deletionLink;
    badge.target = '_blank';
    badge.className = 'px-3 py-1.5 bg-rose-500/10 border border-rose-500/30 hover:bg-rose-500 hover:text-black text-rose-300 rounded-lg text-xs font-mono font-bold transition-all duration-200 flex items-center gap-1';
    badge.innerHTML = `
      <span class="material-symbols-outlined text-sm">open_in_new</span>
      Delete ${plat}
    `;
    linksContainer.appendChild(badge);
  });

  panel.classList.remove('hidden');
}

async function executeBulkPurge() {
  if (state.isPurging) return;
  state.isPurging = true;

  const startBtn = document.getElementById('start-purge-execution-btn');
  const cancelBtn = document.getElementById('cancel-purge-btn');
  const closeBtn = document.getElementById('close-purge-modal-btn');
  const progressFill = document.getElementById('purge-progress-fill');
  const progressPercent = document.getElementById('purge-progress-percent');
  const progressLabel = document.getElementById('purge-progress-label');

  if (startBtn) startBtn.disabled = true;
  if (cancelBtn) cancelBtn.disabled = true;
  if (closeBtn) closeBtn.disabled = true;

  const queue = Array.from(state.selectedPlatforms);
  const total = queue.length;
  let processed = 0;
  const failedOrUnsupported = [];

  appendPurgeTerminalLog('info', `[SYSTEM] Starting purge sequence for ${total} platforms.`);

  for (let i = 0; i < total; i++) {
    const platKey = queue[i];
    const acc = state.detectedPlatforms.find(a => a.platform.toLowerCase().trim() === platKey);
    const platName = acc ? acc.platform : platKey;

    updateQueueItemStatus(platKey, 'purging');
    progressLabel.innerText = `Purging ${platName} (${i + 1}/${total})...`;

    appendPurgeTerminalLog('info', `[SYSTEM] Launching sandbox deactivation loop for ${platName}...`);

    const result = await executePlatformPurge(platName);

    if (result && result.error) {
      appendPurgeTerminalLog('error', `[SYSTEM] Failed purging ${platName}: ${result.error}`);
      updateQueueItemStatus(platKey, 'failed');
      failedOrUnsupported.push(platName);
    } else {
      appendPurgeTerminalLog('success', `[SYSTEM] Successfully completed purge for ${platName}.`);
      updateQueueItemStatus(platKey, 'completed');
      
      try {
        const channel = new BroadcastChannel('privacy-updates');
        channel.postMessage({ type: 'purge', platform: platName });
      } catch (bcErr) {}
      
      state.selectedPlatforms.delete(platKey);
    }

    processed++;
    const pct = Math.round((processed / total) * 100);
    if (progressFill) progressFill.style.width = `${pct}%`;
    if (progressPercent) progressPercent.innerText = `${pct}%`;
  }

  appendPurgeTerminalLog('info', '[SYSTEM] Purge sequence finished processing all selected items.');

  if (failedOrUnsupported.length > 0) {
    renderFallbackLinks(failedOrUnsupported);
  }

  // Refetch latest exposure report
  try {
    const res = await fetchWithTimeout('/api/exposure-report', { credentials: 'include', timeout: 10000 });
    if (res.ok) {
      const data = await res.json();
      state.exposureReport = data;
      state.detectedPlatforms = data.accounts || [];
      updateDashboardUI(data);
    }
  } catch (err) {}

  state.isPurging = false;
  if (startBtn) startBtn.disabled = false;
  if (cancelBtn) cancelBtn.disabled = false;
  if (closeBtn) closeBtn.disabled = false;
  
  progressLabel.innerText = `Purge sequence concluded. ${failedOrUnsupported.length} manual fallbacks.`;
}
