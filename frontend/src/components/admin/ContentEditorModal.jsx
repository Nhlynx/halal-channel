import { useEffect, useState } from 'react';
import { X, ChevronLeft, ChevronRight, Loader2, AlertTriangle, Plus, Trash2 } from 'lucide-react';
import ImageInput from '../ui/ImageInput';
import DirectoryMap from '../ui/DirectoryMap';
import RichTextEditor from './RichTextEditor';
import { fromStepLine, toSingleLineBlock } from '../../utils/richText';

const inputClass =
  'input input-bordered w-full px-3.5 py-2.5 h-auto rounded-[6px] border-[var(--admin-line-strong)] bg-[var(--admin-surface)] text-[var(--admin-ink)] text-sm focus:border-[var(--admin-accent)]';
const selectClass =
  'select select-bordered w-full px-3.5 py-2.5 h-auto rounded-[6px] border-[var(--admin-line-strong)] bg-[var(--admin-surface)] text-[var(--admin-ink)] text-sm focus:border-[var(--admin-accent)]';
const textareaClass =
  'textarea textarea-bordered w-full px-3.5 py-2.5 rounded-[6px] border-[var(--admin-line-strong)] bg-[var(--admin-surface)] text-[var(--admin-ink)] text-sm focus:border-[var(--admin-accent)]';

const FieldLabel = ({ field }) => (
  <label className="admin-field-label" htmlFor={field.name}>
    {field.label}
    {field.required && <span className="admin-field-required">*</span>}
  </label>
);

const LineListInput = ({ field, value, onChange }) => {
  const lines = String(value || '')
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean);
  const update = (next) => onChange(next.join('\n'));

  return (
    <div className="space-y-2">
      {lines.length === 0 && (
        <p className="admin-muted text-xs italic py-3 border border-dashed border-[var(--admin-line-strong)] rounded-[6px] px-3">
          Belum ada baris. Tambahkan baris pertama di bawah.
        </p>
      )}
      {lines.map((line, idx) => (
        <div key={idx} className="flex items-start gap-2">
          <span className="mt-2.5 w-6 text-right text-xs font-bold text-[var(--admin-muted)] flex-shrink-0">
            {field.numbered ? `${idx + 1}.` : '•'}
          </span>
          <input
            type="text"
            value={line}
            onChange={(e) => {
              const next = [...lines];
              next[idx] = e.target.value;
              update(next);
            }}
            placeholder={field.rowPlaceholder || 'Tulis satu item per baris'}
            className={inputClass}
          />
          <button
            type="button"
            onClick={() => update(lines.filter((_, i) => i !== idx))}
            title="Hapus baris"
            className="btn btn-ghost btn-sm btn-square mt-0.5 text-[var(--admin-muted)] hover:text-[var(--admin-danger)]"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      ))}
      <button
        type="button"
        onClick={() => update([...lines, ''])}
        className="btn btn-ghost btn-sm gap-1.5 text-[var(--admin-accent)] hover:bg-[var(--admin-accent-soft)]"
      >
        <Plus className="w-4 h-4" />
        <span>{field.addLabel || 'Tambah Baris'}</span>
      </button>
    </div>
  );
};

const normalizeStepLines = (value) =>
  String(value || '')
    .split('\n')
    .map(fromStepLine)
    .filter(Boolean);

const RichLineListInput = ({ field, value, onChange }) => {
  const [lines, setLines] = useState(() => normalizeStepLines(value));

  const commit = (next) => {
    setLines(next);
    onChange(next.map(toSingleLineBlock).filter(Boolean).join('\n'));
  };

  return (
    <div className="space-y-3">
      {lines.length === 0 && (
        <p className="admin-muted text-xs italic py-3 border border-dashed border-[var(--admin-line-strong)] rounded-[6px] px-3">
          Belum ada langkah. Tambahkan langkah pertama di bawah.
        </p>
      )}
      {lines.map((line, idx) => (
        <div key={idx} className="flex items-start gap-2.5">
          <span className="admin-step-num mt-3">{idx + 1}</span>
          <div className="flex-1 min-w-0">
            <RichTextEditor
              value={line}
              onChange={(html) => {
                const next = [...lines];
                next[idx] = toSingleLineBlock(html);
                commit(next);
              }}
              placeholder={field.rowPlaceholder || 'Tulis satu langkah...'}
              minHeight={96}
            />
          </div>
          <button
            type="button"
            onClick={() => commit(lines.filter((_, i) => i !== idx))}
            title="Hapus langkah"
            className="btn btn-ghost btn-sm btn-square mt-1 text-[var(--admin-muted)] hover:text-[var(--admin-danger)]"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      ))}
      <button
        type="button"
        onClick={() => commit([...lines, '<p></p>'])}
        className="btn btn-ghost btn-sm gap-1.5 text-[var(--admin-accent)] hover:bg-[var(--admin-accent-soft)]"
      >
        <Plus className="w-4 h-4" />
        <span>{field.addLabel || 'Tambah Langkah'}</span>
      </button>
    </div>
  );
};

