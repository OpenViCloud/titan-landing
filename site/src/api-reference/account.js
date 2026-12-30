// SSH keys, the catalog, billing and the wallet, the account, API tokens and the terms. Each sentence must match the code
// on main of OpenViCloud/titan-control-plane (titan-ops features/public-site/design.md#docs-scope).
import { API, ids, t } from './words.js';

const SSH_KEY = ids.sshKeyId;
const INVOICE = ids.invoiceId;
const API_TOKEN = ids.apiTokenId;
const TENANT = '2e7a91c4-6b0d-4f3e-9a15-8c4d2b7e6f01';
const PUBLIC_KEY = 'ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIFPdoPd2abNlxSn6sGKvENP0PP8ZTS5sqRuNtbllvukg you@laptop';

const error = (status, code, title) => [String(status), { status, title, code }];

const sshKey = {
  id: SSH_KEY, name: 'laptop', type: 'ssh-ed25519', fingerprint: 'SHA256:GIZ2Eaa/0f3nvF//xZ5DowcGQPj8iMvzp4kdAehKfWc',
  createdAt: '2026-12-05T09:58:11.204517+00:00',
};

export const sshKeys = {
  id: 'ssh-keys',
  title: t('SSH keys', 'SSH key'),
  ops: [
    {
      id: 'ssh-key-object',
      title: t('The SSH key object', 'Object SSH key'),
      object: 'GET /v1/tenant/ssh-keys',
      intro: t(
        '<p>A public key saved in your account. The key text itself is not returned.</p>',
        '<p>Một public key đã lưu trong tài khoản của bạn. Nội dung key không được trả về.</p>',
      ),
      fields: {
        id: t('The key id.', 'Id của key.'),
        name: t('Unique among your saved keys.', 'Không trùng giữa các key bạn đã lưu.'),
        type: t('The key type, for example <code>ssh-ed25519</code>.', 'Loại key, ví dụ <code>ssh-ed25519</code>.'),
        fingerprint: t('<code>SHA256:…</code>, the value <code>ssh-keygen -lf</code> prints.', '<code>SHA256:…</code>, đúng giá trị <code>ssh-keygen -lf</code> in ra.'),
        createdAt: t('When the key was saved.', 'Lúc key được lưu.'),
      },
      example: sshKey,
    },
    {
      id: 'list-ssh-keys', method: 'GET', path: '/v1/tenant/ssh-keys',
      title: t('List SSH keys', 'Liệt kê SSH key'),
      intro: t(
        '<p>Returns your saved keys as an array of <a href="#ssh-key-object">SSH key objects</a>, oldest first.</p>',
        '<p>Trả về các key đã lưu dưới dạng mảng <a href="#ssh-key-object">object SSH key</a>, cũ nhất trước.</p>',
      ),
      responses: [['200', [sshKey]]],
    },
    {
      id: 'create-ssh-key', method: 'POST', path: '/v1/tenant/ssh-keys',
      title: t('Save an SSH key', 'Lưu SSH key'),
      intro: t(
        '<p>Saves a public key, so that you can pick it when you create a VM or add it to a running one.</p>',
        '<p>Lưu một public key, để bạn chọn nó khi tạo VM hoặc thêm vào VM đang chạy.</p>',
      ),
      body: {
        name: t('1 to 64 characters. Unique among your saved keys.', 'Từ 1 đến 64 ký tự. Không trùng giữa các key bạn đã lưu.'),
        publicKey: t(
          'One public key line, such as the content of <code>~/.ssh/id_ed25519.pub</code>. Accepted: <code>ssh-ed25519</code>, <code>ecdsa-sha2-nistp256</code>, <code>ecdsa-sha2-nistp384</code>, <code>ecdsa-sha2-nistp521</code>, and <code>ssh-rsa</code> from 2048 to 16384 bits. The comment at the end is not kept.',
          'Một dòng public key, ví dụ nội dung file <code>~/.ssh/id_ed25519.pub</code>. Chấp nhận: <code>ssh-ed25519</code>, <code>ecdsa-sha2-nistp256</code>, <code>ecdsa-sha2-nistp384</code>, <code>ecdsa-sha2-nistp521</code>, và <code>ssh-rsa</code> từ 2048 đến 16384 bit. Phần ghi chú ở cuối dòng không được giữ.',
        ),
      },
      // The validator requires them; the contract does not mark them.
      alsoRequired: ['name', 'publicKey'],
      errors: [
        [400, 'VALIDATION_ERROR', t('The name or the key is not valid. <code>title</code> says why.', 'Tên hoặc key không hợp lệ. <code>title</code> nói lý do.')],
        [409, 'SSH_KEY_EXISTS', t('This key is already saved.', 'Key này đã được lưu.')],
        [409, 'SSH_KEY_NAME_TAKEN', t('You already have a key with this name.', 'Bạn đã có một key khác cùng tên.')],
        [422, 'SSH_KEY_QUOTA_EXCEEDED', t('You already have as many keys as allowed (<a href="/docs/concepts/quotas/">account limits</a>).', 'Bạn đã có đủ số key được phép (<a href="/vi/docs/concepts/quotas/">giới hạn tài khoản</a>).')],
      ],
      request: { body: { name: 'laptop', publicKey: PUBLIC_KEY } },
      responses: [['201', { id: SSH_KEY }], error(409, 'SSH_KEY_NAME_TAKEN', "An SSH key named 'laptop' already exists.")],
    },
    {
      id: 'delete-ssh-key', method: 'DELETE', path: '/v1/tenant/ssh-keys/{sshKeyId}',
      title: t('Delete an SSH key', 'Xoá SSH key'),
      intro: t(
        '<p>Deletes a saved key at once. A VM that already has the key keeps it.</p>',
        '<p>Xoá ngay một key đã lưu. VM đã có key đó vẫn giữ nó.</p>',
      ),
      errors: [[404, 'SSH_KEY_NOT_FOUND', t('No such key in your account. Deleting the same key twice gives this too.', 'Tài khoản của bạn không có key đó. Xoá cùng một key lần thứ hai cũng nhận mã này.')]],
      responses: [['204', null], error(404, 'SSH_KEY_NOT_FOUND', `SSH key '${SSH_KEY}' not found.`)],
    },
  ],
};

