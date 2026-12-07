import * as XLSX from 'xlsx';
import { LEVEL_GROUP_LABELS } from '../shared/constants/grading.constants';

const escapeHtml = (value) =>
  String(value ?? '—').replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  }[character]));

const getRows = (rules, t) =>
  rules.map((rule) => ({
    [t('academic.grading.grade_letter', 'និទ្ទេស')]: rule.grade || '',
    [t('academic.grading.label_km', 'ការវាយតម្លៃ')]: rule.label_km || rule.label || '',
    [t('academic.grading.score_range', 'ជួរពិន្ទុ / មធ្យមភាគ')]:
      `${rule.min_score} – ${rule.max_score}`,
    [t('academic.grading.gpa_point', 'ពិន្ទុ GPA')]: Number(rule.gpa_point ?? 0),
    [t('academic.grading.level_group', 'កម្រិតអនុវត្ត')]:
      LEVEL_GROUP_LABELS[rule.level_group] || LEVEL_GROUP_LABELS.all,
    [t('academic.grading.status', 'ស្ថានភាព')]:
      rule.is_active === false ? t('common.inactive', 'ផ្អាក') : t('common.active', 'សកម្ម'),
  }));

export const exportGradingRulesToExcel = (rules, t) => {
  const rows = getRows(rules, t);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(rows), 'Grading');
  XLSX.writeFile(workbook, 'grading-rules.xlsx');
};

export const exportGradingRulesToPdf = (rules, t) => {
  const popup = window.open('', '_blank', 'width=1000,height=700');
  if (!popup) return false;

  const headers = [
    t('academic.grading.grade_letter', 'និទ្ទេស'),
    t('academic.grading.label_km', 'ការវាយតម្លៃ'),
    t('academic.grading.score_range', 'ជួរពិន្ទុ / មធ្យមភាគ'),
    t('academic.grading.gpa_point', 'ពិន្ទុ GPA'),
    t('academic.grading.level_group', 'កម្រិតអនុវត្ត'),
    t('academic.grading.status', 'ស្ថានភាព'),
  ];
  const rows = getRows(rules, t);
  const headerHtml = headers.map((header) => `<th>${escapeHtml(header)}</th>`).join('');
  const bodyHtml = rows.map((row) => (
    `<tr>${headers.map((header) => `<td>${escapeHtml(row[header])}</td>`).join('')}</tr>`
  )).join('');
  const title = t('sidebar.academic.grading', 'និទ្ទេស & ការវាយតម្លៃ');

  popup.document.write(`<!doctype html>
    <html lang="km">
      <head>
        <meta charset="utf-8" />
        <title>${escapeHtml(title)}</title>
        <style>
          body { font-family: Arial, sans-serif; color: #0f172a; padding: 24px; }
          h1 { font-size: 20px; margin: 0 0 18px; }
          table { border-collapse: collapse; width: 100%; }
          th, td { border: 1px solid #cbd5e1; padding: 8px 10px; text-align: left; }
          th { background: #252a4a; color: #fff; }
          @media print { body { padding: 0; } }
        </style>
      </head>
      <body>
        <h1>${escapeHtml(title)}</h1>
        <table><thead><tr>${headerHtml}</tr></thead><tbody>${bodyHtml}</tbody></table>
      </body>
    </html>`);
  popup.document.close();
  popup.focus();
  popup.print();
  return true;
};