const renderField = (field, formData, setField, setFormData) => {
  const value = formData[field.name];

  if (field.type === 'custom') {
    return field.render({ formData, setField, setFormData });
  }

  return (
    <>
      <FieldLabel field={field} />
      {field.type === 'richtext' ? (
        <RichTextEditor
          id={field.name}
          value={value}
          onChange={(v) => setField(field.name, v)}
           placeholder={field.placeholder}
           minHeight={field.minHeight || 240}
           enableTable={field.enableTable}
         />
      ) : field.type === 'textarea' ? (
        <>
          <textarea
            id={field.name}
            rows={field.rows || 3}
            required={field.required}
            value={value ?? ''}
            onChange={(e) => setField(field.name, e.target.value)}
            placeholder={field.placeholder}
            className={textareaClass}
          />
          {field.maxLength && (
            <p className="admin-field-hint">
              {String(value || '').length} / {field.maxLength} karakter
            </p>
          )}
        </>
      ) : field.type === 'select' ? (
        <select
          id={field.name}
          value={value ?? ''}
          onChange={(e) => setField(field.name, e.target.value)}
          className={selectClass}
        >
          {(field.options || []).map((opt) => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>
      ) : field.type === 'image' ? (
        <ImageInput
          label=""
          value={value || ''}
          onChange={(v) => setField(field.name, v)}
          placeholder={field.placeholder}
        />
      ) : field.type === 'map' ? (
        <DirectoryMap
          latitude={formData.latitude}
          longitude={formData.longitude}
          title={formData[field.titleKey] || 'Titik Lokasi'}
          subtitle={formData[field.subtitleKey]}
          height="h-48"
          zoom={14}
          interactive
          onPickCoordinates={(lat, lng) =>
            setFormData((prev) => ({ ...prev, latitude: String(lat), longitude: String(lng) }))
          }
        />
      ) : field.type === 'checkboxGroup' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {(field.options || []).map((opt) => {
            const checked = Array.isArray(value) && value.includes(opt);
            return (
              <label
                key={opt}
                className="flex items-center gap-2.5 px-3 py-2.5 rounded-[6px] border border-[var(--admin-line)] cursor-pointer hover:bg-[var(--admin-surface-alt)] text-sm select-none"
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() =>
                    setField(
                      field.name,
                      checked ? value.filter((v) => v !== opt) : [...(value || []), opt]
                    )
                  }
                  className="checkbox checkbox-sm checkbox-primary rounded-[4px]"
                />
                <span className="text-[var(--admin-ink)] font-medium">{opt}</span>
              </label>
            );
          })}
        </div>
      ) : field.type === 'lineList' ? (
        <LineListInput
          field={field}
          value={value}
          onChange={(v) => setField(field.name, v)}
        />
      ) : field.type === 'richLineList' ? (
        <RichLineListInput
          field={field}
          value={value}
          onChange={(v) => setField(field.name, v)}
        />
      ) : (
        <input
          id={field.name}
          type={field.type || 'text'}
          required={field.required}
          min={field.min}
          step={field.step}
          value={value ?? ''}
          onChange={(e) => setField(field.name, e.target.value)}
          placeholder={field.placeholder}
          className={inputClass}
        />
      )}
      {field.hint && <p className="admin-field-hint">{field.hint}</p>}
    </>
  );
};

