import DOMPurify from 'dompurify';

const HAS_HTML = /<\/?[a-z][\s\S]*>/i;

const ALLOWED_TAGS = [
  'p', 'br', 'strong', 'b', 'em', 'i', 'u', 's', 'strike',
  'h1', 'h2', 'h3', 'h4', 'ul', 'ol', 'li', 'blockquote',
  'a', 'span', 'div', 'sub', 'sup',
  'table', 'thead', 'tbody', 'tfoot', 'tr', 'th', 'td', 'caption',
];

const escapeHtml = (text) =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export const sanitizeRichHtml = (html) =>
  DOMPurify.sanitize(html, {
    ALLOWED_TAGS,
    ALLOWED_ATTR: ['href', 'target', 'rel', 'style', 'class', 'border', 'cellpadding', 'cellspacing', 'colspan', 'rowspan', 'scope'],
    ALLOW_DATA_ATTR: false,
  });

/** Menghapus tag HTML untuk ringkasan kartu / pencarian teks biasa. */
export const stripHtml = (value) => {
  if (!value) return '';
  const str = String(value);
  if (!HAS_HTML.test(str)) return str;
  const el = document.createElement('div');
  el.innerHTML = sanitizeRichHtml(str);
  return (el.textContent || '').replace(/\s+/g, ' ').trim();
};

/** Konversi teks biasa (data lama) menjadi paragraf HTML agar tetap bisa diedit dengan Quill. */
export const toEditorHtml = (value) => {
  if (!value) return '';
  const str = String(value);
  if (HAS_HTML.test(str)) return str;
  return str
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => `<p>${escapeHtml(line)}</p>`)
    .join('');
};

/** Merapikan satu baris langkah resep menjadi satu blok paragraf HTML (tanpa baris baru). */
export const toSingleLineBlock = (html) => {
  if (!html) return '';
  const inner = String(html)
    .replace(/^\s*<p[^>]*>/i, '')
    .replace(/<\/p>\s*$/i, '')
    .replace(/<\/p>\s*<p[^>]*>/gi, ' ')
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/[\r\n]+/g, ' ')
    .trim();
  if (!inner || inner === '<br>') return '';
  return `<p>${inner}</p>`;
};

/** Menyiapkan satu baris langkah dari format backend ('1. <p>...</p>') untuk Quill. */
export const fromStepLine = (line) => {
  const cleaned = String(line || '')
    .replace(/^\s*\d+[.)]\s*/, '')
    .trim();
  if (!cleaned) return '';
  if (HAS_HTML.test(cleaned)) return toSingleLineBlock(cleaned);
  return `<p>${escapeHtml(cleaned)}</p>`;
};

/** Merender teks biasa legacy atau HTML bersih untuk tampilan publik. */
export const toDisplayHtml = (content) => {
  if (!content) return '';
  const str = String(content);
  if (!HAS_HTML.test(str)) {
    return str
      .split(/\n+/)
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => `<p>${escapeHtml(line)}</p>`)
      .join('');
  }
  return sanitizeRichHtml(str);
};
