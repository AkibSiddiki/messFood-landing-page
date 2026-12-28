// Interactive phone preview tabs
const phoneTabs = document.querySelectorAll('.phone-tab');
const phonePanels = document.querySelectorAll('.phone-panel');

for (const tab of phoneTabs) {
  tab.addEventListener('click', () => {
    const target = tab.dataset.tab;
    for (const t of phoneTabs) {
      t.classList.toggle('is-active', t === tab);
    }
    for (const panel of phonePanels) {
      panel.hidden = panel.dataset.panel !== target;
    }
  });
}

// Interactive morning mode toggle (Breakfast vs Sehri)
const modeButtons = document.querySelectorAll('.mode-btn');
const demoMorningTitle = document.getElementById('demo-morning-title');
const previewMorningLabel = document.getElementById('preview-morning-label');

for (const btn of modeButtons) {
  btn.addEventListener('click', () => {
    const isSehri = btn.dataset.mode === 'sehri';
    for (const b of modeButtons) {
      b.classList.toggle('is-active', b === btn);
    }
    if (demoMorningTitle) {
      demoMorningTitle.textContent = isSehri ? 'সেহরি' : 'সকালের নাস্তা';
    }
    if (previewMorningLabel) {
      previewMorningLabel.textContent = isSehri ? 'সেহরি' : 'সকাল';
    }
  });
}

// Interactive meal stepper & quick presets inside phone preview
const slotState = {
  breakfast: 0,
  lunch: 1,
  dinner: 1,
};

const totalBadge = document.getElementById('demo-meal-total');

function formatNum(value) {
  return Number.isInteger(value) ? String(value) : value.toFixed(1);
}

function updateSlotUI(slotName) {
  const card = document.querySelector(`.meal-slot-card[data-slot="${slotName}"]`);
  if (!card) return;
  const val = slotState[slotName];
  const valEl = card.querySelector('.step-val');
  if (valEl) valEl.textContent = formatNum(val);

  for (const presetBtn of card.querySelectorAll('.preset-btn')) {
    const presetVal = Number(presetBtn.dataset.preset);
    presetBtn.classList.toggle('is-active', Math.abs(val - presetVal) < 0.01);
  }

  const total = slotState.breakfast + slotState.lunch + slotState.dinner;
  if (totalBadge) totalBadge.textContent = formatNum(total);
}

for (const card of document.querySelectorAll('.meal-slot-card')) {
  const slotName = card.dataset.slot;

  card.addEventListener('click', (event) => {
    const stepBtn = event.target.closest('.step-btn, .guest-btn');
    if (stepBtn) {
      const delta = Number(stepBtn.dataset.delta);
      const next = Math.max(0, Math.min(20, Math.round((slotState[slotName] + delta) * 2) / 2));
      slotState[slotName] = next;
      updateSlotUI(slotName);
      return;
    }

    const presetBtn = event.target.closest('.preset-btn');
    if (presetBtn) {
      slotState[slotName] = Number(presetBtn.dataset.preset);
      updateSlotUI(slotName);
    }
  });
}

// Native modal dialog for WhatsApp summary preview
const summaryDialog = document.getElementById('summary-dialog');
const openButtons = [
  document.getElementById('open-summary-btn'),
  document.getElementById('hero-demo-btn'),
];

for (const btn of openButtons) {
  btn?.addEventListener('click', () => {
    summaryDialog?.showModal();
  });
}

// Light-dismiss fallback for browsers without <dialog closedby="any">
if (summaryDialog && !('closedBy' in HTMLDialogElement.prototype)) {
  const outside = (e) => {
    const r = summaryDialog.getBoundingClientRect();
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  };
  let pressedOutside = false;
  summaryDialog.addEventListener('pointerdown', (e) => {
    pressedOutside = outside(e);
  });
  summaryDialog.addEventListener('pointerup', (e) => {
    if (pressedOutside && outside(e)) summaryDialog.close();
  });
}

const copyBtn = document.getElementById('copy-summary-btn');
const summaryTextEl = document.getElementById('summary-text');

copyBtn?.addEventListener('click', async () => {
  if (!summaryTextEl) return;
  try {
    await navigator.clipboard.writeText(summaryTextEl.textContent.trim());
    const original = copyBtn.textContent;
    copyBtn.textContent = 'Copied!';
    setTimeout(() => {
      copyBtn.textContent = original;
    }, 1800);
  } catch {
    copyBtn.textContent = 'Copy manually';
  }
});