export const catalog = {
  id: 'catalog',
  title: t('Catalog', 'Danh mục'),
  ops: [
    {
      id: 'list-clusters', method: 'GET', path: '/v1/clusters', anonymous: true,
      title: t('List clusters', 'Liệt kê cluster'),
      intro: t(
        '<p>The clusters you can create resources in. No token is needed.</p>',
        '<p>Các cluster bạn có thể tạo tài nguyên. Không cần token.</p>',
      ),
      fields: {
        id: t('Send it as <code>clusterId</code>.', 'Gửi giá trị này làm <code>clusterId</code>.'),
        name: t('The name to show to people.', 'Tên để hiển thị.'),
      },
      responses: [['200', [{ id: 'singapore01', name: 'Singapore 01' }]]],
    },
    {
      id: 'list-vm-offerings', method: 'GET', path: '/v1/vm-offerings', anonymous: true,
      title: t('List VM sizes', 'Liệt kê cỡ máy'),
      intro: t(
        '<p>The VM sizes and their hourly prices, smallest first. No token is needed.</p>',
        '<p>Các cỡ máy và giá theo giờ, từ nhỏ đến lớn. Không cần token.</p>',
      ),
      fields: {
        id: t('Send it as <code>vmOfferingId</code> when you create a VM.', 'Gửi giá trị này làm <code>vmOfferingId</code> khi tạo VM.'),
        vcpu: t('Number of vCPUs.', 'Số vCPU.'),
        memoryMb: t('Memory in MiB.', 'Bộ nhớ, tính bằng MiB.'),
        pricePerHour: t('Price of one hour, in VND.', 'Giá một giờ, bằng VND.'),
      },
      responses: [['200', [
        { id: 's', name: 'Small', vcpu: 1, memoryMb: 2048, pricePerHour: 170 },
        { id: 'm', name: 'Medium', vcpu: 2, memoryMb: 4096, pricePerHour: 320 },
        { id: 'l', name: 'Large', vcpu: 4, memoryMb: 8192, pricePerHour: 640 },
        { id: 'xl', name: 'Extra Large', vcpu: 8, memoryMb: 16384, pricePerHour: 1280 },
      ]]],
    },
    {
      id: 'list-volume-offerings', method: 'GET', path: '/v1/volume-offerings', anonymous: true,
      title: t('List volume types', 'Liệt kê loại volume'),
      intro: t(
        '<p>The volume types and their prices. No token is needed.</p>',
        '<p>Các loại volume và giá. Không cần token.</p>',
      ),
      fields: {
        id: t('Send it as <code>volumeOfferingId</code> when you create a volume.', 'Gửi giá trị này làm <code>volumeOfferingId</code> khi tạo volume.'),
        pricePerGbPerHour: t('Price of 1 GiB for one hour, in VND.', 'Giá 1 GiB trong một giờ, bằng VND.'),
      },
      responses: [['200', [{ id: 'standard', name: 'Standard', pricePerGbPerHour: 2 }]]],
    },
    {
      id: 'list-templates', method: 'GET', path: '/v1/templates',
      title: t('List templates', 'Liệt kê template'),
      intro: t(
        '<p>The operating systems you can create a VM from, ordered by name. This list needs a token; the lists of clusters, VM sizes and volume types do not.</p>',
        '<p>Các hệ điều hành bạn có thể dùng để tạo VM, xếp theo tên. Khác với danh sách cluster, cỡ máy và loại volume, danh sách này cần token.</p>',
      ),
      params: { clusterId: t('Only the templates ready in this cluster. Without it: the templates ready in at least one cluster.', 'Chỉ lấy template đã sẵn sàng ở cluster này. Không gửi: template đã sẵn sàng ở ít nhất một cluster.') },
      fields: {
        id: t('Send it as <code>templateId</code> when you create a VM.', 'Gửi giá trị này làm <code>templateId</code> khi tạo VM.'),
        os: t('The operating system image, for example <code>ubuntu/22.04</code>.', 'Image hệ điều hành, ví dụ <code>ubuntu/22.04</code>.'),
        diskGb: t(
          'A disk size noted on the template, or <code>null</code>. Creating a VM does not apply it: to size the root disk, send <code>diskSizeGb</code> in <a href="#create-vm">Create a VM</a>.',
          'Cỡ đĩa ghi trên template, hoặc <code>null</code>. Tạo VM không áp dụng số này: muốn chọn cỡ đĩa gốc, gửi <code>diskSizeGb</code> khi <a href="#create-vm">tạo VM</a>.',
        ),
      },
      errors: [[404, 'CLUSTER_NOT_FOUND', t('No cluster has that <code>clusterId</code>.', 'Không có cluster nào mang <code>clusterId</code> đó.')]],
      request: { query: { clusterId: 'singapore01' } },
      responses: [['200', [{ id: '0a5e0000-0000-4000-8000-000000000002', name: 'Ubuntu-22.04-Standard', description: 'Ubuntu 22.04 LTS general purpose', os: 'ubuntu/22.04', diskGb: 25 }]]],
    },
    {
      id: 'list-os-images', method: 'GET', path: '/v1/os-images', anonymous: true,
      title: t('List OS images', 'Liệt kê OS image'),
      intro: t(
        '<p>The VM images held by the first cluster of <a href="#list-clusters">List clusters</a>, read from that cluster when you call. No token is needed.</p><p>You do not need this to create a VM: a VM is created from a <a href="#list-templates">template</a>.</p>',
        '<p>Các image máy ảo đang có ở cluster đầu tiên trong <a href="#list-clusters">danh sách cluster</a>, đọc trực tiếp từ cluster đó khi bạn gọi. Không cần token.</p><p>Tạo VM không cần tới danh sách này: VM được tạo từ <a href="#list-templates">template</a>.</p>',
      ),
      fields: {
        id: t('The fingerprint of the image.', 'Fingerprint của image.'),
        name: t('The description of the image, or its fingerprint when it has none.', 'Mô tả của image, hoặc fingerprint nếu image không có mô tả.'),
        sizeGb: t('Size of the image in GiB, rounded up.', 'Cỡ image tính bằng GiB, làm tròn lên.'),
      },
      errors: [
        [503, 'CLUSTER_UNREACHABLE', t('The cluster could not be reached. Try again later.', 'Không kết nối được tới cluster. Thử lại sau.')],
        [503, 'CLUSTER_ERROR', t('The cluster answered with an error. Try again later.', 'Cluster trả về lỗi. Thử lại sau.')],
        [503, 'CLUSTER_UNTRUSTED', t('The cluster refused the connection of OpenViCloud. This is a fault on our side.', 'Cluster từ chối kết nối của OpenViCloud. Đây là lỗi phía chúng tôi.')],
        [503, 'CLUSTER_FINGERPRINT_MISMATCH', t('The certificate of the cluster is not the expected one. This is a fault on our side.', 'Chứng chỉ của cluster không đúng như mong đợi. Đây là lỗi phía chúng tôi.')],
      ],
      responses: [
        ['200', [{ id: 'dd1077fee7eb8a0d0f788d84247a3e031af35dae2a2c3f17bc30bc1ea2ae9628', name: 'Ubuntu-22.04-Standard', sizeGb: 1 }]],
        error(503, 'CLUSTER_UNREACHABLE', "Cluster 'singapore01' is not available (CLUSTER_UNREACHABLE)."),
      ],
    },
  ],
};

