// UI strings for every supported language. Use {name} placeholders for interpolation.
const messages = {
  zh: {
    'meta.description': '将任意文本、链接或自由输入即时转换成二维码。',
    'lang.label': '语言',

    'hero.title': '把任何输入，立即变成二维码。',
    'hero.copy': '支持文本、链接、联系方式、命令片段，全部在浏览器本地生成，不经过服务器。',

    'decode.title': '解析二维码图片',
    'decode.subtitle': '文件选择或粘贴图片，均在浏览器本地处理',
    'decode.fileLabel': '选择包含 QR Code 的图片',
    'decode.pasteAria': '二维码图片粘贴或拖放区域',
    'decode.pasteTitle': '也可以粘贴或拖放图片',
    'decode.pasteHint': '点击这里后按 Ctrl/⌘+V，或把图片拖到这里',
    'decode.previewAria': '识别到的二维码',
    'decode.initial': '支持 PNG、JPG、WebP 等常见图片格式。',
    'decode.copy': '复制识别内容',
    'decode.copied': '已复制识别内容。',
    'decode.copyFailed': '复制失败，请手动选择并复制识别内容。',
    'decode.decodingFile': '正在识别「{name}」中的二维码…',
    'decode.decodingPaste': '正在识别粘贴的图片中的二维码…',
    'decode.successFile': '识别成功：{name}，已填入输入内容并重新生成二维码。',
    'decode.successPaste': '识别成功，来自粘贴的图片，已填入输入内容并重新生成二维码。',
    'decode.captionFile': '来自「{name}」',
    'decode.captionPaste': '来自粘贴的图片',
    'decode.invalidFile': '请选择有效的图片文件。',
    'decode.readFailed': '图片读取失败，请换一张图片重试。',
    'decode.notFound': '没有在这张图片中找到可识别的二维码。',
    'decode.dropNotImage': '请拖入图片文件。',

    'camera.start': '开启摄像头扫描',
    'camera.stop': '停止扫描',
    'camera.unsupported': '当前浏览器不支持摄像头访问，请使用现代浏览器并通过 HTTPS 或 localhost 打开页面。',
    'camera.requesting': '正在请求摄像头权限…',
    'camera.scanning': '正在扫描，请将二维码对准摄像头。',
    'camera.scanningCaption': '将二维码置于画面中央',
    'camera.success': '摄像头识别成功，已填入输入内容并重新生成二维码。',
    'camera.caption': '来自摄像头',
    'camera.denied': '摄像头权限被拒绝，请在浏览器设置中允许访问后重试。',
    'camera.failed': '无法开启摄像头，请检查设备连接与浏览器权限。',
    'camera.stopped': '已停止摄像头扫描。',
    'camera.background': '页面切到后台，已自动停止摄像头扫描。',

    'templates.title': '常用模板',
    'templates.freeNote': '自由输入模式下，可直接编辑下方内容。',
    'templates.free.label': '自由输入',
    'templates.free.hint': '输入任意文本、链接或备注。',
    'templates.wifi.label': 'Wi-Fi',
    'templates.wifi.hint': '生成可供手机直接识别的 Wi-Fi 配置。',
    'templates.wifi.ssid': '网络名称',
    'templates.wifi.password': '密码',
    'templates.wifi.encryption': '加密方式',
    'templates.wifi.nopass': '无密码',
    'templates.wifi.hidden': '隐藏网络',
    'templates.contact.label': '名片',
    'templates.contact.hint': '输出 vCard 文本，方便手机扫码保存联系人。',
    'templates.contact.name': '姓名',
    'templates.contact.name.placeholder': '张三',
    'templates.contact.org': '公司',
    'templates.contact.title': '职位',
    'templates.contact.phone': '电话',
    'templates.contact.email': '邮箱',
    'templates.contact.website': '网站',
    'templates.contact.address': '地址',
    'templates.contact.address.placeholder': '上海市静安区 XX 路 100 号',
    'templates.sms.label': '短信',
    'templates.sms.hint': '扫码后可直接打开短信编辑页。',
    'templates.sms.phone': '收件号码',
    'templates.sms.message': '短信内容',
    'templates.sms.message.placeholder': '你好，稍后联系。',
    'templates.email.label': '邮箱',
    'templates.email.hint': '扫码后可直接打开邮件客户端。',
    'templates.email.to': '收件邮箱',
    'templates.email.subject': '主题',
    'templates.email.subject.placeholder': '合作咨询',
    'templates.email.body': '正文',
    'templates.email.body.placeholder': '你好，我想进一步了解。',

    'content.label': '输入内容',
    'content.placeholder': '输入任意内容，例如 https://example.com、Wi-Fi 信息、备注文本...',
    'capacity.text': '{bytes} / {max} 字节（容错等级 {level}）',
    'capacity.version': ' · 版本 {version}，{modules}×{modules} 模块',

    'size.label': '最小导出尺寸',
    'margin.label': '留白',
    'color.dark': '前景色',
    'color.light': '背景色',

    'ec.label': '容错等级',
    'ec.option': '{level} · 约 {percent}%',
    'ec.noteLabel': '说明',
    'ec.noteDefault': '等级越高越耐污损、越适合加 Logo，但图案更密。识别二维码时会自动沿用原码的等级。',
    'ec.noteMatched': '已沿用原二维码的容错等级 {level}（约 {percent}%）。',
    'ec.noteUnknown': '未能读取原二维码的容错等级，保持当前设置 {level}（约 {percent}%）。',
    'ec.noteManual': '已手动设置容错等级 {level}（约 {percent}%）。',

    'logo.label': '中心 Logo',
    'logo.actions': 'Logo 操作',
    'logo.remove': '移除 Logo',
    'logo.none': '未上传 Logo',
    'logo.current': '当前 Logo：{name}',
    'logo.failed': 'Logo 读取失败，请换一张图片。',

    'actions.download': '下载 PNG',
    'actions.downloadSized': '下载 PNG（{size}×{size} px）',
    'actions.clear': '清空',

    'preview.title': '实时预览',
    'preview.aria': '二维码预览',
    'status.generated': '已生成',
    'status.waiting': '等待输入',
    'status.tooBig': '超出容量',
    'status.failed': '生成失败',
    'hint.initial': '二维码会随着输入自动更新。',
    'hint.waiting': '先输入内容，再生成二维码。',
    'hint.ready': '二维码已同步到预览区，可直接下载 PNG。',
    'hint.dense': '内容较多，二维码很密（版本 {version}）。打印或展示时请尽量放大，摄像头可能难以识别。',
    'hint.failed': '当前输入无法转换为二维码，请调整后重试。',
    'hint.tooBig': '内容约 {bytes} 字节，超出容错等级 {level} 的上限（约 {max} 字节）。请缩短内容。',
    'hint.tooBigLower': '内容约 {bytes} 字节，超出容错等级 {level} 的上限（约 {max} 字节）。请缩短内容，或把容错等级降到 L（最多约 {maxL} 字节）。'
  },
  en: {
    'meta.description': 'Turn any text, link or free-form input into a QR code instantly.',
    'lang.label': 'Language',

    'hero.title': 'Turn any input into a QR code, instantly.',
    'hero.copy': 'Text, links, contacts and command snippets are all generated locally in your browser and never sent to a server.',

    'decode.title': 'Decode a QR image',
    'decode.subtitle': 'Files and pasted images are processed locally in your browser',
    'decode.fileLabel': 'Choose an image that contains a QR code',
    'decode.pasteAria': 'Area to paste or drop a QR code image',
    'decode.pasteTitle': 'Or paste / drop an image',
    'decode.pasteHint': 'Click here and press Ctrl/⌘+V, or drag an image here',
    'decode.previewAria': 'Detected QR code',
    'decode.initial': 'Supports common image formats such as PNG, JPG and WebP.',
    'decode.copy': 'Copy decoded text',
    'decode.copied': 'Decoded text copied.',
    'decode.copyFailed': 'Copy failed. Please select and copy the text manually.',
    'decode.decodingFile': 'Decoding the QR code in "{name}"…',
    'decode.decodingPaste': 'Decoding the QR code in the pasted image…',
    'decode.successFile': 'Decoded {name}. The content was filled in and the QR code regenerated.',
    'decode.successPaste': 'Decoded the pasted image. The content was filled in and the QR code regenerated.',
    'decode.captionFile': 'From "{name}"',
    'decode.captionPaste': 'From the pasted image',
    'decode.invalidFile': 'Please choose a valid image file.',
    'decode.readFailed': 'Could not read the image. Please try another one.',
    'decode.notFound': 'No readable QR code was found in this image.',
    'decode.dropNotImage': 'Please drop an image file.',

    'camera.start': 'Scan with camera',
    'camera.stop': 'Stop scanning',
    'camera.unsupported': 'This browser cannot access the camera. Use a modern browser and open the page over HTTPS or localhost.',
    'camera.requesting': 'Requesting camera permission…',
    'camera.scanning': 'Scanning. Point the camera at a QR code.',
    'camera.scanningCaption': 'Center the QR code in the frame',
    'camera.success': 'Decoded from the camera. The content was filled in and the QR code regenerated.',
    'camera.caption': 'From the camera',
    'camera.denied': 'Camera permission was denied. Allow access in your browser settings and try again.',
    'camera.failed': 'Could not start the camera. Check the device and browser permissions.',
    'camera.stopped': 'Camera scanning stopped.',
    'camera.background': 'The page went to the background, so camera scanning was stopped.',

    'templates.title': 'Templates',
    'templates.freeNote': 'In free-input mode, edit the content below directly.',
    'templates.free.label': 'Free input',
    'templates.free.hint': 'Enter any text, link or note.',
    'templates.wifi.label': 'Wi-Fi',
    'templates.wifi.hint': 'Create a Wi-Fi configuration that phones can join directly.',
    'templates.wifi.ssid': 'Network name',
    'templates.wifi.password': 'Password',
    'templates.wifi.encryption': 'Encryption',
    'templates.wifi.nopass': 'No password',
    'templates.wifi.hidden': 'Hidden network',
    'templates.contact.label': 'Contact',
    'templates.contact.hint': 'Outputs a vCard so phones can save the contact after scanning.',
    'templates.contact.name': 'Name',
    'templates.contact.name.placeholder': 'Jane Doe',
    'templates.contact.org': 'Company',
    'templates.contact.title': 'Job title',
    'templates.contact.phone': 'Phone',
    'templates.contact.email': 'Email',
    'templates.contact.website': 'Website',
    'templates.contact.address': 'Address',
    'templates.contact.address.placeholder': '100 Main St, Springfield',
    'templates.sms.label': 'SMS',
    'templates.sms.hint': 'Scanning opens a pre-filled text message.',
    'templates.sms.phone': 'Recipient number',
    'templates.sms.message': 'Message',
    'templates.sms.message.placeholder': "Hi, I'll call you later.",
    'templates.email.label': 'Email',
    'templates.email.hint': 'Scanning opens the mail app with a draft.',
    'templates.email.to': 'Recipient email',
    'templates.email.subject': 'Subject',
    'templates.email.subject.placeholder': 'Partnership inquiry',
    'templates.email.body': 'Body',
    'templates.email.body.placeholder': "Hi, I'd like to learn more.",

    'content.label': 'Content',
    'content.placeholder': 'Enter anything, e.g. https://example.com, Wi-Fi details or a note...',
    'capacity.text': '{bytes} / {max} bytes (error correction {level})',
    'capacity.version': ' · version {version}, {modules}×{modules} modules',

    'size.label': 'Minimum export size',
    'margin.label': 'Margin',
    'color.dark': 'Foreground',
    'color.light': 'Background',

    'ec.label': 'Error correction',
    'ec.option': '{level} · ~{percent}%',
    'ec.noteLabel': 'Note',
    'ec.noteDefault': 'Higher levels survive more damage and suit center logos, but make the pattern denser. Decoding a QR code reuses its original level automatically.',
    'ec.noteMatched': "Matched the original QR code's error correction level: {level} (~{percent}%).",
    'ec.noteUnknown': "Couldn't read the original QR code's error correction level; keeping {level} (~{percent}%).",
    'ec.noteManual': 'Error correction level set to {level} (~{percent}%).',

    'logo.label': 'Center logo',
    'logo.actions': 'Logo',
    'logo.remove': 'Remove logo',
    'logo.none': 'No logo uploaded',
    'logo.current': 'Current logo: {name}',
    'logo.failed': 'Could not read the logo. Please try another image.',

    'actions.download': 'Download PNG',
    'actions.downloadSized': 'Download PNG ({size}×{size} px)',
    'actions.clear': 'Clear',

    'preview.title': 'Live preview',
    'preview.aria': 'QR code preview',
    'status.generated': 'Ready',
    'status.waiting': 'Waiting',
    'status.tooBig': 'Too long',
    'status.failed': 'Failed',
    'hint.initial': 'The QR code updates as you type.',
    'hint.waiting': 'Enter some content to generate a QR code.',
    'hint.ready': 'The preview is up to date and ready to download as PNG.',
    'hint.dense': 'This QR code is very dense (version {version}). Print or display it large; cameras may struggle to read it.',
    'hint.failed': 'This input cannot be turned into a QR code. Please adjust it and try again.',
    'hint.tooBig': 'The content is about {bytes} bytes, over the limit for error correction {level} (about {max} bytes). Please shorten it.',
    'hint.tooBigLower': 'The content is about {bytes} bytes, over the limit for error correction {level} (about {max} bytes). Shorten it, or lower error correction to L (up to about {maxL} bytes).'
  }
};

