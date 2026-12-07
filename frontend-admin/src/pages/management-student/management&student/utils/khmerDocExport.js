import * as XLSX from 'xlsx';

const KH_FONT_LINK = `
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Battambang:wght@400;700&family=Kantumruy+Pro:wght@400;500;600;700&display=swap" rel="stylesheet">
`;

const escapeHtml = (value) =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

/**
 * Export rows to an .xlsx workbook.
 * columns: [{ key, label, width }]
 */
export const exportRowsToExcel = ({ fileName, sheetName = 'Sheet1', columns, rows }) => {
  if (!rows || rows.length === 0) return;

  const data = rows.map((row, index) => {
    const item = {};
    columns.forEach((col) => {
      item[col.label] = typeof col.value === 'function' ? col.value(row, index) : row[col.key];
    });
    return item;
  });

  const worksheet = XLSX.utils.json_to_sheet(data);
  worksheet['!cols'] = columns.map((col) => ({ wch: col.width || 16 }));

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);
  XLSX.writeFile(workbook, fileName);
};

/**
 * Open a print-ready Khmer letterhead document and trigger printing.
 * columns: [{ label, width, align }]
 * rows: array of arrays (already formatted strings)
 */
export const printKhmerDocument = ({
  title,
  subtitleLines = [],
  columns,
  rows,
  pageSize = 'A4',
  orientation = 'portrait',
  lang = 'KH',
}) => {
  const printWindow = window.open('', '_blank', 'width=1150,height=820');
  if (!printWindow) {
    alert(
      lang === 'KH'
        ? 'សូមអនុញ្ញាត Pop-up ដើម្បីទាំងយក PDF!'
        : 'Please allow pop-ups to export PDF.'
    );
    return;
  }

  const logoUrl = `${window.location.origin}/images/school-logo.png`;

  const headRow = columns
    .map(
      (col) =>
        `<th style="width:${col.width || 10}%; text-align:${col.align || 'center'};">${escapeHtml(
          col.label
        )}</th>`
    )
    .join('');

  const bodyRows = rows
    .map(
      (row) =>
        `<tr>${row
          .map((cell, index) => {
            const align = columns[index]?.align || 'center';
            return `<td style="text-align:${align};">${escapeHtml(cell)}</td>`;
          })
          .join('')}</tr>`
    )
    .join('');

  printWindow.document.write(`
    <!DOCTYPE html>
    <html lang="km">
    <head>
      <meta charset="UTF-8" />
      <title>${escapeHtml(title)}</title>
      ${KH_FONT_LINK}
      <style>
        @page { size: ${pageSize} ${orientation}; margin: 10mm; }
        body {
          font-family: 'Khmer OS Battambang', 'Battambang', 'Kantumruy Pro', sans-serif;
          color: #000; margin: 0; padding: 0; -webkit-print-color-adjust: exact;
        }
        .top-letterhead {
          display: flex; justify-content: space-between; align-items: flex-start;
          margin-top: 5px; margin-bottom: 18px; padding-right: 20px;
        }
        .left-header { text-align: left; font-size: 12px; font-weight: 700; line-height: 1.8; }
        .right-header { text-align: center; font-size: 12px; font-weight: 700; line-height: 1.8; padding-right: 30px; }
        .school-logo { width: 70px; height: 70px; object-fit: contain; margin: 0 auto 6px; display: block; }
        .star-line { font-size: 13px; line-height: 1.4; margin-top: 2px; font-weight: bold; }
        .doc-title { text-align: center; margin: 10px 0 14px; }
        .doc-title h2 { font-size: 16px; font-weight: 700; margin: 0 0 5px; }
        .doc-subtitle { font-size: 12px; line-height: 1.6; }
        table { width: 100%; border-collapse: collapse; font-size: 9.5px; margin-top: 8px; table-layout: fixed; }
        th, td { border: 1px solid #000; padding: 4px 3px; line-height: 1.4; word-wrap: break-word; }
        th { background: #fff; font-weight: 700; text-align: center; }
        .footer-sign { display: flex; justify-content: space-between; margin-top: 22px; font-size: 12px; padding: 0 30px; line-height: 1.8; }
        .sign-box { text-align: center; min-width: 200px; }
        .sign-role { font-weight: 700; font-size: 12.5px; margin-top: 4px; }
      </style>
    </head>
    <body>
      <div class="top-letterhead">
        <div class="left-header">
          <div>ក្រសួងអប់រំ យុវជន និងកីឡា</div>
          <div>មន្ទីរអប់រំ យុវជន និងកីឡា ខេត្តក្រចេះ</div>
          <div>វិទ្យាល័យ ហ៊ុន សែន ស្នួល</div>
        </div>
        <div class="right-header">
          <img src="${logoUrl}" alt="School Logo" class="school-logo" />
          <div>ព្រះរាជាណាចក្រកម្ពុជា</div>
          <div>ជាតិ សាសនា ព្រះមហាក្សត្រ</div>
          <div class="star-line">***</div>
        </div>
      </div>

      <div class="doc-title">
        <h2>${escapeHtml(title)}</h2>
        ${subtitleLines.map((line) => `<div class="doc-subtitle">${escapeHtml(line)}</div>`).join('')}
      </div>

      <table>
        <thead><tr>${headRow}</tr></thead>
        <tbody>${bodyRows}</tbody>
      </table>

      <div class="footer-sign">
        <div class="sign-box">
          <div>បានឃើញ និងឯកភាព</div>
          <div class="sign-role">នាយកសាលា</div>
        </div>
        <div class="sign-box">
          <div>ធ្វើនៅ វិទ្យាល័យ ហ៊ុន សែន ស្នួល</div>
          <div>កាលបរិច្ឆេទ៖ ${new Date().toLocaleDateString('km-KH')}</div>
          <div class="sign-role">អ្នករៀបចំបញ្ជី</div>
        </div>
      </div>

      <script>
        window.onload = function () {
          setTimeout(function () { window.print(); window.close(); }, 1200);
        };
      </script>
    </body>
    </html>
  `);
  printWindow.document.close();
};

export const formatDateValue = (value) => {
  if (!value) return '—';
  const str = String(value);
  return str.includes('T') ? str.split('T')[0] : str;
};