const invoiceRead = 'GET /v1/tenant/billing/invoices/{invoiceId}';
const invoiceRow = {
  id: INVOICE, tenantId: TENANT, periodYear: 2026, periodMonth: 11, status: 'New',
  issuedAt: '2026-12-01T02:00:03.512846+00:00', dueAt: '2026-12-08T02:00:03.512846+00:00', paidAt: null, paidBy: null,
  total: 152640, currency: 'VND', paymentState: null,
};
const invoice = {
  ...invoiceRow,
  items: [
    { resourceType: 'COMPUTE', resourceId: '1f6c2b8e-4a73-4d19-9c5e-7b0a3d2f8e64', resourceName: 'web-1', amount: 122400, currency: 'VND' },
    { resourceType: 'DISK', resourceId: '8a3e5d17-2c9b-4f60-b1a4-6e7d0c5f9a28', resourceName: 'data-1', amount: 28800, currency: 'VND' },
    { resourceType: 'SNAPSHOT', resourceId: '4b9d0e62-7f15-4a8c-9e3b-2d6c1a5f7b09', resourceName: 'before-upgrade', amount: 1440, currency: 'VND' },
  ],
};
const invoiceNotFound = [404, 'INVOICE_NOT_FOUND', t('The invoice does not exist or is not in your account.', 'Hoá đơn không tồn tại hoặc không thuộc tài khoản của bạn.')];
const currencyNote = t('<code>VND</code>.', '<code>VND</code>.');

