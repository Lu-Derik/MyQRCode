import QRCode from 'qrcode';
import jsQR from 'jsqr';
import './style.css';
import { LANGUAGES, getLanguage, setLanguage, t } from './i18n.js';

const app = document.querySelector('#app');

const templateDefinitions = {
  free: {
    buildContent: (fields) => fields.raw ?? ''
  },
  wifi: {
    fields: [
      { key: 'ssid', placeholder: 'MyWiFi' },
      { key: 'password', placeholder: '12345678' },
      {
        key: 'encryption',
        type: 'select',
        options: [
          { value: 'WPA', label: 'WPA/WPA2' },
          { value: 'WEP', label: 'WEP' },
          { value: 'nopass', labelKey: 'templates.wifi.nopass' }
        ]
      },
      { key: 'hidden', type: 'checkbox' }
    ],
    buildContent: (fields) => {
      if (!fields.ssid) {
        return '';
      }

      const safeSsid = escapeTemplateValue(fields.ssid);
      const safePassword = escapeTemplateValue(fields.password ?? '');

      return `WIFI:T:${fields.encryption || 'WPA'};S:${safeSsid};P:${safePassword};H:${fields.hidden ? 'true' : 'false'};;`;
    }
  },
  contact: {
    fields: [
      { key: 'name' },
      { key: 'org', placeholder: 'Acme Studio' },
      { key: 'title', placeholder: 'Product Designer' },
      { key: 'phone', placeholder: '+86 13800000000' },
      { key: 'email', placeholder: 'name@example.com' },
      { key: 'website', placeholder: 'https://example.com' },
      { key: 'address' }
    ],
    buildContent: (fields) => {
      if (!fields.name && !fields.phone && !fields.email) {
        return '';
      }

      return [
        'BEGIN:VCARD',
        'VERSION:3.0',
        `FN:${fields.name ?? ''}`,
        `ORG:${fields.org ?? ''}`,
        `TITLE:${fields.title ?? ''}`,
        `TEL:${fields.phone ?? ''}`,
        `EMAIL:${fields.email ?? ''}`,
        `URL:${fields.website ?? ''}`,
        `ADR:;;${fields.address ?? ''}`,
        'END:VCARD'
      ].join('\n');
    }
  },
  sms: {
    fields: [
      { key: 'phone', placeholder: '+86 13800000000' },
      { key: 'message' }
    ],
    buildContent: (fields) => {
      if (!fields.phone) {
        return '';
      }

      return `SMSTO:${fields.phone}:${fields.message ?? ''}`;
    }
  },
  email: {
    fields: [
      { key: 'to', placeholder: 'hello@example.com' },
      { key: 'subject' },
      { key: 'body' }
    ],
    buildContent: (fields) => {
      if (!fields.to) {
        return '';
      }

      const params = new URLSearchParams();

      if (fields.subject) {
        params.set('subject', fields.subject);
      }

      if (fields.body) {
        params.set('body', fields.body);
      }

      const query = params.toString();
      return `mailto:${fields.to}${query ? `?${query}` : ''}`;
    }
  }
};

