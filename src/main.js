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
            <div class="decode-actions">
              <button id="copy-decoded-button" type="button" class="ghost subtle">复制识别内容</button>
              <button id="use-decoded-button" type="button" class="ghost subtle">填入生成器</button>
            </div>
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
        </label>

        <div class="controls">
          <label class="field" for="size-input">
            <span>尺寸</span>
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
const useDecodedButton = document.querySelector('#use-decoded-button');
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
  const logoSize = Math.round(state.size * 0.22);
  const padding = Math.max(10, Math.round(logoSize * 0.18));
  const frameSize = logoSize + padding * 2;
  const x = Math.round((state.size - frameSize) / 2);
  const y = Math.round((state.size - frameSize) / 2);
  const radius = Math.max(16, Math.round(frameSize * 0.22));

  context.save();
  context.fillStyle = state.lightColor;
  drawRoundedRect(context, x, y, frameSize, frameSize, radius);
  context.fill();
  context.shadowColor = 'rgba(16, 42, 67, 0.18)';
  context.shadowBlur = 18;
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
  return jsQR(pixels.data, scanCanvas.width, scanCanvas.height, { inversionAttempts: 'attemptBoth' });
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

function showDecodedText(text) {
  decodedContent.textContent = text;
  decodeResult.hidden = false;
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
    showDecodedText(result.data);
    decodeStatus.textContent = `识别成功${file.name ? `：${file.name}` : '，来自粘贴的图片'}`;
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
    showDecodedText(result.data);
    decodeStatus.textContent = '摄像头识别成功。';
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

useDecodedButton.addEventListener('click', () => {
  state.template = 'free';
  state.templateValues.free = { raw: decodedContent.textContent };
  renderTemplateFields();
  applyTemplateContent();
  decodeStatus.textContent = '已填入生成器，可继续编辑或下载二维码。';
  contentInput.focus();
});

copyDecodedButton.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(decodedContent.textContent);
    decodeStatus.textContent = '已复制识别内容。';
  } catch {
    decodeStatus.textContent = '复制失败，请手动选择并复制识别内容。';
  }
});

async function renderQrCode() {
  const trimmedContent = state.content.trim();

  sizeValue.textContent = `${state.size} px`;
  marginValue.textContent = `${state.margin}`;
  canvas.width = state.size;
  canvas.height = state.size;

  if (!trimmedContent) {
    const context = canvas.getContext('2d');
    context.clearRect(0, 0, canvas.width, canvas.height);
    statusText.textContent = '等待输入';
    hintText.textContent = '先输入内容，再生成二维码。';
    downloadButton.disabled = true;
    return;
  }

  try {
    await QRCode.toCanvas(canvas, trimmedContent, {
      width: state.size,
      margin: state.margin,
      color: {
        dark: state.darkColor,
        light: state.lightColor
      }
    });
    await drawLogoOverlay();
    statusText.textContent = '已生成';
    hintText.textContent = '二维码已同步到预览区，可直接下载 PNG。';
    downloadButton.disabled = false;
  } catch (error) {
    statusText.textContent = '生成失败';
    hintText.textContent = '当前输入无法转换为二维码，请调整后重试。';
    downloadButton.disabled = true;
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