export const billing = {
  id: 'billing',
  title: t('Billing and wallet', 'Thanh toán và ví'),
  ops: [
    {
      id: 'billing-summary', method: 'GET', path: '/v1/tenant/billing/summary',
      title: t('Get the cost of a month', 'Xem chi phí một tháng'),
      intro: t(
        '<p>The cost of your account in one month, in VND, from the usage recorded so far. Months are counted in UTC.</p>',
        '<p>Chi phí của tài khoản trong một tháng, bằng VND, tính từ mức dùng đã ghi nhận tới lúc này. Tháng tính theo UTC.</p>',
      ),
      extraQuery: { month: { type: 'string', note: t('<code>YYYY-MM</code>. Default: the current month. Detailed usage is kept for 90 days.', '<code>YYYY-MM</code>. Mặc định: tháng hiện tại. Số liệu chi tiết được giữ 90 ngày.') } },
      fields: {
        month: t('<code>YYYY-MM</code>, in UTC.', '<code>YYYY-MM</code>, theo UTC.'),
        totalCost: t('<code>computeCost</code> + <code>storageCost</code> + <code>functionCost</code>. It can have decimals. An invoice rounds each of its lines to whole VND.', '<code>computeCost</code> + <code>storageCost</code> + <code>functionCost</code>. Có thể có số lẻ. Hoá đơn làm tròn mỗi dòng thành VND nguyên.'),
        currency: currencyNote,
        computeCost: t('Cost of VMs.', 'Chi phí VM.'),
        storageCost: t('Cost of volumes and snapshots.', 'Chi phí volume và snapshot.'),
        functionCost: t('Cost of functions.', 'Chi phí function.'),
        perVm: t('One line for each VM with compute cost in the month, highest first.', 'Mỗi VM có chi phí compute trong tháng một dòng, cao nhất trước.'),
        'perVm[].vmName': t('The name recorded with the usage.', 'Tên được ghi cùng mức dùng.'),
        'perVm[].totalCost': t('Compute cost of this VM. Volumes and snapshots are not included.', 'Chi phí compute của VM này. Không gồm volume và snapshot.'),
        perFunction: t('Cost by function.', 'Chi phí theo function.'),
      },
      errors: [
        [400, 'VALIDATION_ERROR', t('<code>month</code> is not <code>YYYY-MM</code>.', '<code>month</code> không đúng dạng <code>YYYY-MM</code>.')],
        [422, 'USAGE_PERIOD_EXPIRED', t('The first day of that month is more than 90 days ago. Read the invoice instead.', 'Ngày đầu tháng đó đã quá 90 ngày. Hãy xem hoá đơn.')],
      ],
      request: { query: { month: '2026-12' } },
      responses: [['200', {
        month: '2026-12', totalCost: 70, currency: 'VND', computeCost: 56.6666666666, storageCost: 13.3333333334, functionCost: 0,
        perVm: [{ vmId: ids.vmId, vmName: 'api-demo', totalCost: 56.6666666666 }],
        perFunction: [],
      }]],
    },
    {
      id: 'invoice-object',
      title: t('The invoice object', 'Object hoá đơn'),
      object: invoiceRead,
      intro: t(
        '<p>An invoice holds the usage of one month, counted in UTC. It is issued on the 1st of the next month, for a month with recorded usage, and its amounts do not change afterwards. See <a href="/docs/guides/billing/">Invoices and paying from the wallet</a>.</p>',
        '<p>Hoá đơn gồm mức dùng của một tháng, tính theo UTC. Nó được phát hành vào ngày 1 của tháng sau, cho tháng có ghi nhận mức dùng, và số tiền không đổi về sau. Xem <a href="/vi/docs/guides/billing/">Hoá đơn và trả tiền từ ví</a>.</p>',
      ),
      fields: {
        id: t('The invoice id.', 'Id của hoá đơn.'),
        tenantId: t('Your account.', 'Tài khoản của bạn.'),
        periodYear: t('Year of the billed month.', 'Năm của tháng được tính phí.'),
        periodMonth: t('The billed month, 1 to 12.', 'Tháng được tính phí, từ 1 đến 12.'),
        status: t(
          '<code>New</code>: not paid, not past <code>dueAt</code>. <code>Overdue</code>: not paid and past <code>dueAt</code>. <code>Settled</code>: paid from the wallet. <code>Paid</code>: paid outside the wallet, or the total is 0.',
          '<code>New</code>: chưa trả, chưa quá <code>dueAt</code>. <code>Overdue</code>: chưa trả và đã quá <code>dueAt</code>. <code>Settled</code>: đã trả bằng ví. <code>Paid</code>: đã thanh toán ngoài ví, hoặc tổng bằng 0.',
        ),
        issuedAt: t('When the invoice was issued.', 'Lúc hoá đơn được phát hành.'),
        dueAt: t('7 days after <code>issuedAt</code>.', '7 ngày sau <code>issuedAt</code>.'),
        paidAt: t('When it was paid.', 'Lúc hoá đơn được trả.'),
        paidBy: t(
          '<code>wallet</code> when paid from the wallet, <code>system</code> when the total is 0, <code>admin</code> when OpenViCloud recorded the payment.',
          '<code>wallet</code> khi trả bằng ví, <code>system</code> khi tổng bằng 0, <code>admin</code> khi OpenViCloud đã ghi nhận khoản thanh toán.',
        ),
        total: t('The sum of the lines, in whole VND.', 'Tổng các dòng, VND nguyên.'),
        currency: currencyNote,
        items: t('One line for each resource billed. The <a href="#list-invoices">list</a> does not carry them.', 'Mỗi tài nguyên được tính phí một dòng. <a href="#list-invoices">Danh sách</a> không kèm các dòng này.'),
        'items[].resourceType': t('<code>COMPUTE</code> (VM), <code>DISK</code> (volume), <code>SNAPSHOT</code> or <code>FUNCTION</code>.', '<code>COMPUTE</code> (VM), <code>DISK</code> (volume), <code>SNAPSHOT</code> hoặc <code>FUNCTION</code>.'),
        'items[].resourceName': t('The name recorded with the usage.', 'Tên được ghi cùng mức dùng.'),
        'items[].amount': t('Whole VND.', 'VND nguyên.'),
        paymentState: t(
          'Where a payment from the wallet stands. <code>null</code>: none was asked. <code>Processing</code>: accepted, the money has not moved yet. <code>Settled</code>: done. <code>Failed</code>: it did not happen, and you can pay again.',
          'Tình trạng của lần trả từ ví. <code>null</code>: chưa có yêu cầu trả. <code>Processing</code>: đã nhận, tiền chưa bị trừ. <code>Settled</code>: đã xong. <code>Failed</code>: không thành công, bạn có thể trả lại.',
        ),
      },
      example: invoice,
    },
    {
      id: 'list-invoices', method: 'GET', path: '/v1/tenant/billing/invoices',
      title: t('List invoices', 'Liệt kê hoá đơn'),
      intro: t(
        '<p>Your invoices, newest first, with the fields of the <a href="#invoice-object">invoice object</a> except <code>items</code>.</p>',
        '<p>Các hoá đơn của bạn, mới nhất trước, gồm các field của <a href="#invoice-object">object hoá đơn</a> trừ <code>items</code>.</p>',
      ),
      responses: [['200', [invoiceRow]]],
    },
    {
      id: 'get-invoice', method: 'GET', path: '/v1/tenant/billing/invoices/{invoiceId}',
      title: t('Get an invoice', 'Xem một hoá đơn'),
      intro: t(
        '<p>Returns one <a href="#invoice-object">invoice object</a> with its lines.</p>',
        '<p>Trả về một <a href="#invoice-object">object hoá đơn</a> kèm các dòng của nó.</p>',
      ),
      errors: [invoiceNotFound],
      responses: [['200', invoice], error(404, 'INVOICE_NOT_FOUND', `Invoice ${INVOICE} not found.`)],
    },
    {
      id: 'pay-invoice', method: 'POST', path: '/v1/tenant/billing/invoices/{invoiceId}/pay',
      title: t('Pay an invoice from the wallet', 'Trả hoá đơn từ ví'),
      intro: t(
        '<p>Pays the whole invoice from your wallet. There is no body and no partial payment.</p><p><code>202</code> means the payment is accepted, not done. <a href="#get-invoice">Read the invoice</a> until <code>paymentState</code> leaves <code>Processing</code>.</p><p>Paying an invoice that is already being paid from the wallet, or is already <code>Settled</code>, answers <code>202</code> and takes nothing more.</p>',
        '<p>Trả trọn hoá đơn bằng ví. Không có body và không trả một phần.</p><p><code>202</code> nghĩa là yêu cầu trả đã được nhận, chưa xong. <a href="#get-invoice">Đọc lại hoá đơn</a> cho tới khi <code>paymentState</code> rời <code>Processing</code>.</p><p>Trả một hoá đơn đang được trả bằng ví, hoặc đã <code>Settled</code>, vẫn nhận <code>202</code> và không bị trừ thêm.</p>',
      ),
      errors: [
        invoiceNotFound,
        [409, 'INVOICE_PAYMENT_CONFLICT', t('The payment could not start and nothing was charged. Read the invoice before you try again.', 'Không bắt đầu được việc trả và không bị trừ tiền. Đọc lại hoá đơn trước khi thử lại.')],
        [422, 'INVOICE_INVALID_STATE', t('The invoice is <code>Paid</code>, so there is nothing to pay from the wallet.', 'Hoá đơn đã <code>Paid</code>, không còn gì để trả bằng ví.')],
        [422, 'INVOICE_WALLET_INSUFFICIENT', t('The balance is less than the total. Nothing is taken; <code>title</code> says how much is missing.', 'Số dư nhỏ hơn tổng hoá đơn. Không bị trừ đồng nào; <code>title</code> nói còn thiếu bao nhiêu.')],
      ],
      responses: [['202', null], error(422, 'INVOICE_WALLET_INSUFFICIENT', `Wallet is short by 52640 VND for invoice ${INVOICE} (total 152640 VND).`)],
    },
    {
      id: 'get-wallet', method: 'GET', path: '/v1/tenant/wallet',
      title: t('Get the wallet balance', 'Xem số dư ví'),
      intro: t(
        '<p>The balance of your wallet now. Money leaves it only when an invoice is paid from it: issuing an invoice takes nothing.</p>',
        '<p>Số dư hiện tại của ví. Tiền chỉ rời ví khi một hoá đơn được trả bằng ví: phát hành hoá đơn không trừ gì.</p>',
      ),
      fields: {
        balance: t('Whole VND.', 'VND nguyên.'),
        currency: currencyNote,
      },
      responses: [['200', { balance: 847640, currency: 'VND' }]],
    },
    {
      id: 'get-wallet-statement', method: 'GET', path: '/v1/tenant/wallet/statement',
      title: t('Get the wallet statement', 'Xem sao kê ví'),
      intro: t(
        '<p>The whole history of your wallet in one answer, oldest first, with the balance after each movement.</p>',
        '<p>Toàn bộ lịch sử ví trong một câu trả lời, cũ nhất trước, kèm số dư sau mỗi giao dịch.</p>',
      ),
      fields: {
        openingBalance: t('<code>0</code>: the statement starts from the beginning.', '<code>0</code>: sao kê bắt đầu từ đầu.'),
        closingBalance: t('The balance after the last line, or <code>0</code> when there is no line.', 'Số dư sau dòng cuối, hoặc <code>0</code> khi không có dòng nào.'),
        currency: currencyNote,
        'lines[].at': t('When the movement was recorded.', 'Lúc giao dịch được ghi.'),
        'lines[].type': t(
          '<code>TopUp</code>: money added. <code>Promo</code>: credit given by OpenViCloud. <code>Spend</code>: an invoice paid.',
          '<code>TopUp</code>: tiền nạp vào. <code>Promo</code>: tiền OpenViCloud tặng. <code>Spend</code>: trả một hoá đơn.',
        ),
        'lines[].amount': t('Positive for money coming in, negative for <code>Spend</code>.', 'Số dương khi tiền vào, số âm với <code>Spend</code>.'),
        'lines[].runningBalance': t('The balance right after this movement.', 'Số dư ngay sau giao dịch này.'),
      },
      responses: [['200', {
        openingBalance: 0, closingBalance: 847640, currency: 'VND',
        lines: [
          { at: '2026-10-20T08:14:52.118304+00:00', type: 'Promo', amount: 900000, runningBalance: 900000 },
          { at: '2026-11-02T03:27:09.640271+00:00', type: 'Spend', amount: -52360, runningBalance: 847640 },
        ],
      }]],
    },
  ],
};

