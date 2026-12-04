import * as XLSX from 'xlsx';

// ===== Export Excel =====
export const exportToExcel = (data, filename = 'dashboard-report') => {
  if (!data || data.length === 0) return;

  const ws = XLSX.utils.json_to_sheet(data);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Dashboard');
  XLSX.writeFile(wb, `${filename}-${new Date().toISOString().slice(0, 10)}.xlsx`);
};

// ===== Export PDF (Khmer-safe print dialog) =====
export const exportToPDF = (title, headers, rows) => {
  const printWindow = window.open('', '_blank', 'width=1000,height=750');
  if (!printWindow) {
    alert('សូមអនុញ្ញាត Pop-up ដើម្បីទាញយក PDF!');
    return;
  }

  const headerHtml = headers.map((h) => `<th>${h}</th>`).join('');
  const bodyHtml = rows
    .map((r) => `<tr>${r.map((cell) => `<td>${cell ?? '—'}</td>`).join('')}</tr>`)
    .join('');

  printWindow.document.write(`
    <!DOCTYPE html>
    <html lang="km">
    <head>
      <meta charset="UTF-8" />
      <title>${title}</title>
      <link href="https://fonts.googleapis.com/css2?family=Kantumruy+Pro:wght@400;600;700&display=swap" rel="stylesheet">
      <style>
        @page { size: A4 landscape; margin: 12mm; }
        body { font-family: 'Kantumruy Pro', sans-serif; color: #0f172a; margin: 0; }
        h2 { font-size: 18px; margin: 0 0 4px; }
        p { font-size: 12px; color: #64748b; margin: 0 0 14px; }
        table { width: 100%; border-collapse: collapse; font-size: 12px; }
        th, td { border: 1px solid #cbd5e1; padding: 8px 10px; text-align: center; }
        th { background: #3b82f6; color: #fff; font-weight: 700; }
        tr:nth-child(even) td { background: #f8fafc; }
      </style>
    </head>
    <body>
      <h2>${title}</h2>
      <p>កាលបរិច្ឆេទ៖ ${new Date().toLocaleDateString('km-KH')}</p>
      <table>
        <thead><tr>${headerHtml}</tr></thead>
        <tbody>${bodyHtml}</tbody>
      </table>
      <script>
        window.onload = function() {
          setTimeout(function() { window.print(); window.close(); }, 600);
        };
      </script>
    </body>
    </html>
  `);
  printWindow.document.close();
};

// ===== Export Class Table (wrapper) =====
export const exportClassPerformance = (classPerformance = [], format = 'excel') => {
  const rows = classPerformance.map((c) => ({
    'ថ្នាក់': c.name,
    'សិស្សសរុប': c.total_students,
    'មធ្យមភាគ (%)': c.average_score,
    'អត្រាជាប់ (%)': c.pass_rate,
    'និទ្ទេសល្អ': c.distinctions,
    'អត្រាធ្លាក់ (%)': c.fail_rate,
  }));

  if (format === 'excel') {
    exportToExcel(rows, 'class-performance');
  } else {
    const headers = ['ថ្នាក់', 'សិស្សសរុប', 'មធ្យមភាគ (%)', 'អត្រាជាប់ (%)', 'និទ្ទេសល្អ', 'អត្រាធ្លាក់ (%)'];
    const body = rows.map((r) => Object.values(r));
    exportToPDF('របាយការណ៍លទ្ធផលតាមថ្នាក់', headers, body);
  }
};