const ContentEditorPanel = ({
  onClose,
  eyebrow,
  title,
  subtitle,
  sections = [],
  formData,
  setFormData,
  onSubmit,
  submitting = false,
  error = '',
  submitLabel = 'Simpan',
}) => {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && !submitting) onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [onClose, submitting]);

  const setField = (key, value) =>
    setFormData((prev) => ({ ...prev, [key]: value }));

  const activeSection = sections[activeIndex] || sections[0];
  const isLast = activeIndex === sections.length - 1;

  return (
    <div className="admin-editor-backdrop" onMouseDown={(e) => {
      if (e.target === e.currentTarget && !submitting) onClose();
    }}>
      <div className="admin-editor-panel" role="dialog" aria-modal="true" aria-label={title}>
        <div className="admin-editor-header">
          <div>
            {eyebrow && <p className="admin-eyebrow mb-1.5">{eyebrow}</p>}
            <h3 className="font-editorial text-2xl font-semibold text-[var(--admin-ink)] leading-tight">
              {title}
            </h3>
            {subtitle && <p className="admin-muted text-xs mt-1.5">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="btn btn-ghost btn-sm btn-square text-[var(--admin-muted)]"
            aria-label="Tutup editor"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={onSubmit} className="admin-editor-body">
          <div className="admin-editor-main">
            <nav className="admin-editor-nav" aria-label="Bagian formulir">
              <p className="admin-eyebrow px-2 pb-2">Bagian Formulir</p>
              {sections.map((section, idx) => (
                <button
                  key={section.id || idx}
                  type="button"
                  data-active={idx === activeIndex}
                  onClick={() => setActiveIndex(idx)}
                >
                  <span className="admin-step-num">{idx + 1}</span>
                  <span>{section.label}</span>
                </button>
              ))}
            </nav>

            <div className="admin-editor-content">
              {error && (
                <div className="flex items-start gap-2.5 px-4 py-3 mb-6 rounded-[6px] bg-[color-mix(in_srgb,var(--admin-danger)_10%,transparent)] border border-[color-mix(in_srgb,var(--admin-danger)_30%,transparent)] text-[var(--admin-danger)] text-sm">
                  <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              {activeSection && (
                <section>
                  <div className="mb-6 pb-4 border-b border-[var(--admin-line)]">
                    <p className="admin-eyebrow">Bagian {activeIndex + 1} dari {sections.length}</p>
                    <h4 className="font-editorial text-xl font-semibold text-[var(--admin-ink)] mt-1">
                      {activeSection.label}
                    </h4>
                    {activeSection.description && (
                      <p className="admin-muted text-xs mt-1">{activeSection.description}</p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-5 items-start">
                    {(activeSection.fields || []).map((field) => (
                      <div key={field.name || field.label} className={field.full ? 'sm:col-span-2' : ''}>
                        {renderField(field, formData, setField, setFormData)}
                      </div>
                    ))}
                  </div>
                </section>
              )}
            </div>
          </div>

          <div className="admin-editor-footer">
            <div className="flex items-center gap-2">
              {activeIndex > 0 ? (
                <button
                  type="button"
                  onClick={() => setActiveIndex((i) => i - 1)}
                  className="btn btn-ghost gap-1 text-[var(--admin-muted)]"
                >
                  <ChevronLeft className="w-4 h-4" /> Sebelumnya
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onClose}
                  disabled={submitting}
                  className="btn btn-ghost text-[var(--admin-muted)]"
                >
                  Batal
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              {!isLast && (
                <button
                  type="button"
                  onClick={() => setActiveIndex((i) => i + 1)}
                  className="btn gap-1 border-[var(--admin-line-strong)] bg-[var(--admin-surface)] text-[var(--admin-ink)]"
                >
                  Berikutnya <ChevronRight className="w-4 h-4" />
                </button>
              )}
              <button
                type={isLast ? 'submit' : 'button'}
                onClick={isLast ? undefined : () => setActiveIndex(sections.length - 1)}
                disabled={submitting}
                className="btn gap-2 bg-[var(--admin-accent)] hover:bg-[var(--admin-accent-hover)] text-white border-none"
              >
                {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>{submitLabel}</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

const ContentEditorModal = ({ open, ...props }) => (open ? <ContentEditorPanel {...props} /> : null);

export default ContentEditorModal;