app.innerHTML = `
  <main class="shell">
    <section class="hero-panel">
      <div class="hero-top">
        <p class="eyebrow">Pure Frontend QR Studio</p>
        <label class="language-switch">
          <svg aria-hidden="true" viewBox="0 0 24 24" width="16" height="16"><path fill="none" stroke="currentColor" stroke-width="1.8" d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm0 0c2.4 2.5 3.6 5.5 3.6 9s-1.2 6.5-3.6 9m0-18C9.6 5.5 8.4 8.5 8.4 12s1.2 6.5 3.6 9M3.5 9h17M3.5 15h17"/></svg>
          <select id="language-switch" data-i18n-aria-label="lang.label"></select>
        </label>
      </div>
      <h1 data-i18n="hero.title"></h1>
      <p class="hero-copy" data-i18n="hero.copy"></p>

      <div class="composer">
        <section class="decode-panel">
          <div class="section-head">
            <span data-i18n="decode.title"></span>
            <p data-i18n="decode.subtitle"></p>
          </div>
          <label class="field" for="decode-image-input">
            <span data-i18n="decode.fileLabel"></span>
            <input id="decode-image-input" type="file" accept="image/*" />
          </label>
          <div id="paste-target" class="paste-target" tabindex="0" data-i18n-aria-label="decode.pasteAria">
            <strong class="hint-fine" data-i18n="decode.pasteTitle"></strong>
            <span class="hint-fine" data-i18n="decode.pasteHint"></span>
            <strong class="hint-touch" data-i18n="decode.pasteTitleTouch"></strong>
            <span class="hint-touch" data-i18n="decode.pasteHintTouch"></span>
            <button id="paste-button" type="button" class="ghost subtle" data-i18n="decode.pasteButton" hidden></button>
          </div>
          <div class="camera-controls">
            <button id="start-camera-button" type="button" data-i18n="camera.start"></button>
            <button id="stop-camera-button" type="button" class="ghost" hidden data-i18n="camera.stop"></button>
          </div>
          <figure id="decode-preview" class="decode-preview" hidden>
            <video id="camera-video" class="camera-video" playsinline muted hidden></video>
            <canvas id="decoded-qr-canvas" class="decoded-qr-canvas" data-i18n-aria-label="decode.previewAria" hidden></canvas>
            <figcaption id="decode-preview-caption" class="microcopy"></figcaption>
          </figure>
          <p id="decode-status" class="microcopy" aria-live="polite"></p>
          <div id="decode-result" class="decode-result" hidden>
            <pre id="decoded-content"></pre>
            <button id="copy-decoded-button" type="button" class="ghost subtle" data-i18n="decode.copy"></button>
          </div>
        </section>

        <section class="template-panel">
          <div class="section-head">
            <span data-i18n="templates.title"></span>
            <p id="template-hint"></p>
          </div>
          <div id="template-tabs" class="template-tabs"></div>
          <div id="template-fields" class="template-fields"></div>
        </section>

        <label class="field field-large" for="content-input">
          <span data-i18n="content.label"></span>
          <textarea id="content-input" data-i18n-placeholder="content.placeholder">https://example.com</textarea>
          <div class="capacity-meter" aria-live="polite">
            <div class="capacity-bar"><span id="capacity-fill"></span></div>
            <p id="capacity-text" class="microcopy"></p>
          </div>
        </label>

        <div id="mobile-preview-slot" class="mobile-preview-slot"></div>

        <div class="controls">
          <label class="field" for="size-input">
            <span data-i18n="size.label"></span>
            <input id="size-input" type="range" min="160" max="420" step="20" value="260" />
            <strong id="size-value">260 px</strong>
          </label>

          <label class="field" for="margin-input">
            <span data-i18n="margin.label"></span>
            <input id="margin-input" type="range" min="0" max="8" step="1" value="2" />
            <strong id="margin-value">2</strong>
          </label>
        </div>

        <div class="controls controls-double color-row">
          <label class="field" for="dark-color-input">
            <span data-i18n="color.dark"></span>
            <input id="dark-color-input" type="color" value="#102a43" />
          </label>

          <label class="field" for="light-color-input">
            <span data-i18n="color.light"></span>
            <input id="light-color-input" type="color" value="#fefbf4" />
          </label>
        </div>

        <div class="controls controls-double">
          <label class="field" for="ec-level-input">
            <span data-i18n="ec.label"></span>
            <select id="ec-level-input">
              <option value="L"></option>
              <option value="M" selected></option>
              <option value="Q"></option>
              <option value="H"></option>
            </select>
          </label>

          <div class="field">
            <span data-i18n="ec.noteLabel"></span>
            <p id="ec-level-note" class="microcopy"></p>
          </div>
        </div>

        <div class="controls controls-double logo-row">
          <label class="field" for="logo-input">
            <span data-i18n="logo.label"></span>
            <input id="logo-input" type="file" accept="image/*" />
          </label>

          <div class="field logo-actions">
            <span data-i18n="logo.actions"></span>
            <button id="remove-logo-button" type="button" class="ghost subtle" data-i18n="logo.remove"></button>
            <p id="logo-name" class="microcopy"></p>
          </div>
        </div>

        <div class="actions">
          <button id="download-button" type="button"></button>
          <button id="share-button" type="button" class="ghost" data-i18n="actions.share" hidden></button>
          <button id="clear-button" type="button" class="ghost" data-i18n="actions.clear"></button>
        </div>
      </div>
    </section>

    <aside class="preview-panel">
      <div class="preview-card">
        <div class="preview-head">
          <p data-i18n="preview.title"></p>
          <span id="status-text"></span>
        </div>
        <canvas id="qr-canvas" width="260" height="260" data-i18n-aria-label="preview.aria"></canvas>
        <p id="hint-text" class="hint-text"></p>
      </div>
    </aside>
  </main>
`;

const contentInput = document.querySelector('#content-input');
const sizeInput = document.querySelector('#size-input');
const marginInput = document.querySelector('#margin-input');
const darkColorInput = document.querySelector('#dark-color-input');
const lightColorInput = document.querySelector('#light-color-input');
const ecLevelInput = document.querySelector('#ec-level-input');
const ecLevelNote = document.querySelector('#ec-level-note');
const logoInput = document.querySelector('#logo-input');
const removeLogoButton = document.querySelector('#remove-logo-button');
const logoName = document.querySelector('#logo-name');
const templateTabs = document.querySelector('#template-tabs');
const templateFields = document.querySelector('#template-fields');
const templateHint = document.querySelector('#template-hint');
const sizeValue = document.querySelector('#size-value');
const marginValue = document.querySelector('#margin-value');
const downloadButton = document.querySelector('#download-button');
const clearButton = document.querySelector('#clear-button');
const statusText = document.querySelector('#status-text');
const hintText = document.querySelector('#hint-text');
const canvas = document.querySelector('#qr-canvas');
const capacityMeter = document.querySelector('.capacity-meter');
const capacityFill = document.querySelector('#capacity-fill');
const capacityText = document.querySelector('#capacity-text');
// Version 40 byte-mode capacity per error correction level (QR spec).
const MAX_BYTES_BY_LEVEL = { L: 2953, M: 2331, Q: 1663, H: 1273 };
const MIN_PIXELS_PER_MODULE = 8;
const DENSE_VERSION_WARNING = 25;
const utf8Encoder = new TextEncoder();
let renderToken = 0;
const languageSwitch = document.querySelector('#language-switch');
// Elements showing a translatable message; re-rendered when the language changes.
const activeMessages = new Map();

function setMessage(element, key, params = {}) {
  activeMessages.set(element, { key, params });
  element.textContent = t(key, params);
}

