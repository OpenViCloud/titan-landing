// The "Getting started" sections: what is true of every operation. Each sentence must match the code on main of
// OpenViCloud/titan-control-plane (titan-ops features/public-site/design.md#docs-scope).
import { API, ids, t } from './words.js';

const firstRequest = `curl "${API}/v1/tenant/vms" \\\n  -H "Authorization: Bearer $OPENVICLOUD_TOKEN"`;

export const gettingStarted = {
  id: 'getting-started',
  title: t('Getting started', 'Bắt đầu'),
  ops: [
    {
      id: 'introduction',
      title: t('Introduction', 'Giới thiệu'),
      hero: true,
      intro: t(
        `<p>The OpenViCloud API manages your VMs, networks, volumes and load balancers over HTTPS with JSON. The CLI and the Terraform provider call this same API.</p><p>Base URL: <code>${API}</code>. Routes for the resources of your account start with <code>/v1/tenant</code>.</p>`,
        `<p>API của OpenViCloud quản lý VM, network, volume và load balancer của bạn qua HTTPS, dùng JSON. CLI và Terraform provider gọi cùng API này.</p><p>Base URL: <code>${API}</code>. Route cho tài nguyên trong tài khoản của bạn bắt đầu bằng <code>/v1/tenant</code>.</p>`,
      ),
      samples: [['curl', firstRequest]],
    },
    {
      id: 'authentication',
      title: t('Authentication', 'Xác thực'),
      intro: t(
        `<p>Send an API token as a bearer token. Create one in the portal under <b>Account → API tokens</b>. It starts with <code>ovc_</code> and the portal shows it once. See <a href="/docs/guides/api-tokens/">API tokens</a>.</p><p>A token acts as you in your account. It never reaches admin functions.</p>`,
        `<p>Gửi token API làm bearer token. Tạo token trên portal ở mục <b>Tài khoản → Token API</b>. Token bắt đầu bằng <code>ovc_</code> và portal chỉ hiện nó một lần. Xem <a href="/vi/docs/guides/api-tokens/">Token API</a>.</p><p>Token thay mặt bạn trong tài khoản. Nó không bao giờ chạm tới chức năng quản trị.</p>`,
      ),
      samples: [['shell', `export OPENVICLOUD_TOKEN=ovc_...\n\n${firstRequest}`]],
    },
    {
      id: 'idempotency',
      title: t('Retrying a create', 'Gửi lại yêu cầu tạo'),
      intro: t(
        '<p>A request that creates a resource carries an <code>Idempotency-Key</code> header; the operations that need it list it. Use a new value for each new resource.</p><p>If the connection drops, send exactly the same request with the same key within 24 hours. A request that succeeded is not run again: you get the same answer back. A request that was refused or got a <code>5xx</code> may run again.</p><p>If you keep getting <code>IDEMPOTENCY_IN_PROGRESS</code>, list your resources to see whether it exists before you use a new key.</p>',
        '<p>Request tạo tài nguyên mang header <code>Idempotency-Key</code>; operation nào cần thì liệt kê header đó. Mỗi tài nguyên mới dùng một giá trị mới.</p><p>Nếu kết nối rớt, gửi lại đúng request đó với cùng key trong vòng 24 giờ. Request đã thành công thì không chạy lại: bạn nhận lại đúng câu trả lời đó. Request bị từ chối hoặc nhận <code>5xx</code> có thể được chạy lại.</p><p>Nếu cứ nhận <code>IDEMPOTENCY_IN_PROGRESS</code>, hãy liệt kê tài nguyên xem nó đã có chưa trước khi dùng key mới.</p>',
      ),
      samples: [['shell', `KEY=$(uuidgen)\ncurl -X POST "${API}/v1/tenant/vms/${ids.vmId}/snapshots" \\\n  -H "Authorization: Bearer $OPENVICLOUD_TOKEN" \\\n  -H "Idempotency-Key: $KEY" \\\n  -H "Content-Type: application/json" \\\n  -d '{"name": "before-upgrade"}'`]],
    },
    {
      id: 'async',
      title: t('Actions that take time', 'Thao tác mất thời gian'),
      intro: t(
        '<p>An answer of <code>202</code> means the work has only been accepted. Read the resource every 15 to 30 seconds until its <code>status</code> settles.</p><p>If a request gave up, <code>requestFailureReason</code> on the resource says why.</p>',
        '<p>Câu trả lời <code>202</code> nghĩa là yêu cầu mới được nhận, việc chưa xong. Đọc lại tài nguyên mỗi 15 tới 30 giây cho tới khi <code>status</code> ổn định.</p><p>Nếu một yêu cầu đã bỏ cuộc, <code>requestFailureReason</code> trên tài nguyên nói lý do.</p>',
      ),
      samples: [['202', JSON.stringify({ vmId: ids.vmId }, null, 2)]],
    },
    {
      id: 'errors',
      title: t('Errors', 'Lỗi'),
      intro: t(
        '<p>An error answer carries a <code>code</code>. Decide by the <code>code</code>, not by the sentence beside it. All codes are on <a href="/docs/concepts/error-codes/">Error codes</a>.</p><p>Each operation lists its own errors. These can come from many of them:</p>',
        '<p>Câu trả lời lỗi mang một <code>code</code>. Phân biệt lỗi bằng <code>code</code>, không bằng câu đi kèm. Mọi mã có ở trang <a href="/vi/docs/concepts/error-codes/">Mã lỗi</a>.</p><p>Mỗi operation liệt kê lỗi riêng của nó. Những lỗi sau có thể đến từ nhiều operation:</p>',
      ),
      errors: [
        [401, null, t('The token is missing, mistyped, expired or deleted. No body.', 'Token thiếu, gõ sai, đã hết hạn hay đã bị xoá. Không có body.')],
        [403, 'TENANT_PENDING_APPROVAL', t('Your account waits for approval: you can read but not change.', 'Tài khoản đang chờ duyệt: bạn đọc được nhưng chưa thay đổi được gì.')],
        [403, 'TENANT_SUSPENDED', t('Your account is suspended: you can read but not change.', 'Tài khoản đang bị tạm khoá: bạn đọc được nhưng không thay đổi được gì.')],
        [500, 'INTERNAL_ERROR', t('A system error. Try again in a few minutes. If it keeps failing, contact us and quote the code in <code>title</code>.', 'Lỗi phía hệ thống. Thử lại sau ít phút. Nếu vẫn lỗi, liên hệ chúng tôi và gửi kèm mã trong <code>title</code>.')],
      ],
      samples: [['422', JSON.stringify({ status: 422, title: 'Idempotency-Key already used with a different request body.', code: 'IDEMPOTENCY_KEY_REUSED' }, null, 2)]],
    },
  ],
};
