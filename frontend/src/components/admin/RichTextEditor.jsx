import { useMemo } from 'react';
import ReactQuill from 'react-quill-new';
import 'quill/dist/quill.snow.css';
import { toEditorHtml } from '../../utils/richText';

const MODULES = {
  toolbar: [
    [{ header: [false, 2, 3] }, { size: ['small', false, 'large', 'huge'] }],
    ['bold', 'italic', 'underline', 'strike'],
    [{ color: [] }, { background: [] }],
    [{ list: 'ordered' }, { list: 'bullet' }, { align: [] }],
    ['blockquote', 'link', 'clean'],
  ],
};

const FORMATS = [
  'header',
  'size',
  'bold',
  'italic',
  'underline',
  'strike',
  'color',
  'background',
  'list',
  'align',
  'blockquote',
  'link',
];

const RichTextEditor = ({ value, onChange, placeholder = 'Tulis konten di sini...', minHeight = 240, id }) => {
  const htmlValue = useMemo(() => toEditorHtml(value), [value]);

  return (
    <div className="admin-quill" id={id}>
      <ReactQuill
        theme="snow"
        modules={MODULES}
        formats={FORMATS}
        value={htmlValue}
        onChange={(html) => onChange(html === '<p><br></p>' ? '' : html)}
        placeholder={placeholder}
        style={{ minHeight }}
      />
    </div>
  );
};

export default RichTextEditor;