export const LANGUAGES = [
  { code: 'zh', label: '中文', htmlLang: 'zh-CN' },
  { code: 'en', label: 'EN', htmlLang: 'en' }
];

const STORAGE_KEY = 'myqrcode-lang';
let currentLanguage = detectLanguage();

function isSupported(code) {
  return LANGUAGES.some((language) => language.code === code);
}

// Priority: ?lang= in the URL, then the saved choice, then the browser's preferred languages.
function detectLanguage() {
  const fromUrl = new URLSearchParams(window.location.search).get('lang');
  if (isSupported(fromUrl)) return fromUrl;

  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (isSupported(saved)) return saved;
  } catch {
    // Storage can be unavailable (e.g. privacy mode); fall through to the browser language.
  }

  const preferred = navigator.languages?.length ? navigator.languages : [navigator.language];
  const match = preferred.find((tag) => tag && /^(zh|en)\b/i.test(tag));
  return match?.toLowerCase().startsWith('zh') ? 'zh' : 'en';
}

export function getLanguage() {
  return currentLanguage;
}

export function setLanguage(code) {
  if (!isSupported(code)) return;
  currentLanguage = code;
  try {
    window.localStorage.setItem(STORAGE_KEY, code);
  } catch {
    // Ignore storage failures; the choice still applies for this visit.
  }
}

export function t(key, params = {}) {
  const template = messages[currentLanguage][key] ?? messages.zh[key] ?? key;
  return template.replace(/\{(\w+)\}/g, (match, name) => (name in params ? String(params[name]) : match));
}
