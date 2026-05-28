const HTML_TAG_PATTERN = /<[a-z][\s\S]*>/i;
const FIRST_TAG_PATTERN = /<[a-z]/i;

const escapeForHtml = (text: string): string =>
  text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

/**
 * Prepares mixed plain-text + HTML agent replies for react-native-render-html.
 * Wraps a leading plain-text intro in <p> and roots the fragment in <div>.
 */
export const normalizeAiReplyHtml = (raw: string): string => {
  const trimmed = raw.trim();
  if (!trimmed) {
    return '';
  }

  if (!HTML_TAG_PATTERN.test(trimmed)) {
    return trimmed;
  }

  const firstTag = trimmed.search(FIRST_TAG_PATTERN);
  if (firstTag > 0) {
    const intro = trimmed.slice(0, firstTag).trim();
    const htmlPart = trimmed.slice(firstTag).trim();
    return `<div><p>${escapeForHtml(intro)}</p>${htmlPart}</div>`;
  }

  return `<div>${trimmed}</div>`;
};