// Load latest APK download link from GitHub Releases (with cache + version.json fallback)
const GITHUB_LATEST_RELEASE_API =
  'https://api.github.com/repos/AkibSiddiki/messFood-landing-page/releases/latest';
const GITHUB_LATEST_APK_URL =
  'https://github.com/AkibSiddiki/messFood-landing-page/releases/latest/download/app-release.apk';
const RELEASE_CACHE_KEY = 'messfood_latest_release_v1';
const RELEASE_CACHE_TTL_MS = 10 * 60 * 1000;

function readCachedRelease() {
  try {
    const raw = localStorage.getItem(RELEASE_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed?.data?.apkUrl) return null;
    return parsed;
  } catch {
    return null;
  }
}

function writeCachedRelease(data) {
  try {
    localStorage.setItem(RELEASE_CACHE_KEY, JSON.stringify({ ts: Date.now(), data }));
  } catch {
    // Ignore storage quota or privacy mode errors.
  }
}

function getFileNameFromUrl(url, fallback) {
  try {
    const pathname = new URL(url).pathname;
    const last = pathname.split('/').filter(Boolean).pop();
    if (last?.toLowerCase().endsWith('.apk')) return last;
  } catch {
    // Ignore invalid URL.
  }
  return fallback;
}

function applyReleaseUI({ versionLabel, apkUrl, fileName, sizeBytes, releaseUrl }) {
  const heroBtn = document.getElementById('hero-download-btn');
  const heroLabel = document.getElementById('hero-download-label');
  const headerBtn = document.getElementById('header-download-btn');
  const metaEl = document.getElementById('release-meta');

  if (heroBtn && apkUrl) {
    heroBtn.setAttribute('href', apkUrl);
    if (fileName) heroBtn.setAttribute('download', fileName);
  }
  if (heroLabel && versionLabel) {
    heroLabel.textContent = `Download Android APK (${versionLabel})`;
  }
  if (headerBtn && apkUrl) {
    headerBtn.setAttribute('href', apkUrl);
    if (fileName) headerBtn.setAttribute('download', fileName);
  }
  if (metaEl && versionLabel) {
    const sizeText = sizeBytes
      ? ` • ${(sizeBytes / (1024 * 1024)).toFixed(1)} MB`
      : '';
    const fileText = fileName ? ` • ${fileName}` : '';
    const link = document.createElement('a');
    link.href = releaseUrl || 'https://github.com/AkibSiddiki/messFood-landing-page/releases/latest';
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = versionLabel;

    metaEl.textContent = 'Latest GitHub Release: ';
    metaEl.append(link, `${fileText}${sizeText}`);
  }
}

async function loadLatestRelease() {
  const cached = readCachedRelease();
  if (cached && Date.now() - cached.ts < RELEASE_CACHE_TTL_MS) {
    applyReleaseUI(cached.data);
    return;
  }

  try {
    const ghRes = await fetch(GITHUB_LATEST_RELEASE_API, {
      headers: { Accept: 'application/vnd.github+json' },
    });
    if (ghRes.ok) {
      const release = await ghRes.json();
      const apkAsset = Array.isArray(release.assets)
        ? release.assets.find((a) => a.name?.toLowerCase().endsWith('.apk'))
        : null;

      if (apkAsset?.browser_download_url) {
        const info = {
          versionLabel: release.tag_name || release.name || 'Latest',
          apkUrl: apkAsset.browser_download_url,
          fileName: apkAsset.name,
          sizeBytes: apkAsset.size,
          releaseUrl: release.html_url,
        };
        writeCachedRelease(info);
        applyReleaseUI(info);
        return;
      }
    }
  } catch {
    // Fall back to cache / version.json below.
  }

  if (cached?.data) {
    applyReleaseUI(cached.data);
    return;
  }

  try {
    const res = await fetch(`./version.json?t=${Date.now()}`);
    if (!res.ok) return;
    const data = await res.json();
    if (!data?.version) return;

    const rawUrl = data.apk_url || data.apk_file || GITHUB_LATEST_APK_URL;
    const isGitHubReleaseUrl = rawUrl.includes('github.com/AkibSiddiki/messFood-landing-page/releases/');
    const apkUrl = isGitHubReleaseUrl ? GITHUB_LATEST_APK_URL : rawUrl;
    const fileName = getFileNameFromUrl(apkUrl, `messfood-${data.version}.apk`);

    applyReleaseUI({
      versionLabel: `v${data.version}`,
      apkUrl,
      fileName,
    });
  } catch {
    // Keep static GitHub Releases latest APK link if offline.
  }
}

loadLatestRelease();