function renderLanguageSwitch() {
  languageSwitch.innerHTML = LANGUAGES.map(
    ({ code, label, htmlLang }) => `<option value="${code}" lang="${htmlLang}">${label}</option>`
  ).join('');
  languageSwitch.value = getLanguage();
}

function applyStaticTranslations() {
  const language = LANGUAGES.find(({ code }) => code === getLanguage());
  document.documentElement.lang = language.htmlLang;
  document.querySelector('meta[name="description"]')?.setAttribute('content', t('meta.description'));

  document.querySelectorAll('[data-i18n]').forEach((element) => {
    element.textContent = t(element.dataset.i18n);
  });
  document.querySelectorAll('[data-i18n-placeholder]').forEach((element) => {
    element.placeholder = t(element.dataset.i18nPlaceholder);
  });
  document.querySelectorAll('[data-i18n-aria-label]').forEach((element) => {
    element.setAttribute('aria-label', t(element.dataset.i18nAriaLabel));
  });
  [...ecLevelInput.options].forEach((option) => {
    option.textContent = t('ec.option', { level: option.value, percent: EC_LEVEL_PERCENT[option.value] });
  });
}

function applyLanguage() {
  renderLanguageSwitch();
  applyStaticTranslations();
  activeMessages.forEach(({ key, params }, element) => {
    element.textContent = t(key, params);
  });
  renderTemplateFields();
  renderQrCode();
}

languageSwitch.addEventListener('change', (event) => {
  setLanguage(event.target.value);
  applyLanguage();
});
const decodeImageInput = document.querySelector('#decode-image-input');
const decodeStatus = document.querySelector('#decode-status');
const decodeResult = document.querySelector('#decode-result');
const decodedContent = document.querySelector('#decoded-content');
const copyDecodedButton = document.querySelector('#copy-decoded-button');
const startCameraButton = document.querySelector('#start-camera-button');
const stopCameraButton = document.querySelector('#stop-camera-button');
const cameraVideo = document.querySelector('#camera-video');
const pasteTarget = document.querySelector('#paste-target');
const decodePreview = document.querySelector('#decode-preview');
const decodedQrCanvas = document.querySelector('#decoded-qr-canvas');
const decodePreviewCaption = document.querySelector('#decode-preview-caption');
const previewCard = document.querySelector('.preview-card');
const previewPanel = document.querySelector('.preview-panel');
const mobilePreviewSlot = document.querySelector('#mobile-preview-slot');
const actionsBar = document.querySelector('.actions');
const pasteButton = document.querySelector('#paste-button');
const shareButton = document.querySelector('#share-button');
const compactLayout = window.matchMedia('(max-width: 920px)');
const touchDevice = window.matchMedia('(hover: none) and (pointer: coarse)');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const CAMERA_SCAN_INTERVAL_MS = 120;
let cameraStream = null;
let cameraFrame = null;
let cameraScanCanvas = null;
let lastCameraScanAt = 0;
let hasDecodedQr = false;

const state = {
  template: 'free',
  templateValues: {
    free: {
      raw: contentInput.value
    }
  },
  content: contentInput.value,
  size: Number(sizeInput.value),
  margin: Number(marginInput.value),
  darkColor: darkColorInput.value,
  lightColor: lightColorInput.value,
  errorCorrectionLevel: ecLevelInput.value,
  logoImage: null,
  logoName: ''
};

