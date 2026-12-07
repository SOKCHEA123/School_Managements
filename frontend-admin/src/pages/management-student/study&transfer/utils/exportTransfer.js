const escapeHtml = (value) => {
  return String(value ?? "").replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  }[character]));
};

const escapeCsvCell = (value) => {
  const str = value === null || value === undefined ? "" : String(value);
  const quote = String.fromCharCode(34);
  const escaped = str.split(quote).join(quote + quote);
  return `${quote}${escaped}${quote}`;
};

const formatTypeLabel = (type) => {
  if (type === "transfer_in") return "ផ្ទេរចូល";
  if (type === "transfer_out") return "ផ្ទេរចេញ";
  return type || "-";
};

const formatStatusLabel = (status) => {
  if (status === "approved" || status === "completed") return "បានអនុម័ត";
  if (status === "pending") return "រង់ចាំអនុម័ត";
  if (status === "rejected") return "បានបដិសេធ";
  return status || "-";
};

const formatGenderLabel = (row) => {
  const g = (row.gender || row.sex || "").toString().toLowerCase();
  if (g === "female" || g === "f" || g === "ស្រី") return "ស្រី";
  if (g === "male" || g === "m" || g === "ប្រុស") return "ប្រុស";
  return "-";
};

/**
 * នាំចេញទិន្នន័យទៅជា Excel/CSV (គាំទ្រអក្សរខ្មែរពេញលេញ)
 */
