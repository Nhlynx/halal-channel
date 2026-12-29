import { useMemo } from 'react';
import { toDisplayHtml } from '../../utils/richText';

/**
 * Merender konten hasil RichTextEditor (HTML) maupun teks biasa legacy dengan aman.
 */
const RichTextDisplay = ({ content, className = '' }) => {
  const html = useMemo(() => toDisplayHtml(content), [content]);

  if (!html) return null;

  return (
    <div
      className={`rich-content ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
};

export default RichTextDisplay;