function escapeTemplateValue(value) {
  return String(value).replace(/([\\;,:\"])/g, '\\$1');
}

function getTemplateValues(templateKey) {
  if (!state.templateValues[templateKey]) {
    state.templateValues[templateKey] = {};
  }

  return state.templateValues[templateKey];
}

function applyTemplateContent() {
  const definition = templateDefinitions[state.template];
  const values = getTemplateValues(state.template);
  const nextContent = definition.buildContent(values);

  state.content = nextContent;
  contentInput.value = nextContent;
  renderQrCode();
}

function renderTemplateFields() {
  const definition = templateDefinitions[state.template];
  const values = getTemplateValues(state.template);

  templateHint.textContent = t(`templates.${state.template}.hint`);

  templateTabs.innerHTML = Object.entries(templateDefinitions)
    .map(
      ([key]) => `
        <button
          type="button"
          class="template-tab ${key === state.template ? 'is-active' : ''}"
          data-template="${key}"
        >
          ${t(`templates.${key}.label`)}
        </button>
      `
    )
    .join('');

  if (!definition.fields) {
    templateFields.innerHTML = `<p class="microcopy">${t('templates.freeNote')}</p>`;
    return;
  }

  templateFields.innerHTML = definition.fields
    .map((field) => {
      const labelKey = `templates.${state.template}.${field.key}`;
      const label = escapeHtml(t(labelKey));
      const translatedPlaceholder = t(`${labelKey}.placeholder`);
      const placeholder = escapeHtml(
        translatedPlaceholder === `${labelKey}.placeholder` ? field.placeholder ?? '' : translatedPlaceholder
      );

      if (field.type === 'checkbox') {
        return `
          <label class="field field-inline" for="field-${field.key}">
            <span>${label}</span>
            <input id="field-${field.key}" data-field-key="${field.key}" type="checkbox" ${values[field.key] ? 'checked' : ''} />
          </label>
        `;
      }

      if (field.type === 'select') {
        return `
          <label class="field" for="field-${field.key}">
            <span>${label}</span>
            <select id="field-${field.key}" data-field-key="${field.key}">
              ${field.options
                .map(
                  (option) => `
                    <option value="${option.value}" ${String(values[field.key] ?? field.options[0].value) === option.value ? 'selected' : ''}>
                      ${option.labelKey ? t(option.labelKey) : option.label}
                    </option>
                  `
                )
                .join('')}
            </select>
          </label>
        `;
      }

      const isLongField = field.key === 'message' || field.key === 'body' || field.key === 'address';

      return `
        <label class="field" for="field-${field.key}">
          <span>${label}</span>
          ${
            isLongField
              ? `<textarea id="field-${field.key}" data-field-key="${field.key}" placeholder="${placeholder}">${escapeHtml(values[field.key] ?? '')}</textarea>`
              : `<input id="field-${field.key}" data-field-key="${field.key}" type="text" value="${escapeHtml(values[field.key] ?? '')}" placeholder="${placeholder}" />`
          }
        </label>
      `;
    })
    .join('');
}

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function syncTemplateField(event) {
  const target = event.target;
  const fieldKey = target.dataset.fieldKey;

  if (!fieldKey) {
    return;
  }

  const templateValues = getTemplateValues(state.template);
  templateValues[fieldKey] = target.type === 'checkbox' ? target.checked : target.value;
  applyTemplateContent();
}

async function drawLogoOverlay() {
  if (!state.logoImage) {
    return;
  }

  const context = canvas.getContext('2d');
  const canvasSize = canvas.width;
  const logoSize = Math.round(canvasSize * 0.22);
  const padding = Math.max(10, Math.round(logoSize * 0.18));
  const frameSize = logoSize + padding * 2;
  const x = Math.round((canvasSize - frameSize) / 2);
  const y = Math.round((canvasSize - frameSize) / 2);
  const radius = Math.max(16, Math.round(frameSize * 0.22));

  context.save();
  context.fillStyle = state.lightColor;
  drawRoundedRect(context, x, y, frameSize, frameSize, radius);
  context.fill();
  context.shadowColor = 'rgba(16, 42, 67, 0.18)';
  context.shadowBlur = Math.round(canvasSize * 0.035);
  context.drawImage(state.logoImage, x + padding, y + padding, logoSize, logoSize);
  context.restore();
}

function drawRoundedRect(context, x, y, width, height, radius) {
  context.beginPath();
  context.moveTo(x + radius, y);
  context.arcTo(x + width, y, x + width, y + height, radius);
  context.arcTo(x + width, y + height, x, y + height, radius);
  context.arcTo(x, y + height, x, y, radius);
  context.arcTo(x, y, x + width, y, radius);
  context.closePath();
}

function readLogoFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => {
      const image = new Image();

      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error('logo-load-failed'));
      image.src = reader.result;
    };

    reader.onerror = () => reject(new Error('logo-read-failed'));
    reader.readAsDataURL(file);
  });
}

function scanCanvasForQr(scanCanvas, context) {
  const pixels = context.getImageData(0, 0, scanCanvas.width, scanCanvas.height);
  const result = jsQR(pixels.data, scanCanvas.width, scanCanvas.height, { inversionAttempts: 'attemptBoth' });

  if (result) {
    result.errorCorrectionLevel = detectErrorCorrectionLevel(pixels, result);
  }

  return result;
}

const EC_LEVEL_PERCENT = { L: 7, M: 15, Q: 25, H: 30 };
// Format-info error correction bits, per the QR spec: 01 = L, 00 = M, 11 = Q, 10 = H.
const EC_LEVEL_BY_BITS = ['M', 'L', 'H', 'Q'];
const FORMAT_INFO_CODES = Array.from({ length: 32 }, (_, data) => {
  let remainder = data << 10;
  for (let bit = 14; bit >= 10; bit -= 1) {
    if (remainder & (1 << bit)) {
      remainder ^= 0x537 << (bit - 10);
    }
  }
  return { code: ((data << 10) | remainder) ^ 0x5412, level: EC_LEVEL_BY_BITS[data >> 3] };
});

// Perspective transform mapping the unit square onto the quadrilateral p0..p3 (clockwise from top-left).
function createSquareToQuadMapping(p0, p1, p2, p3) {
  const dx3 = p0.x - p1.x + p2.x - p3.x;
  const dy3 = p0.y - p1.y + p2.y - p3.y;
  let a13 = 0;
  let a23 = 0;

  if (dx3 !== 0 || dy3 !== 0) {
    const dx1 = p1.x - p2.x;
    const dx2 = p3.x - p2.x;
    const dy1 = p1.y - p2.y;
    const dy2 = p3.y - p2.y;
    const denominator = dx1 * dy2 - dx2 * dy1;
    a13 = (dx3 * dy2 - dx2 * dy3) / denominator;
    a23 = (dx1 * dy3 - dx3 * dy1) / denominator;
  }

  const a11 = p1.x - p0.x + a13 * p1.x;
  const a21 = p3.x - p0.x + a23 * p3.x;
  const a12 = p1.y - p0.y + a13 * p1.y;
  const a22 = p3.y - p0.y + a23 * p3.y;

  return (u, v) => {
    const w = a13 * u + a23 * v + 1;
    return { x: (a11 * u + a21 * v + p0.x) / w, y: (a12 * u + a22 * v + p0.y) / w };
  };
}

