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
  document.getElementById('cta-summary-btn'),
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

// Load latest APK release metadata from version.json
async function loadLatestRelease() {
  try {
    const res = await fetch(`./version.json?t=${Date.now()}`);
    if (!res.ok) return;
    const data = await res.json();
    if (!data || !data.version) return;

    const apkHref = data.apk_file || data.apk_url;
    const fileName = `messfood-${data.version}.apk`;
    const heroBtn = document.getElementById('hero-download-btn');
    const ctaBtn = document.getElementById('cta-download-btn');
    const metaEl = document.getElementById('latest-version-meta');

    if (heroBtn && apkHref) {
      heroBtn.setAttribute('href', apkHref);
      heroBtn.setAttribute('download', fileName);
    }
    if (ctaBtn && apkHref) {
      ctaBtn.setAttribute('href', apkHref);
      ctaBtn.setAttribute('download', fileName);
      ctaBtn.textContent = `Download APK (v${data.version})`;
    }
    if (metaEl) {
      const notes = data.release_notes ? ` — ${data.release_notes}` : '';
      metaEl.textContent = `Latest release: v${data.version} (${fileName})${notes}`;
    }
  } catch {
    // Keep static fallback attributes if version.json cannot be fetched.
  }
}

loadLatestRelease();
