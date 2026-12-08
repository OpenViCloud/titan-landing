// What every section of the reference shares (titan-ops features/public-site/design.md#api-reference).

// A sentence in both languages.
export const t = (en, vi) => ({ en, vi });

export const API = 'https://api.openvicloud.com';

// Values the examples use for path parameters. They name nothing in anyone's account.
export const ids = {
  vmId: 'bb2f02a8-2d66-413f-accf-d4210af26bf7',
  snapshotId: '7c9e6679-7425-40de-944b-e07fc1f90ae7',
  keyAdditionId: '3f2504e0-4f89-41d3-9a0c-0305e82c3301',
  networkId: '980fdcdc-1893-4ff6-8d1d-afcac0434dae',
  ruleId: 'c4a7e2b1-5d93-4f0a-8c16-7b2e9d4a1f38',
  volumeId: '6a1f0c52-9d3e-4b7a-9c41-2f8e5d0b7a13',
  loadBalancerId: '5d8c1e94-3b27-4a6f-91d0-c7e2f4a8b053',
  sshKeyId: '9b2d7a10-5c1e-4b7a-8f2a-6d4e1c0b9a55',
  invoiceId: '5d1c7a42-9e0b-4f6a-b3d8-1a2c4e6f8b90',
  apiTokenId: 'c4a9e1f7-3b52-4d8e-a6c0-9f1b2d3e4a5c',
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
  networkId: t('The network.', 'Network.'),
  ruleId: t('A firewall rule of that network.', 'Một firewall rule của network đó.'),
  volumeId: t('The volume.', 'Volume.'),
  loadBalancerId: t('The load balancer.', 'Load balancer.'),
  sshKeyId: t('The saved SSH key.', 'SSH key đã lưu.'),
  invoiceId: t('The invoice.', 'Hoá đơn.'),
  apiTokenId: t('The API token.', 'Token API.'),
};
