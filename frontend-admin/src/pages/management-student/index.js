export { default as AllStudents } from './pages/AllStudents';
export { default as Students } from './pages/Students';
export { default as ParentsPage } from './pages/ParentsPage';
export { default as EnrollmentsPage } from './pages/EnrollmentsPage';

export { default as StudentPromotion } from './shared/StudentPromotion';
export { default as StudentTransfer } from './shared/StudentTransfer';
export { default as StudentDiscipline } from './shared/StudentDiscipline';
export { default as StudentCertificates } from './shared/StudentCertificates';
export { default as StudentDocuments } from './shared/StudentDocuments';
export { default as DeleteDiscipline } from './shared/DeleteDiscipline';
export { default as DeleteTransferStudent } from './shared/DeleteTransferStudent';
export { default as StudentAvatar } from './shared/StudentAvatar';
export { default as getStudentNames } from './shared/getStudentNames';
export * from './shared/studentAcademic';

export { default as InputStudent } from './modals/InputStudent';
export { default as EditStudent } from './modals/EditStudent';
export { default as DeleteStudent } from './modals/DeleteStudent';
// 👇 បន្ថែម Modal ថ្មីៗនៅទីនេះ
export { default as CreateCertificateModal } from './modals/CreateCertificateModal';

export * from './utils/defaults';
export * from './utils/studentHelpers';
export * from './utils/exportHelpers';