// jsQR does not report the error correction level, so read the 15 format-info bits from the image ourselves.
function detectErrorCorrectionLevel(pixels, result) {
  const { location, version } = result;
  if (!location || !version) return null;

  const dimension = 17 + 4 * version;
  const mapToImage = createSquareToQuadMapping(
    location.topLeftCorner,
    location.topRightCorner,
    location.bottomRightCorner,
    location.bottomLeftCorner
  );
  const luminanceAt = (column, row) => {
    const point = mapToImage((column + 0.5) / dimension, (row + 0.5) / dimension);
    const x = Math.min(pixels.width - 1, Math.max(0, Math.round(point.x)));
    const y = Math.min(pixels.height - 1, Math.max(0, Math.round(point.y)));
    const index = (y * pixels.width + x) * 4;
    return pixels.data[index] * 0.299 + pixels.data[index + 1] * 0.587 + pixels.data[index + 2] * 0.114;
  };

  // Finder pattern reference modules: (3,3) is always dark, (1,1) always light. Works for inverted codes too.
  const darkReference = luminanceAt(3, 3);
  const lightReference = luminanceAt(1, 1);
  if (Math.abs(darkReference - lightReference) < 24) return null;

  const isDark = (column, row) => {
    const value = luminanceAt(column, row);
    return Math.abs(value - darkReference) < Math.abs(value - lightReference);
  };

  const readFormatCopies = (get) => {
    let first = 0;
    for (let x = 0; x <= 8; x += 1) if (x !== 6) first = (first << 1) | get(x, 8);
    for (let y = 7; y >= 0; y -= 1) if (y !== 6) first = (first << 1) | get(8, y);
    let second = 0;
    for (let y = dimension - 1; y >= dimension - 7; y -= 1) second = (second << 1) | get(8, y);
    for (let x = dimension - 8; x < dimension; x += 1) second = (second << 1) | get(x, 8);
    return [first, second];
  };

  const bitCount = (value) => {
    let count = 0;
    for (let rest = value; rest; rest &= rest - 1) count += 1;
    return count;
  };

  // Also try the transposed reading, in case jsQR decoded a mirrored code.
  const readings = [
    ...readFormatCopies((x, y) => (isDark(x, y) ? 1 : 0)),
    ...readFormatCopies((x, y) => (isDark(y, x) ? 1 : 0))
  ];
  let best = { distance: Infinity, level: null };
  for (const reading of readings) {
    for (const { code, level } of FORMAT_INFO_CODES) {
      const distance = bitCount(reading ^ code);
      if (distance < best.distance) best = { distance, level };
    }
  }

  return best.distance <= 3 ? best.level : null;
}

function setErrorCorrectionLevel(level, noteKey) {
  state.errorCorrectionLevel = level;
  ecLevelInput.value = level;
  setMessage(ecLevelNote, noteKey, { level, percent: EC_LEVEL_PERCENT[level] });
}

async function decodeQrImage(file) {
  if (!file.type.startsWith('image/')) {
    throw new Error('decode.invalidFile');
  }

  let image;
  try {
    image = await createImageBitmap(file);
  } catch {
    throw new Error('decode.readFailed');
  }

  const scale = Math.min(1, 2400 / Math.max(image.width, image.height));
  const scanCanvas = document.createElement('canvas');
  scanCanvas.width = Math.max(1, Math.round(image.width * scale));
  scanCanvas.height = Math.max(1, Math.round(image.height * scale));
  const context = scanCanvas.getContext('2d', { willReadFrequently: true });
  context.drawImage(image, 0, 0, scanCanvas.width, scanCanvas.height);
  image.close();

  const result = scanCanvasForQr(scanCanvas, context);

  if (!result) {
    throw new Error('decode.notFound');
  }

  return { result, sourceCanvas: scanCanvas };
}

// Crop the detected QR code (plus a quiet-zone margin) out of the source image and show it.
function showDecodedQr(sourceCanvas, location, captionKey, captionParams = {}) {
  const corners = [
    location.topLeftCorner,
    location.topRightCorner,
    location.bottomRightCorner,
    location.bottomLeftCorner
  ];
  const xs = corners.map((point) => point.x);
  const ys = corners.map((point) => point.y);
  const qrSize = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys));
  const padding = qrSize * 0.12;
  const left = Math.max(0, Math.floor(Math.min(...xs) - padding));
  const top = Math.max(0, Math.floor(Math.min(...ys) - padding));
  const right = Math.min(sourceCanvas.width, Math.ceil(Math.max(...xs) + padding));
  const bottom = Math.min(sourceCanvas.height, Math.ceil(Math.max(...ys) + padding));
  const cropWidth = Math.max(1, right - left);
  const cropHeight = Math.max(1, bottom - top);
  const outputScale = Math.min(2, 520 / Math.max(cropWidth, cropHeight));

  decodedQrCanvas.width = Math.round(cropWidth * outputScale);
  decodedQrCanvas.height = Math.round(cropHeight * outputScale);
  const context = decodedQrCanvas.getContext('2d');
  context.imageSmoothingEnabled = outputScale < 1;
  context.drawImage(sourceCanvas, left, top, cropWidth, cropHeight, 0, 0, decodedQrCanvas.width, decodedQrCanvas.height);

  hasDecodedQr = true;
  decodedQrCanvas.hidden = false;
  cameraVideo.hidden = true;
  setMessage(decodePreviewCaption, captionKey, captionParams);
  decodePreview.hidden = false;
  decodePreview.classList.remove('is-scanning');
}