export const tenantAccount = {
  id: 'account',
  title: t('Account', 'Tài khoản'),
  ops: [
    {
      id: 'get-account', method: 'GET', path: '/v1/tenant',
      title: t('Get your account', 'Xem tài khoản'),
      intro: t(
        '<p>Your account, with its status and some of its limits. More of them are on <a href="/docs/concepts/quotas/">account limits</a>.</p>',
        '<p>Tài khoản của bạn, kèm trạng thái và một số giới hạn. Các giới hạn khác có ở trang <a href="/vi/docs/concepts/quotas/">giới hạn tài khoản</a>.</p>',
      ),
      fields: {
        id: t('The account id. The portal calls it <b>Tenant ID</b>.', 'Id của tài khoản. Portal gọi là <b>Mã tenant</b>.'),
        name: t('Taken from your sign-in when the account was made.', 'Lấy từ thông tin đăng nhập lúc tài khoản được tạo.'),
        status: t(
          '<code>PendingApproval</code>: waiting for approval, you can read but not change. <code>Active</code>: approved. <code>Suspended</code>: you can read but not change.',
          '<code>PendingApproval</code>: đang chờ duyệt, bạn đọc được nhưng chưa thay đổi được gì. <code>Active</code>: đã được duyệt. <code>Suspended</code>: bạn đọc được nhưng không thay đổi được gì.',
        ),
        maxVms: t('How many VMs you can have.', 'Số VM tối đa.'),
        maxNetworks: t('How many networks you can have.', 'Số network tối đa.'),
        maxVolumes: t('How many volumes you can have.', 'Số volume tối đa.'),
        maxPublicIpv6: t('How many networks with public IPv6 you can have.', 'Số network bật IPv6 công khai tối đa.'),
        createdAt: t('When the account was made.', 'Lúc tài khoản được tạo.'),
        debtCeiling: t('A reference figure in VND that OpenViCloud reads when it closes a month. It blocks nothing.', 'Một con số tham chiếu bằng VND mà OpenViCloud xem khi chốt tháng. Nó không chặn thao tác nào.'),
      },
      responses: [['200', {
        id: TENANT, name: 'you@example.com', status: 'Active', maxVms: 10, maxNetworks: 2, createdAt: '2026-10-20T08:02:31.447190+00:00',
        debtCeiling: 500000, maxVolumes: 10, maxPublicIpv6: 10,
      }]],
    },
    {
      id: 'list-members', method: 'GET', path: '/v1/tenant/members',
      title: t('List members', 'Liệt kê thành viên'),
      intro: t(
        '<p>The members of your account. Today an account has one member, the person who signed up; no operation adds or removes members.</p>',
        '<p>Các thành viên của tài khoản. Hiện một tài khoản có một thành viên là người đã đăng ký; chưa có operation nào thêm hay bớt thành viên.</p>',
      ),
      fields: {
        id: t('The member id.', 'Id của thành viên.'),
        keycloakUserId: t('The user id in the sign-in system.', 'Id người dùng trong hệ thống đăng nhập.'),
        joinedAt: t('When the person joined the account.', 'Lúc người đó vào tài khoản.'),
      },
      responses: [['200', [{ id: '6d2f8b41-0a9c-4e73-8f15-3b7e9c2a4d60', keycloakUserId: 'a1c4e7f2-5b38-4d9a-b06e-2f8d1c3a7e95', joinedAt: '2026-10-20T08:02:31.447512+00:00' }]]],
    },
    {
      id: 'list-activity', method: 'GET', path: '/v1/tenant/activity',
      title: t('List recent activity', 'Liệt kê hoạt động gần đây'),
      intro: t(
        '<p>Recent events of your account, newest first: what was asked, and what came of it.</p>',
        '<p>Các sự kiện gần đây của tài khoản, mới nhất trước: yêu cầu nào đã được gửi, và kết quả ra sao.</p>',
      ),
      extraQuery: { limit: { type: 'integer', note: t('How many events. Default 20. At most 50; a larger number gives 50.', 'Số sự kiện. Mặc định 20. Tối đa 50; số lớn hơn vẫn trả 50.') } },
      fields: {
        action: t('For example <code>vm.create_requested</code> for a request and <code>vm.created</code> for its result.', 'Ví dụ <code>vm.create_requested</code> cho một yêu cầu và <code>vm.created</code> cho kết quả của nó.'),
        resourceType: t('For example <code>vm</code>, <code>network</code> or <code>ssh_key</code>.', 'Ví dụ <code>vm</code>, <code>network</code> hoặc <code>ssh_key</code>.'),
        resourceName: t('The name at the time of the event.', 'Tên tại thời điểm xảy ra sự kiện.'),
        createdAt: t('When the event was recorded.', 'Lúc sự kiện được ghi.'),
      },
      request: { query: { limit: '2' } },
      responses: [['200', [
        { id: 'e3b7a905-1c4d-4f28-96ae-5d0c8f2b7a13', action: 'ssh_key.created', resourceType: 'ssh_key', resourceName: 'laptop', createdAt: '2026-12-05T09:58:11.204903+00:00' },
        { id: '90f4c2d6-8a1e-4b57-a3c9-7e2d0b6f1c84', action: 'ssh_key.create_requested', resourceType: 'ssh_key', resourceName: 'laptop', createdAt: '2026-12-05T09:58:11.204688+00:00' },
      ]]],
    },
  ],
};