export const exportTransfersToExcel = (rows = [], fileName = "transfer-students") => {
  const headers = [
    "ល.រ",
    "អត្តលេខ",
    "ឈ្មោះសិស្ស",
    "ភេទ",
    "ប្រភេទ",
    "សាលារៀនប្រភព / គោលដៅ",
    "ថ្នាក់រៀន",
    "កាលបរិច្ឆេទ",
    "ស្ថានភាព",
  ];

  const csvRows = rows.map((row, index) => [
    index + 1,
    row.code || row.student_code || "-",
    row.student_name || row.name || "-",
    formatGenderLabel(row),
    formatTypeLabel(row.type),
    row.school || row.school_name || "-",
    row.classroom || row.class_name || row.grade || "-",
    row.transfer_date || row.date || row.created_at || "-",
    formatStatusLabel(row.status),
  ]);

  const csvContent =
    "\uFEFF" +
    [headers, ...csvRows]
      .map((line) => line.map(escapeCsvCell).join(","))
      .join("\r\n");

  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  const dateStamp = new Date().toISOString().slice(0, 10);

  link.href = url;
  link.setAttribute("download", `${fileName}-${dateStamp}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

/**
 * នាំចេញរបាយការណ៍ជា PDF ទម្រង់ឯកសារស្តង់ដារ
 */
export const exportTransfersToPdf = (rows = [], options = {}) => {
  const {
    title = "របាយការណ៍ការផ្ទេរការសិក្សា",
    subtitle = "បញ្ជីកត់ត្រាសិស្សផ្ទេរចូល និងផ្ទេរចេញ",
    schoolName = "វិទ្យាល័យ ហ៊ុន សែន សួល",
  } = typeof options === "string" ? { title: options } : options;

  const printWindow = window.open("", "_blank", "width=1120,height=794");
  if (!printWindow) return;

  const femaleCount = rows.filter((r) => formatGenderLabel(r) === "ស្រី").length;
  const transferInCount = rows.filter((r) => r.type === "transfer_in").length;
  const transferOutCount = rows.filter((r) => r.type === "transfer_out").length;
  const printedDate = new Date().toLocaleDateString("km-KH", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const tableRowsHtml =
    rows.length > 0
      ? rows
          .map((row, index) => {
            const typeLabel = formatTypeLabel(row.type);
            const statusLabel = formatStatusLabel(row.status);
            const badgeClass =
              row.type === "transfer_in"
                ? "badge-in"
                : row.type === "transfer_out"
                ? "badge-out"
                : "badge-default";

            return `
              <tr>
                <td class="col-center">${index + 1}</td>
                <td class="col-center mono">${escapeHtml(row.code || row.student_code || "-")}</td>
                <td class="col-bold">${escapeHtml(row.student_name || row.name || "-")}</td>
                <td class="col-center">${escapeHtml(formatGenderLabel(row))}</td>
                <td class="col-center"><span class="badge ${badgeClass}">${escapeHtml(typeLabel)}</span></td>
                <td>${escapeHtml(row.school || row.school_name || "-")}</td>
                <td class="col-center">${escapeHtml(row.classroom || row.class_name || row.grade || "-")}</td>
                <td class="col-center">${escapeHtml(row.transfer_date || row.date || row.created_at || "-")}</td>
                <td class="col-center">${escapeHtml(statusLabel)}</td>
              </tr>
            `;
          })
          .join("")
      : `<tr><td colspan="9" class="empty-row">គ្មានទិន្នន័យសម្រាប់បង្ហាញ</td></tr>`;

  const html = `
    <!DOCTYPE html>
    <html lang="km">
      <head>
        <meta charset="UTF-8" />
        <title>${escapeHtml(title)}</title>
        <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+Khmer:wght@400;500;600;700&display=swap" rel="stylesheet" />
        <style>
          * {
            box-sizing: border-box;
          }
          body {
            font-family: 'Noto Sans Khmer', sans-serif;
            margin: 0;
            padding: 28px 32px;
            color: #0f172a;
            background: #ffffff;
            font-size: 12.5px;
            line-height: 1.55;
          }
          .doc-header {
            text-align: center;
            margin-bottom: 18px;
          }
          .motto {
            font-size: 13px;
            font-weight: 700;
            color: #1e293b;
          }
          .sub-motto {
            font-size: 12px;
            font-weight: 600;
            color: #334155;
            margin-top: 2px;
          }
          .school-title {
            text-align: left;
            font-size: 13px;
            font-weight: 700;
            color: #1d4ed8;
            margin-top: 10px;
            padding-bottom: 8px;
            border-bottom: 1.5px solid #cbd5e1;
          }
          .report-title-box {
            text-align: center;
            margin: 16px 0 14px;
          }
          .report-title {
            margin: 0;
            font-size: 19px;
            font-weight: 700;
            color: #0f172a;
          }
          .report-subtitle {
            margin: 4px 0 0;
            font-size: 12.5px;
            color: #475569;
          }
          .summary-bar {
            display: flex;
            flex-wrap: wrap;
            justify-content: space-between;
            gap: 12px;
            background: #f8fafc;
            border: 1px solid #e2e8f0;
            border-radius: 8px;
            padding: 10px 14px;
            margin-bottom: 14px;
            font-size: 12px;
          }
          .summary-item strong {
            color: #1d4ed8;
          }
          table {
            width: 100%;
            border-collapse: collapse;
            font-size: 12px;
          }
          thead {
            display: table-header-group;
          }
          tr {
            page-break-inside: avoid;
          }
          th {
            background: #1d4ed8;
            color: #ffffff;
            font-weight: 600;
            padding: 9px 8px;
            border: 1px solid #1e40af;
            text-align: center;
          }
          td {
            padding: 7.5px 8px;
            border: 1px solid #cbd5e1;
            vertical-align: middle;
          }
          tbody tr:nth-child(even) td {
            background: #f8fafc;
          }
          .col-center {
            text-align: center;
          }
          .col-bold {
            font-weight: 600;
          }
          .mono {
            font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
            font-size: 11.5px;
          }
          .badge {
            display: inline-block;
            padding: 2px 8px;
            border-radius: 999px;
            font-size: 11px;
            font-weight: 600;
          }
          .badge-in {
            background: #dcfce7;
            color: #15803d;
          }
          .badge-out {
            background: #fef3c7;
            color: #b45309;
          }
          .badge-default {
            background: #e2e8f0;
            color: #334155;
          }
          .empty-row {
            text-align: center;
            padding: 22px;
            color: #64748b;
          }
          .doc-footer {
            display: flex;
            justify-content: space-between;
            align-items: flex-start;
            margin-top: 26px;
            font-size: 12px;
            page-break-inside: avoid;
          }
          .footer-left {
            color: #475569;
          }
          .footer-right {
            width: 260px;
            text-align: center;
          }
          .sign-date {
            color: #334155;
            margin-bottom: 6px;
          }
          .sign-role {
            font-weight: 700;
            color: #0f172a;
            margin-bottom: 58px;
          }
          .sign-line {
            border-top: 1px solid #64748b;
            padding-top: 4px;
            color: #475569;
            font-size: 11.5px;
          }
          @media print {
            body {
              padding: 0;
            }
            @page {
              size: A4 landscape;
              margin: 12mm;
            }
          }
        </style>
      </head>
      <body>
        <div class="doc-header">
          <div class="motto">ព្រះរាជាណាចក្រកម្ពុជា</div>
          <div class="sub-motto">ជាតិ សាសនា ព្រះមហាក្សត្រ</div>
          <div class="school-title">${escapeHtml(schoolName)}</div>
        </div>

        <div class="report-title-box">
          <h1 class="report-title">${escapeHtml(title)}</h1>
          <p class="report-subtitle">${escapeHtml(subtitle)}</p>
        </div>

        <div class="summary-bar">
          <div class="summary-item">សរុបទាំងអស់៖ <strong>${rows.length}</strong> នាក់</div>
          <div class="summary-item">សិស្សស្រី៖ <strong>${femaleCount}</strong> នាក់</div>
          <div class="summary-item">ផ្ទេរចូល៖ <strong>${transferInCount}</strong> នាក់</div>
          <div class="summary-item">ផ្ទេរចេញ៖ <strong>${transferOutCount}</strong> នាក់</div>
        </div>

        <table>
          <thead>
            <tr>
              <th style="width: 48px;">ល.រ</th>
              <th style="width: 115px;">អត្តលេខ</th>
              <th>ឈ្មោះសិស្ស</th>
              <th style="width: 65px;">ភេទ</th>
              <th style="width: 95px;">ប្រភេទ</th>
              <th>សាលារៀនប្រភព / គោលដៅ</th>
              <th style="width: 95px;">ថ្នាក់រៀន</th>
              <th style="width: 110px;">កាលបរិច្ឆេទ</th>
              <th style="width: 100px;">ស្ថានភាព</th>
            </tr>
          </thead>
          <tbody>
            ${tableRowsHtml}
          </tbody>
        </table>

        <div class="doc-footer">
          <div class="footer-left">
            កាលបរិច្ឆេទទាញយករបាយការណ៍៖ ${escapeHtml(printedDate)}
          </div>
          <div class="footer-right">
            <div class="sign-date">ថ្ងៃទី.........ខែ............ឆ្នាំ២០២៦</div>
            <div class="sign-role">អ្នករៀបចំរបាយការណ៍</div>
            <div class="sign-line">ហត្ថលេខា និងឈ្មោះ</div>
          </div>
        </div>

        <script>
          window.onload = function () {
            setTimeout(function () {
              window.print();
            }, 300);
          };
        </script>
      </body>
    </html>
  `;

  printWindow.document.open();
  printWindow.document.write(html);
  printWindow.document.close();
};