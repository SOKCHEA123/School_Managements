export * from './api';
export const buildDocumentFileName = (docData = {}) => {
  const title = (docData.certificate_type || 'document').trim();
  const personName = (docData.student_name || docData.classroom || '').trim();
  const safeName = [title, personName]
    .filter(Boolean)
    .join('_')
    .replace(/[\\/:*?"<>|]/g, '-');
  return `${safeName}.pdf`;
};

export const printOrExportPdf = (docData = {}) => {
  const previousTitle = document.title;
  const fileBaseName = buildDocumentFileName(docData).replace(/\.pdf$/i, '');
  document.title = fileBaseName;

  window.print();

  setTimeout(() => {
    document.title = previousTitle;
  }, 500);
};