const apiToken = { id: API_TOKEN, name: 'ci-deploy', prefix: 'ovc_Qm7x', createdAt: '2026-12-05T09:40:02.771935+00:00', expiresAt: '2027-03-05T09:40:02.771935+00:00' };

const createTokenCurl = `TOKEN="ovc_$(openssl rand -base64 32 | tr '+/' '-_' | tr -d '=')"
KEY=$(uuidgen)

curl -X POST "${API}/v1/tenant/api-tokens" \\
  -H "Authorization: Bearer $OPENVICLOUD_TOKEN" \\
  -H "Idempotency-Key: $KEY" \\
  -H "Content-Type: application/json" \\
  -d "{\\"name\\": \\"ci-deploy\\", \\"token\\": \\"$TOKEN\\", \\"expiresInDays\\": 90}"

# Store $TOKEN now: the API does not return it.`;

export const apiTokens = {
  id: 'api-tokens',
  title: t('API tokens', 'Token API'),
  ops: [
    {
      id: 'api-token-object',
      title: t('The API token object', 'Object token API'),
      object: 'GET /v1/tenant/api-tokens',
      intro: t(
        '<p>What OpenViCloud shows of a token. The token itself is not returned: only a hash of it is kept. See <a href="/docs/guides/api-tokens/">API tokens</a>.</p>',
        '<p>Những gì OpenViCloud cho xem về một token. Bản thân token không được trả về: hệ thống chỉ giữ một hash của nó. Xem <a href="/vi/docs/guides/api-tokens/">Token API</a>.</p>',
      ),
      fields: {
        id: t('The id of the record, used to delete the token.', 'Id của bản ghi, dùng để xoá token.'),
        name: t('Unique among your tokens.', 'Không trùng giữa các token của bạn.'),
        prefix: t('The first 8 characters of the token, to tell tokens apart.', '8 ký tự đầu của token, để phân biệt các token.'),
        createdAt: t('When the token was created.', 'Lúc token được tạo.'),
        expiresAt: t('When it stops working. <code>null</code>: it does not expire.', 'Lúc token hết hiệu lực. <code>null</code>: không hết hạn.'),
      },
      example: apiToken,
    },
    {
      id: 'list-api-tokens', method: 'GET', path: '/v1/tenant/api-tokens',
      title: t('List API tokens', 'Liệt kê token API'),
      intro: t(
        '<p>Your tokens as an array of <a href="#api-token-object">API token objects</a>, oldest first. Expired tokens stay in the list until you delete them.</p>',
        '<p>Các token của bạn dưới dạng mảng <a href="#api-token-object">object token API</a>, cũ nhất trước. Token hết hạn vẫn nằm trong danh sách cho tới khi bạn xoá.</p>',
      ),
      responses: [['200', [apiToken]]],
    },
    {
      id: 'create-api-token', method: 'POST', path: '/v1/tenant/api-tokens',
      title: t('Create an API token', 'Tạo token API'),
      intro: t(
        '<p>You generate the token yourself and register it here. Keep your copy: the API does not return it. A request with the token acts as you in your account, so protect it like a password.</p><p>To retry, send the same <code>Idempotency-Key</code> with the same token.</p>',
        '<p>Bạn tự sinh token rồi đăng ký nó ở đây. Hãy giữ bản của bạn: API không trả lại token. Request mang token thay mặt bạn trong tài khoản, nên hãy giữ nó như mật khẩu.</p><p>Khi gửi lại, dùng cùng <code>Idempotency-Key</code> và cùng token.</p>',
      ),
      body: {
        name: t('1 to 64 characters. Unique among your tokens.', 'Từ 1 đến 64 ký tự. Không trùng giữa các token của bạn.'),
        token: t('<code>ovc_</code> followed by 43 base64url characters that you generate.', '<code>ovc_</code> theo sau là 43 ký tự base64url do bạn sinh.'),
        expiresInDays: t('<code>30</code>, <code>90</code> or <code>365</code>. Leave it out, or send <code>null</code>, for a token that does not expire.', '<code>30</code>, <code>90</code> hoặc <code>365</code>. Không gửi, hoặc gửi <code>null</code>, để token không hết hạn.'),
      },
      // The validator requires them; the contract does not mark them.
      alsoRequired: ['name', 'token'],
      errors: [
        [400, 'VALIDATION_ERROR', t('The name, the token or the lifetime is not valid.', 'Tên, token hoặc thời hạn không hợp lệ.')],
        [409, 'API_TOKEN_NAME_TAKEN', t('You already have a token with this name.', 'Bạn đã có một token khác cùng tên.')],
        [409, 'API_TOKEN_EXISTS', t('This token value is already registered. Generate a new one.', 'Giá trị token này đã được đăng ký. Hãy sinh token mới.')],
        [422, 'API_TOKEN_QUOTA_EXCEEDED', t('You already have 20 tokens. Expired ones count until you delete them.', 'Bạn đã có 20 token. Token hết hạn vẫn được tính cho tới khi bạn xoá.')],
      ],
      request: { curl: createTokenCurl },
      responses: [['201', { apiTokenId: API_TOKEN }], error(422, 'API_TOKEN_QUOTA_EXCEEDED', 'API token limit reached (max 20).')],
    },
    {
      id: 'delete-api-token', method: 'DELETE', path: '/v1/tenant/api-tokens/{apiTokenId}',
      title: t('Delete an API token', 'Xoá token API'),
      intro: t(
        '<p>The token stops working at once: the next request that carries it gets <code>401</code>. This also applies to the token you send this request with.</p>',
        '<p>Token mất hiệu lực ngay: request kế tiếp mang nó nhận <code>401</code>. Điều này cũng đúng với chính token bạn dùng để gửi request xoá.</p>',
      ),
      errors: [[404, 'API_TOKEN_NOT_FOUND', t('No such token in your account. Deleting a token twice gives this too.', 'Tài khoản của bạn không có token đó. Xoá một token lần thứ hai cũng nhận mã này.')]],
      responses: [['204', null], error(404, 'API_TOKEN_NOT_FOUND', `API token '${API_TOKEN}' not found.`)],
    },
  ],
};