// Show the decoded text and load it into the generator (with the original error correction level),
// which re-renders the preview QR code.
function showDecodedText(text, errorCorrectionLevel) {
  decodedContent.textContent = text;
  decodeResult.hidden = false;

  if (errorCorrectionLevel) {
    setErrorCorrectionLevel(errorCorrectionLevel, 'ec.noteMatched');
  } else {
    setMessage(ecLevelNote, 'ec.noteUnknown', {
      level: state.errorCorrectionLevel,
      percent: EC_LEVEL_PERCENT[state.errorCorrectionLevel]
    });
  }

  state.template = 'free';
  state.templateValues.free = { raw: text };
  renderTemplateFields();
  applyTemplateContent();

  previewCard.classList.remove('is-updated');
  void previewCard.offsetWidth; // restart the highlight animation
  previewCard.classList.add('is-updated');

  // On narrow screens the preview is not visible next to the decoder; bring it into view.
  if (compactLayout.matches) {
    previewCard.scrollIntoView({ behavior: reducedMotion.matches ? 'auto' : 'smooth', block: 'center' });
  }
}

function clearDecodedPreview() {
  hasDecodedQr = false;
  decodedQrCanvas.hidden = true;
  decodePreview.hidden = true;
  decodeResult.hidden = true;
}

async function processDecodeImage(file) {
  if (!file) return;

  if (cameraStream) {
    stopCameraScan();
  }

  const name = file.name;
  setMessage(decodeStatus, name ? 'decode.decodingFile' : 'decode.decodingPaste', { name });
  try {
    const { result, sourceCanvas } = await decodeQrImage(file);
    showDecodedQr(sourceCanvas, result.location, name ? 'decode.captionFile' : 'decode.captionPaste', { name });
    showDecodedText(result.data, result.errorCorrectionLevel);
    setMessage(decodeStatus, name ? 'decode.successFile' : 'decode.successPaste', { name });
  } catch (error) {
    clearDecodedPreview();
    setMessage(decodeStatus, error.message?.startsWith('decode.') ? error.message : 'decode.readFailed');
  }
}

function stopCameraScan() {
  if (cameraFrame !== null) {
    cancelAnimationFrame(cameraFrame);
    cameraFrame = null;
  }
  cameraStream?.getTracks().forEach((track) => track.stop());
  cameraStream = null;
  cameraVideo.srcObject = null;
  cameraVideo.hidden = true;
  decodePreview.classList.remove('is-scanning');
  // Fall back to the last decoded QR code, or hide the preview area entirely.
  decodedQrCanvas.hidden = !hasDecodedQr;
  decodePreview.hidden = !hasDecodedQr;
  startCameraButton.disabled = false;
  startCameraButton.hidden = false;
  stopCameraButton.hidden = true;
}

function scanCameraFrame(timestamp) {
  cameraFrame = requestAnimationFrame(scanCameraFrame);

  if (
    !cameraStream ||
    cameraVideo.readyState < HTMLMediaElement.HAVE_CURRENT_DATA ||
    timestamp - lastCameraScanAt < CAMERA_SCAN_INTERVAL_MS
  ) {
    return;
  }
  lastCameraScanAt = timestamp;

  const width = cameraVideo.videoWidth;
  const height = cameraVideo.videoHeight;
  if (!width || !height) return;

  const scale = Math.min(1, 960 / Math.max(width, height));
  cameraScanCanvas ??= document.createElement('canvas');
  cameraScanCanvas.width = Math.max(1, Math.round(width * scale));
  cameraScanCanvas.height = Math.max(1, Math.round(height * scale));
  const context = cameraScanCanvas.getContext('2d', { willReadFrequently: true });
  context.drawImage(cameraVideo, 0, 0, cameraScanCanvas.width, cameraScanCanvas.height);
  const result = scanCanvasForQr(cameraScanCanvas, context);

  if (result) {
    showDecodedQr(cameraScanCanvas, result.location, 'camera.caption');
    showDecodedText(result.data, result.errorCorrectionLevel);
    setMessage(decodeStatus, 'camera.success');
    stopCameraScan();
  }
}

startCameraButton.addEventListener('click', async () => {
  if (!navigator.mediaDevices?.getUserMedia) {
    setMessage(decodeStatus, 'camera.unsupported');
    return;
  }

  startCameraButton.disabled = true;
  setMessage(decodeStatus, 'camera.requesting');
  try {
    try {
      cameraStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' } }, audio: false });
    } catch (error) {
      if (error.name === 'NotAllowedError') throw error;
      cameraStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
    }
    cameraVideo.srcObject = cameraStream;
    decodedQrCanvas.hidden = true;
    cameraVideo.hidden = false;
    setMessage(decodePreviewCaption, 'camera.scanningCaption');
    decodePreview.classList.add('is-scanning');
    decodePreview.hidden = false;
    await cameraVideo.play();
    startCameraButton.hidden = true;
    stopCameraButton.hidden = false;
    setMessage(decodeStatus, 'camera.scanning');
    lastCameraScanAt = 0;
    cameraFrame = requestAnimationFrame(scanCameraFrame);
  } catch (error) {
    stopCameraScan();
    setMessage(decodeStatus, error.name === 'NotAllowedError' ? 'camera.denied' : 'camera.failed');
  }
});

