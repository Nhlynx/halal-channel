import { useEffect, useMemo, useRef } from 'react';
import ReactQuill from 'react-quill-new';
import Quill from 'quill';
import TableUp, {
  TableBodyFormat,
  TableCellFormat,
  TableCellInnerFormat,
  TableColFormat,
  TableColgroupFormat,
  TableFootFormat,
  TableHeadFormat,
  TableMainFormat,
  TableRowFormat,
  TableMenuContextmenu,
  TableSelection,
} from 'quill-table-up';
import 'quill/dist/quill.snow.css';
import 'quill-table-up/index.css';
import 'quill-table-up/table-creator.css';
import { toEditorHtml } from '../../utils/richText';

// Quill 2 tidak selalu menjalankan static register() milik module ketika
// module didaftarkan dari ReactQuill. Jalankan eksplisit agar blot kolom/baris
// tabel tersedia saat tabel pertama dibuat.
TableUp.register();
Quill.register({
  'formats/table-up-body': TableBodyFormat,
  'formats/table-up-cell': TableCellFormat,
  'formats/table-up-cell-inner': TableCellInnerFormat,
  'formats/table-up-col': TableColFormat,
  'formats/table-up-colgroup': TableColgroupFormat,
  'formats/table-up-foot': TableFootFormat,
  'formats/table-up-head': TableHeadFormat,
  'formats/table-up-main': TableMainFormat,
  'formats/table-up-row': TableRowFormat,
}, true);
Quill.register({ [`modules/${TableUp.moduleName}`]: TableUp }, true);

const BASE_TOOLBAR = [
    [{ header: [false, 2, 3] }, { size: ['small', false, 'large', 'huge'] }],
    ['bold', 'italic', 'underline', 'strike'],
    [{ color: [] }, { background: [] }],
    [{ list: 'ordered' }, { list: 'bullet' }, { align: [] }],
    ['blockquote', 'link', 'clean'],
];

const TABLE_MODULE = {
  [TableUp.moduleName]: {
    customSelect: (tableModule, picker) => createTableGrid(tableModule, picker),
    modules: [
      { module: TableSelection },
      { module: TableMenuContextmenu },
    ],
  },
};

const createTableGrid = (tableModule, picker) => {
  const wrapper = document.createElement('span');
  wrapper.className = 'ql-custom-select';
  const grid = document.createElement('span');
  grid.className = 'table-up-select-box__block';
  grid.setAttribute('aria-label', 'Pilih ukuran tabel');

  for (let row = 1; row <= 8; row += 1) {
    for (let column = 1; column <= 8; column += 1) {
      const cell = document.createElement('button');
      cell.type = 'button';
      cell.className = 'table-up-select-box__item';
      cell.setAttribute('aria-label', `${row} baris x ${column} kolom`);
      cell.title = `${row} × ${column}`;
      cell.addEventListener('mouseenter', () => {
        grid.querySelectorAll('.table-up-select-box__item').forEach((item, index) => {
          const itemRow = Math.floor(index / 8) + 1;
          const itemColumn = (index % 8) + 1;
          item.classList.toggle('active', itemRow <= row && itemColumn <= column);
        });
      });
      cell.addEventListener('click', () => {
        tableModule.insertTable(row, column, 'user');
        picker.close();
      });
      grid.appendChild(cell);
    }
  }
  wrapper.appendChild(grid);
  return wrapper;
};

// Konten yang disalin dari website sering membawa warna hitam/background putih
// inline. Pada tema gelap, hasilnya terlihat seperti paste tidak masuk. Warna
// tetap bisa dipilih ulang lewat toolbar setelah teks berada di editor.
const CLIPBOARD_MATCHERS = [
  [1, (_node, delta) => {
    delta.ops = (delta.ops || []).map((op) => {
      if (op.attributes) {
        const attributes = { ...op.attributes };
        delete attributes.color;
        delete attributes.background;
        op.attributes = attributes;
      }
      return op;
    });
    return delta;
  }],
];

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
  'table-up',
  'table-up-main',
  'table-up-colgroup',
  'table-up-col',
  'table-up-head',
  'table-up-body',
  'table-up-foot',
  'table-up-row',
  'table-up-cell',
  'table-up-cell-inner',
];

const RichTextEditor = ({
  value,
  onChange,
  placeholder = 'Tulis konten di sini...',
  minHeight = 240,
  id,
  enableTable = false,
}) => {
  const quillRef = useRef(null);
  const htmlValue = useMemo(() => toEditorHtml(value), [value]);
  const modules = useMemo(() => ({
    toolbar: enableTable
      ? [...BASE_TOOLBAR, [{ [TableUp.toolName]: [] }]]
      : BASE_TOOLBAR,
    clipboard: { matchers: CLIPBOARD_MATCHERS },
    ...(enableTable ? TABLE_MODULE : {}),
  }), [enableTable]);

  useEffect(() => {
    if (!enableTable || !id) return;
    const label = document.querySelector(`#${id} .ql-table-up .ql-picker-label`);
    if (label) {
      label.setAttribute('title', 'Sisipkan tabel');
      label.setAttribute('aria-label', 'Sisipkan tabel');
    }
  }, [enableTable, id]);

  useEffect(() => {
    if (!enableTable || !quillRef.current) return undefined;
    const quill = quillRef.current.getEditor();
    const tableModule = quill.getModule(TableUp.moduleName);
    const picker = tableModule?.getToolbarPicker?.();
    const options = quill.getModule('toolbar')?.container?.querySelector('.ql-table-up .ql-picker-options');
    if (tableModule && options && !options.querySelector('.table-up-select-box__block')) {
      options.appendChild(createTableGrid(tableModule, picker || { close: () => {} }));
    }
    return undefined;
  }, [enableTable, id]);

  return (
    <div className={`admin-quill ${enableTable ? 'admin-quill--table' : ''}`} id={id}>
      <ReactQuill
        ref={quillRef}
        theme="snow"
        modules={modules}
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