export const legal = {
  id: 'legal',
  title: t('Terms of Service', 'Điều khoản dịch vụ'),
  ops: [
    {
      id: 'get-legal-document', method: 'GET', path: '/v1/legal/document', anonymous: true,
      title: t('Get the terms', 'Xem điều khoản'),
      intro: t(
        '<p>The current version of the terms. No token is needed.</p>',
        '<p>Phiên bản hiện hành của điều khoản. Không cần token.</p>',
      ),
      extraQuery: { lang: { type: 'string', note: t('<code>vi</code> gives the Vietnamese text. Any other value, or none, gives English.', '<code>vi</code> trả bản tiếng Việt. Giá trị khác, hoặc không gửi, trả bản tiếng Anh.') } },
      fields: {
        key: t('Which document this is.', 'Tài liệu nào.'),
        version: t('The version an acceptance is recorded for.', 'Phiên bản mà lần đồng ý được ghi nhận.'),
        content: t('The text, in Markdown.', 'Nội dung, dạng Markdown.'),
        effectiveAt: t('When this version took effect.', 'Lúc phiên bản này có hiệu lực.'),
        lang: t('Language of <code>title</code> and <code>content</code>: <code>en</code> or <code>vi</code>.', 'Ngôn ngữ của <code>title</code> và <code>content</code>: <code>en</code> hoặc <code>vi</code>.'),
      },
      request: { query: { lang: 'en' } },
      responses: [['200', {
        key: 'terms', version: 'v0-placeholder', title: 'Terms of Service', content: '# Terms of Service\n\n…', effectiveAt: '2026-09-01T00:00:00+00:00', lang: 'en',
      }]],
    },
    {
      id: 'get-consent-status', method: 'GET', path: '/v1/legal/consent-status',
      title: t('Check your acceptance', 'Kiểm tra việc đồng ý'),
      intro: t(
        '<p>Whether you still have to accept the current terms. It is answered for one user: with an API token, the member who created the token.</p>',
        '<p>Bạn còn phải đồng ý điều khoản hiện hành hay không. Câu trả lời tính theo từng người dùng: với token API là thành viên đã tạo token.</p>',
      ),
      fields: {
        mustAcceptTerms: t('<code>true</code>: the current version is not accepted yet.', '<code>true</code>: chưa đồng ý phiên bản hiện hành.'),
        documentKey: t('The <code>key</code> of <a href="#get-legal-document">the document</a>.', '<code>key</code> của <a href="#get-legal-document">tài liệu</a>.'),
        documentVersion: t('The current version.', 'Phiên bản hiện hành.'),
      },
      responses: [['200', { mustAcceptTerms: false, documentKey: 'terms', documentVersion: 'v0-placeholder' }]],
    },
    {
      id: 'accept-terms', method: 'POST', path: '/v1/legal/acceptance',
      title: t('Accept the terms', 'Đồng ý điều khoản'),
      intro: t(
        '<p>Records that you accept the version that is current when the request arrives. <a href="#get-legal-document">Read it</a> first. There is no body.</p><p>With an API token, the acceptance is recorded for the member who created the token. Sending it again changes nothing and answers <code>204</code>.</p>',
        '<p>Ghi nhận rằng bạn đồng ý phiên bản đang hiện hành lúc request tới. Hãy <a href="#get-legal-document">đọc điều khoản</a> trước. Không có body.</p><p>Với token API, lần đồng ý được ghi cho thành viên đã tạo token. Gửi lại không thay đổi gì và vẫn trả <code>204</code>.</p>',
      ),
      responses: [['204', null]],
    },
  ],
};