stopCameraButton.addEventListener('click', () => {
  stopCameraScan();
  setMessage(decodeStatus, 'camera.stopped');
});

// Release the camera when the page is hidden or closed.
document.addEventListener('visibilitychange', () => {
  if (document.hidden && cameraStream) {
    stopCameraScan();
    setMessage(decodeStatus, 'camera.background');
  }
});
window.addEventListener('pagehide', () => {
  if (cameraStream) stopCameraScan();
});

decodeImageInput.addEventListener('change', async (event) => {
  await processDecodeImage(event.target.files[0]);
  event.target.value = '';
});

document.addEventListener('paste', async (event) => {
  const imageItem = [...(event.clipboardData?.items ?? [])]
    .find((item) => item.kind === 'file' && item.type.startsWith('image/'));

  if (!imageItem) return;

  const imageFile = imageItem.getAsFile();
  if (imageFile) {
    event.preventDefault();
    await processDecodeImage(imageFile);
  }
});

pasteTarget.addEventListener('dragover', (event) => {
  event.preventDefault();
  pasteTarget.classList.add('is-dragging');
});
pasteTarget.addEventListener('dragleave', () => {
  pasteTarget.classList.remove('is-dragging');
});
pasteTarget.addEventListener('drop', async (event) => {
  event.preventDefault();
  pasteTarget.classList.remove('is-dragging');
  const imageFile = [...(event.dataTransfer?.files ?? [])].find((file) => file.type.startsWith('image/'));
  if (imageFile) {
    await processDecodeImage(imageFile);
  } else {
    setMessage(decodeStatus, 'decode.dropNotImage');
  }
});

pasteButton.hidden = !navigator.clipboard?.read;
// On touch devices without async clipboard access the paste area has nothing to offer.
function updatePasteTarget() {
  pasteTarget.hidden = touchDevice.matches && pasteButton.hidden;
}
touchDevice.addEventListener('change', updatePasteTarget);
updatePasteTarget();

pasteButton.addEventListener('click', async () => {
  try {
    const items = await navigator.clipboard.read();
    for (const item of items) {
      const type = item.types.find((itemType) => itemType.startsWith('image/'));
      if (type) {
        const blob = await item.getType(type);
        await processDecodeImage(new File([blob], '', { type }));
        return;
      }
    }
    setMessage(decodeStatus, 'decode.clipboardEmpty');
  } catch (error) {
    setMessage(decodeStatus, error.name === 'NotAllowedError' ? 'decode.clipboardDenied' : 'decode.clipboardEmpty');
  }
});

// Phones: show the live preview (with its download/share buttons) right below the input,
// instead of after every setting. Desktop keeps the side-by-side layout.
function placePreview() {
  if (compactLayout.matches) {
    mobilePreviewSlot.append(previewCard);
    previewCard.append(actionsBar);
  } else {
    previewPanel.append(previewCard);
    mobilePreviewSlot.parentElement.append(actionsBar);
  }
}
compactLayout.addEventListener('change', placePreview);
placePreview();

copyDecodedButton.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(decodedContent.textContent);
    setMessage(decodeStatus, 'decode.copied');
  } catch {
    setMessage(decodeStatus, 'decode.copyFailed');
  }
});

function updateCapacityMeter(byteLength, version) {
  const maxBytes = MAX_BYTES_BY_LEVEL[state.errorCorrectionLevel];
  const ratio = Math.min(1, byteLength / maxBytes);
  const overflow = version === null && byteLength > 0;

  capacityFill.style.width = `${overflow ? 100 : Math.round(ratio * 100)}%`;
  capacityMeter.classList.toggle('is-warning', !overflow && version !== null && version >= DENSE_VERSION_WARNING);
  capacityMeter.classList.toggle('is-over', overflow);

  let text = t('capacity.text', { bytes: byteLength, max: maxBytes, level: state.errorCorrectionLevel });
  if (version !== null) {
    text += t('capacity.version', { version, modules: 17 + 4 * version });
  }
  capacityText.textContent = text;
}

