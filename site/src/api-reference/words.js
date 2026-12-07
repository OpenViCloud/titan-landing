// What every section of the reference shares (titan-ops features/public-site/design.md#api-reference).

// A sentence in both languages.
export const t = (en, vi) => ({ en, vi });

export const API = 'https://api.openvicloud.com';

// Values the examples use for path parameters. They name nothing in anyone's account.
export const ids = {
  vmId: 'bb2f02a8-2d66-413f-accf-d4210af26bf7',
  snapshotId: '7c9e6679-7425-40de-944b-e07fc1f90ae7',
  keyAdditionId: '3f2504e0-4f89-41d3-9a0c-0305e82c3301',
};

// The words of the page itself.
export const ui = {
  en: {
    lang: 'en', title: 'API reference — OpenViCloud', description: 'The OpenViCloud HTTP API: parameters, errors, curl commands and sample answers.',
    skip: 'Skip to content', eyebrow: 'API reference · v1', heading: 'Run your cloud with', headingAccent: 'one HTTP API',
    nav: 'API reference', search: 'Search', searchLabel: 'Search the reference', parameters: 'Parameters', body: 'Request body',
    fields: 'Response fields', errors: 'Errors', http: 'HTTP', code: 'Code', when: 'When', required: 'required', orNull: 'or null',
    inPath: 'path', inQuery: 'query', inHeader: 'header', terminal: 'terminal', response: 'response', noBody: 'No body.',
    copy: 'Copy', copied: 'Copied', copyFailed: 'Select and copy', noMatch: 'Nothing matches.',
    switchTo: { lang: 'vi', href: '/vi/api-reference/', label: 'Tiếng Việt' },
  },
  vi: {
    lang: 'vi', title: 'API reference — OpenViCloud', description: 'HTTP API của OpenViCloud: tham số, lỗi, lệnh curl và câu trả lời mẫu.',
    skip: 'Tới nội dung', eyebrow: 'API reference · v1', heading: 'Điều khiển cloud của bạn bằng', headingAccent: 'một HTTP API',
    nav: 'API reference', search: 'Tìm kiếm', searchLabel: 'Tìm trong tài liệu API', parameters: 'Tham số', body: 'Body của request',
    fields: 'Field của câu trả lời', errors: 'Lỗi', http: 'HTTP', code: 'Mã', when: 'Khi nào', required: 'bắt buộc', orNull: 'hoặc null',
    inPath: 'đường dẫn', inQuery: 'query', inHeader: 'header', terminal: 'terminal', response: 'câu trả lời', noBody: 'Không có body.',
    copy: 'Sao chép', copied: 'Đã chép', copyFailed: 'Bôi đen rồi chép', noMatch: 'Không có mục nào khớp.',
    switchTo: { lang: 'en', href: '/api-reference/', label: 'English' },
  },
};

// An operation that takes this header lists the parameter and these errors without writing them itself.
export const idempotencyKey = t('A new value for each new resource. Send the same value to retry the same request.',
  'Mỗi tài nguyên mới một giá trị mới. Gửi lại đúng request đó thì dùng lại giá trị cũ.');

export const idempotencyErrors = [
  [400, 'IDEMPOTENCY_KEY_REQUIRED', t('The request has no <code>Idempotency-Key</code> header.', 'Request không có header <code>Idempotency-Key</code>.')],
  [409, 'IDEMPOTENCY_IN_PROGRESS', t('The first request with this key has no stored answer yet.', 'Request đầu tiên với key này chưa có câu trả lời được lưu.')],
  [422, 'IDEMPOTENCY_KEY_REUSED', t('The key was already used with a different body.', 'Key đã dùng cho một request có body khác.')],
];

export const pathNotes = {
  vmId: t('The VM.', 'VM.'),
  snapshotId: t('A snapshot of that VM.', 'Một snapshot của VM đó.'),
  keyAdditionId: t('The key addition.', 'Lần thêm key.'),
};
