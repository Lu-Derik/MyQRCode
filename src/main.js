import QRCode from 'qrcode';
import jsQR from 'jsqr';
import './style.css';

const app = document.querySelector('#app');

const templateDefinitions = {
  free: {
    label: '自由输入',
    hint: '输入任意文本、链接或备注。',
    buildContent: (fields) => fields.raw ?? ''
  },
  wifi: {
    label: 'Wi-Fi',
    hint: '生成可供手机直接识别的 Wi-Fi 配置。',
    fields: [
      { key: 'ssid', label: '网络名称', placeholder: 'MyWiFi' },
      { key: 'password', label: '密码', placeholder: '12345678' },
      {
        key: 'encryption',
        label: '加密方式',
        type: 'select',
        options: [
          { value: 'WPA', label: 'WPA/WPA2' },
          { value: 'WEP', label: 'WEP' },
          { value: 'nopass', label: '无密码' }
        ]
      },
      { key: 'hidden', label: '隐藏网络', type: 'checkbox' }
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
    label: '名片',
    hint: '输出 vCard 文本，方便手机扫码保存联系人。',
    fields: [
      { key: 'name', label: '姓名', placeholder: '张三' },
      { key: 'org', label: '公司', placeholder: 'Acme Studio' },
      { key: 'title', label: '职位', placeholder: 'Product Designer' },
      { key: 'phone', label: '电话', placeholder: '+86 13800000000' },
      { key: 'email', label: '邮箱', placeholder: 'name@example.com' },
      { key: 'website', label: '网站', placeholder: 'https://example.com' },
      { key: 'address', label: '地址', placeholder: '上海市静安区 XX 路 100 号' }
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
    label: '短信',
    hint: '扫码后可直接打开短信编辑页。',
    fields: [
      { key: 'phone', label: '收件号码', placeholder: '+86 13800000000' },
      { key: 'message', label: '短信内容', placeholder: '你好，稍后联系。' }
    ],
    buildContent: (fields) => {
      if (!fields.phone) {
        return '';
      }

      return `SMSTO:${fields.phone}:${fields.message ?? ''}`;
    }
  },
  email: {
    label: '邮箱',
    hint: '扫码后可直接打开邮件客户端。',
    fields: [
      { key: 'to', label: '收件邮箱', placeholder: 'hello@example.com' },
      { key: 'subject', label: '主题', placeholder: '合作咨询' },
      { key: 'body', label: '正文', placeholder: '你好，我想进一步了解。' }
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
      <p class="eyebrow">Pure Frontend QR Studio</p>
      <h1>把任何输入，立即变成二维码。</h1>
      <p class="hero-copy">
        支持文本、链接、联系方式、命令片段，全部在浏览器本地生成，不经过服务器。
      </p>

      <div class="composer">
        <section class="decode-panel">
          <div class="section-head">
            <span>解析二维码图片</span>
            <p>文件选择或粘贴图片，均在浏览器本地处理</p>
          </div>
          <label class="field" for="decode-image-input">
            <span>选择包含 QR Code 的图片</span>
            <input id="decode-image-input" type="file" accept="image/*" />
          </label>
          <div id="paste-target" class="paste-target" tabindex="0" aria-label="二维码图片粘贴或拖放区域">
            <strong>也可以粘贴或拖放图片</strong>
            <span>点击这里后按 Ctrl/⌘+V，或把图片拖到这里</span>
          </div>
          <div class="camera-controls">
            <button id="start-camera-button" type="button">开启摄像头扫描</button>
            <button id="stop-camera-button" type="button" class="ghost" disabled>停止扫描</button>
          </div>
          <figure id="decode-preview" class="decode-preview" hidden>
            <video id="camera-video" class="camera-video" playsinline muted hidden></video>
            <canvas id="decoded-qr-canvas" class="decoded-qr-canvas" aria-label="识别到的二维码" hidden></canvas>
            <figcaption id="decode-preview-caption" class="microcopy"></figcaption>
          </figure>
          <p id="decode-status" class="microcopy" aria-live="polite">支持 PNG、JPG、WebP 等常见图片格式。</p>
          <div id="decode-result" class="decode-result" hidden>
            <pre id="decoded-content"></pre>
            <button id="copy-decoded-button" type="button" class="ghost subtle">复制识别内容</button>
          </div>
        </section>

        <section class="template-panel">
          <div class="section-head">
            <span>常用模板</span>
            <p id="template-hint">输入任意文本、链接或备注。</p>
          </div>
          <div id="template-tabs" class="template-tabs"></div>
          <div id="template-fields" class="template-fields"></div>
        </section>

        <label class="field field-large" for="content-input">
          <span>输入内容</span>
          <textarea id="content-input" placeholder="输入任意内容，例如 https://example.com、Wi-Fi 信息、备注文本...">https://example.com</textarea>
          <div class="capacity-meter" aria-live="polite">
            <div class="capacity-bar"><span id="capacity-fill"></span></div>
            <p id="capacity-text" class="microcopy"></p>
          </div>
        </label>

        <div class="controls">
          <label class="field" for="size-input">
            <span>最小导出尺寸</span>
            <input id="size-input" type="range" min="160" max="420" step="20" value="260" />
            <strong id="size-value">260 px</strong>
          </label>

          <label class="field" for="margin-input">
            <span>留白</span>
            <input id="margin-input" type="range" min="0" max="8" step="1" value="2" />
            <strong id="margin-value">2</strong>
          </label>
        </div>

        <div class="controls controls-double">
          <label class="field" for="dark-color-input">
            <span>前景色</span>
            <input id="dark-color-input" type="color" value="#102a43" />
          </label>

          <label class="field" for="light-color-input">
            <span>背景色</span>
            <input id="light-color-input" type="color" value="#fefbf4" />
          </label>
        </div>

        <div class="controls controls-double">
          <label class="field" for="ec-level-input">
            <span>容错等级</span>
            <select id="ec-level-input">
              <option value="L">L · 约 7%</option>
              <option value="M" selected>M · 约 15%</option>
              <option value="Q">Q · 约 25%</option>
              <option value="H">H · 约 30%</option>
            </select>
          </label>

          <div class="field">
            <span>说明</span>
            <p id="ec-level-note" class="microcopy">等级越高越耐污损、越适合加 Logo，但图案更密。识别二维码时会自动沿用原码的等级。</p>
          </div>
        </div>

        <div class="controls controls-double logo-row">
          <label class="field" for="logo-input">
            <span>中心 Logo</span>
            <input id="logo-input" type="file" accept="image/*" />
          </label>

          <div class="field logo-actions">
            <span>Logo 操作</span>
            <button id="remove-logo-button" type="button" class="ghost subtle">移除 Logo</button>
            <p id="logo-name" class="microcopy">未上传 Logo</p>
          </div>
        </div>

        <div class="actions">
          <button id="download-button" type="button">下载 PNG</button>
          <button id="clear-button" type="button" class="ghost">清空</button>
        </div>
      </div>
    </section>

    <aside class="preview-panel">
      <div class="preview-card">
        <div class="preview-head">
          <p>实时预览</p>
          <span id="status-text">已生成</span>
        </div>
        <canvas id="qr-canvas" width="260" height="260" aria-label="二维码预览"></canvas>
        <p id="hint-text" class="hint-text">二维码会随着输入自动更新。</p>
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

  templateHint.textContent = definition.hint;

  templateTabs.innerHTML = Object.entries(templateDefinitions)
    .map(
      ([key, item]) => `
        <button
          type="button"
          class="template-tab ${key === state.template ? 'is-active' : ''}"
          data-template="${key}"
        >
          ${item.label}
        </button>
      `
    )
    .join('');

  if (!definition.fields) {
    templateFields.innerHTML = '<p class="microcopy">自由输入模式下，可直接编辑下方内容。</p>';
    return;
  }

  templateFields.innerHTML = definition.fields
    .map((field) => {
      if (field.type === 'checkbox') {
        return `
          <label class="field field-inline" for="field-${field.key}">
            <span>${field.label}</span>
            <input id="field-${field.key}" data-field-key="${field.key}" type="checkbox" ${values[field.key] ? 'checked' : ''} />
          </label>
        `;
      }

      if (field.type === 'select') {
        return `
          <label class="field" for="field-${field.key}">
            <span>${field.label}</span>
            <select id="field-${field.key}" data-field-key="${field.key}">
              ${field.options
                .map(
                  (option) => `
                    <option value="${option.value}" ${String(values[field.key] ?? field.options[0].value) === option.value ? 'selected' : ''}>
                      ${option.label}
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
          <span>${field.label}</span>
          ${
            isLongField
              ? `<textarea id="field-${field.key}" data-field-key="${field.key}" placeholder="${field.placeholder ?? ''}">${escapeHtml(values[field.key] ?? '')}</textarea>`
              : `<input id="field-${field.key}" data-field-key="${field.key}" type="text" value="${escapeHtml(values[field.key] ?? '')}" placeholder="${field.placeholder ?? ''}" />`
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

const EC_LEVEL_LABELS = { L: 'L（约 7%）', M: 'M（约 15%）', Q: 'Q（约 25%）', H: 'H（约 30%）' };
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

function setErrorCorrectionLevel(level, note) {
  state.errorCorrectionLevel = level;
  ecLevelInput.value = level;
  ecLevelNote.textContent = note;
}

async function decodeQrImage(file) {
  if (!file.type.startsWith('image/')) {
    throw new Error('请选择有效的图片文件。');
  }

  let image;
  try {
    image = await createImageBitmap(file);
  } catch {
    throw new Error('图片读取失败，请换一张图片重试。');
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
    throw new Error('没有在这张图片中找到可识别的二维码。');
  }

  return { result, sourceCanvas: scanCanvas };
}

// Crop the detected QR code (plus a quiet-zone margin) out of the source image and show it.
function showDecodedQr(sourceCanvas, location, caption) {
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
  decodePreviewCaption.textContent = caption;
  decodePreview.hidden = false;
  decodePreview.classList.remove('is-scanning');
}

// Show the decoded text and load it into the generator (with the original error correction level),
// which re-renders the preview QR code.
function showDecodedText(text, errorCorrectionLevel) {
  decodedContent.textContent = text;
  decodeResult.hidden = false;

  if (errorCorrectionLevel) {
    setErrorCorrectionLevel(errorCorrectionLevel, `已沿用原二维码的容错等级 ${EC_LEVEL_LABELS[errorCorrectionLevel]}。`);
  } else {
    ecLevelNote.textContent = `未能读取原二维码的容错等级，保持当前设置 ${EC_LEVEL_LABELS[state.errorCorrectionLevel]}。`;
  }

  state.template = 'free';
  state.templateValues.free = { raw: text };
  renderTemplateFields();
  applyTemplateContent();

  previewCard.classList.remove('is-updated');
  void previewCard.offsetWidth; // restart the highlight animation
  previewCard.classList.add('is-updated');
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

  const sourceName = file.name ? `「${file.name}」` : '粘贴的图片';
  decodeStatus.textContent = `正在识别${sourceName}中的二维码…`;
  try {
    const { result, sourceCanvas } = await decodeQrImage(file);
    showDecodedQr(sourceCanvas, result.location, `来自${sourceName}`);
    showDecodedText(result.data, result.errorCorrectionLevel);
    decodeStatus.textContent = `识别成功${file.name ? `：${file.name}` : '，来自粘贴的图片'}，已填入输入内容并重新生成二维码。`;
  } catch (error) {
    clearDecodedPreview();
    decodeStatus.textContent = error.message || '图片读取失败，请换一张图片重试。';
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
  stopCameraButton.disabled = true;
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
    showDecodedQr(cameraScanCanvas, result.location, '来自摄像头');
    showDecodedText(result.data, result.errorCorrectionLevel);
    decodeStatus.textContent = '摄像头识别成功，已填入输入内容并重新生成二维码。';
    stopCameraScan();
  }
}

startCameraButton.addEventListener('click', async () => {
  if (!navigator.mediaDevices?.getUserMedia) {
    decodeStatus.textContent = '当前浏览器不支持摄像头访问，请使用现代浏览器并通过 HTTPS 或 localhost 打开页面。';
    return;
  }

  startCameraButton.disabled = true;
  decodeStatus.textContent = '正在请求摄像头权限…';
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
    decodePreviewCaption.textContent = '将二维码置于画面中央';
    decodePreview.classList.add('is-scanning');
    decodePreview.hidden = false;
    await cameraVideo.play();
    stopCameraButton.disabled = false;
    decodeStatus.textContent = '正在扫描，请将二维码对准摄像头。';
    lastCameraScanAt = 0;
    cameraFrame = requestAnimationFrame(scanCameraFrame);
  } catch (error) {
    stopCameraScan();
    decodeStatus.textContent = error.name === 'NotAllowedError'
      ? '摄像头权限被拒绝，请在浏览器设置中允许访问后重试。'
      : '无法开启摄像头，请检查设备连接与浏览器权限。';
  }
});

stopCameraButton.addEventListener('click', () => {
  stopCameraScan();
  decodeStatus.textContent = '已停止摄像头扫描。';
});

// Release the camera when the page is hidden or closed.
document.addEventListener('visibilitychange', () => {
  if (document.hidden && cameraStream) {
    stopCameraScan();
    decodeStatus.textContent = '页面切到后台，已自动停止摄像头扫描。';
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
    decodeStatus.textContent = '请拖入图片文件。';
  }
});

copyDecodedButton.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(decodedContent.textContent);
    decodeStatus.textContent = '已复制识别内容。';
  } catch {
    decodeStatus.textContent = '复制失败，请手动选择并复制识别内容。';
  }
});

function updateCapacityMeter(byteLength, version) {
  const maxBytes = MAX_BYTES_BY_LEVEL[state.errorCorrectionLevel];
  const ratio = Math.min(1, byteLength / maxBytes);
  const overflow = version === null && byteLength > 0;

  capacityFill.style.width = `${overflow ? 100 : Math.round(ratio * 100)}%`;
  capacityMeter.classList.toggle('is-warning', !overflow && version !== null && version >= DENSE_VERSION_WARNING);
  capacityMeter.classList.toggle('is-over', overflow);

  let text = `${byteLength} / ${maxBytes} 字节（容错等级 ${state.errorCorrectionLevel}）`;
  if (version !== null) {
    const modules = 17 + 4 * version;
    text += ` · 版本 ${version}，${modules}×${modules} 模块`;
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
    statusText.textContent = '等待输入';
    hintText.textContent = '先输入内容，再生成二维码。';
    downloadButton.disabled = true;
    downloadButton.textContent = '下载 PNG';
    return;
  }

  let qrData;
  try {
    qrData = QRCode.create(trimmedContent, { errorCorrectionLevel: state.errorCorrectionLevel });
  } catch (error) {
    canvas.getContext('2d').clearRect(0, 0, canvas.width, canvas.height);
    updateCapacityMeter(byteLength, null);
    downloadButton.disabled = true;
    downloadButton.textContent = '下载 PNG';
    const tooLong = /too big|cannot contain/i.test(error.message);
    statusText.textContent = tooLong ? '超出容量' : '生成失败';
    if (tooLong) {
      const maxBytes = MAX_BYTES_BY_LEVEL[state.errorCorrectionLevel];
      const lowerLevel = state.errorCorrectionLevel !== 'L'
        ? `，或把容错等级降到 L（最多约 ${MAX_BYTES_BY_LEVEL.L} 字节）`
        : '';
      hintText.textContent = `内容约 ${byteLength} 字节，超出容错等级 ${state.errorCorrectionLevel} 的上限（约 ${maxBytes} 字节）。请缩短内容${lowerLevel}。`;
    } else {
      hintText.textContent = '当前输入无法转换为二维码，请调整后重试。';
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
    statusText.textContent = '已生成';
    hintText.textContent = qrData.version >= DENSE_VERSION_WARNING
      ? `内容较多，二维码很密（版本 ${qrData.version}）。打印或展示时请尽量放大，摄像头可能难以识别。`
      : '二维码已同步到预览区，可直接下载 PNG。';
    downloadButton.disabled = false;
    downloadButton.textContent = `下载 PNG（${exportSize}×${exportSize} px）`;
  } catch (error) {
    statusText.textContent = '生成失败';
    hintText.textContent = '当前输入无法转换为二维码，请调整后重试。';
    downloadButton.disabled = true;
    downloadButton.textContent = '下载 PNG';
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
  setErrorCorrectionLevel(event.target.value, `已手动设置容错等级 ${EC_LEVEL_LABELS[event.target.value]}。`);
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
    logoName.textContent = `当前 Logo：${file.name}`;
    renderQrCode();
  } catch (error) {
    state.logoImage = null;
    state.logoName = '';
    logoName.textContent = 'Logo 读取失败，请换一张图片。';
    console.error(error);
  }
});

removeLogoButton.addEventListener('click', () => {
  state.logoImage = null;
  state.logoName = '';
  logoInput.value = '';
  logoName.textContent = '未上传 Logo';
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

renderTemplateFields();
renderQrCode();