async function renderQrCode() {
  const token = ++renderToken;
  const trimmedContent = state.content.trim();
  const byteLength = utf8Encoder.encode(trimmedContent).length;

  sizeValue.textContent = `${state.size} px`;
  marginValue.textContent = `${state.margin}`;

  if (!trimmedContent) {
    canvas.width = state.size;
    canvas.height = state.size;
    canvas.getContext('2d').clearRect(0, 0, canvas.width, canvas.height);
    updateCapacityMeter(0, null);
    statusText.textContent = t('status.waiting');
    hintText.textContent = t('hint.waiting');
    downloadButton.disabled = true;
    shareButton.disabled = true;
    downloadButton.textContent = t('actions.download');
    return;
  }

  let qrData;
  try {
    qrData = QRCode.create(trimmedContent, { errorCorrectionLevel: state.errorCorrectionLevel });
  } catch (error) {
    canvas.getContext('2d').clearRect(0, 0, canvas.width, canvas.height);
    updateCapacityMeter(byteLength, null);
    downloadButton.disabled = true;
    shareButton.disabled = true;
    downloadButton.textContent = t('actions.download');
    const tooLong = /too big|cannot contain/i.test(error.message);
    statusText.textContent = t(tooLong ? 'status.tooBig' : 'status.failed');
    if (tooLong) {
      const level = state.errorCorrectionLevel;
      hintText.textContent = t(level === 'L' ? 'hint.tooBig' : 'hint.tooBigLower', {
        bytes: byteLength,
        level,
        max: MAX_BYTES_BY_LEVEL[level],
        maxL: MAX_BYTES_BY_LEVEL.L
      });
    } else {
      hintText.textContent = t('hint.failed');
      console.error(error);
    }
    return;
  }

  // Draw every module as a whole number of pixels so dense codes stay scannable.
  const totalModules = qrData.modules.size + state.margin * 2;
  const scale = Math.max(MIN_PIXELS_PER_MODULE, Math.ceil(state.size / totalModules));
  const exportSize = totalModules * scale;

  try {
    const offscreen = document.createElement('canvas');
    await QRCode.toCanvas(offscreen, trimmedContent, {
      scale,
      margin: state.margin,
      errorCorrectionLevel: state.errorCorrectionLevel,
      color: {
        dark: state.darkColor,
        light: state.lightColor
      }
    });
    if (token !== renderToken) return; // a newer render has started

    canvas.width = offscreen.width;
    canvas.height = offscreen.height;
    canvas.getContext('2d').drawImage(offscreen, 0, 0);
    await drawLogoOverlay();

    updateCapacityMeter(byteLength, qrData.version);
    statusText.textContent = t('status.generated');
    hintText.textContent = qrData.version >= DENSE_VERSION_WARNING
      ? t('hint.dense', { version: qrData.version })
      : t('hint.ready');
    downloadButton.disabled = false;
    shareButton.disabled = false;
    downloadButton.textContent = t('actions.downloadSized', { size: exportSize });
  } catch (error) {
    statusText.textContent = t('status.failed');
    hintText.textContent = t('hint.failed');
    downloadButton.disabled = true;
    shareButton.disabled = true;
    downloadButton.textContent = t('actions.download');
    console.error(error);
  }
}

contentInput.addEventListener('input', (event) => {
  state.content = event.target.value;
  getTemplateValues('free').raw = event.target.value;

  renderQrCode();
});

sizeInput.addEventListener('input', (event) => {
  state.size = Number(event.target.value);
  renderQrCode();
});

marginInput.addEventListener('input', (event) => {
  state.margin = Number(event.target.value);
  renderQrCode();
});

darkColorInput.addEventListener('input', (event) => {
  state.darkColor = event.target.value;
  renderQrCode();
});

lightColorInput.addEventListener('input', (event) => {
  state.lightColor = event.target.value;
  renderQrCode();
});

ecLevelInput.addEventListener('change', (event) => {
  setErrorCorrectionLevel(event.target.value, 'ec.noteManual');
  renderQrCode();
});

logoInput.addEventListener('change', async (event) => {
  const [file] = event.target.files;

  if (!file) {
    return;
  }

  try {
    state.logoImage = await readLogoFile(file);
    state.logoName = file.name;
    setMessage(logoName, 'logo.current', { name: file.name });
    renderQrCode();
  } catch (error) {
    state.logoImage = null;
    state.logoName = '';
    setMessage(logoName, 'logo.failed');
    console.error(error);
  }
});

removeLogoButton.addEventListener('click', () => {
  state.logoImage = null;
  state.logoName = '';
  logoInput.value = '';
  setMessage(logoName, 'logo.none');
  renderQrCode();
});

templateTabs.addEventListener('click', (event) => {
  const button = event.target.closest('[data-template]');

  if (!button) {
    return;
  }

  state.template = button.dataset.template;
  renderTemplateFields();
  applyTemplateContent();
});

templateFields.addEventListener('input', syncTemplateField);
templateFields.addEventListener('change', syncTemplateField);

downloadButton.addEventListener('click', () => {
  const link = document.createElement('a');
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');

  link.download = `qrcode-${timestamp}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
});

// Built synchronously so navigator.share() still runs inside the tap's user activation (Safari).
function canvasToPngFile() {
  const bytes = atob(canvas.toDataURL('image/png').split(',')[1]);
  const buffer = new Uint8Array(bytes.length);
  for (let index = 0; index < bytes.length; index += 1) {
    buffer[index] = bytes.charCodeAt(index);
  }
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  return new File([buffer], `qrcode-${timestamp}.png`, { type: 'image/png' });
}

// Web Share with files lets phones save the image to Photos or send it to a chat app.
try {
  shareButton.hidden = !navigator.canShare?.({
    files: [new File([new Uint8Array(1)], 'qrcode.png', { type: 'image/png' })]
  });
} catch {
  shareButton.hidden = true;
}

shareButton.addEventListener('click', async () => {
  try {
    const file = canvasToPngFile();
    await navigator.share({ files: [file] });
  } catch (error) {
    if (error.name !== 'AbortError') {
      downloadButton.click();
    }
  }
});

clearButton.addEventListener('click', () => {
  contentInput.value = '';
  state.content = '';
  state.templateValues.free = { raw: '' };

  if (state.template !== 'free') {
    state.templateValues[state.template] = {};
    renderTemplateFields();
  }

  renderQrCode();
  contentInput.focus();
});

setMessage(decodeStatus, 'decode.initial');
setMessage(ecLevelNote, 'ec.noteDefault');
setMessage(logoName, 'logo.none');
applyLanguage();
