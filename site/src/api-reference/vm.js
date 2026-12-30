// VMs, VM snapshots, SSH key additions and console tickets. Each sentence must match the code on main of
// OpenViCloud/titan-control-plane (titan-ops features/public-site/design.md#docs-scope). Names, types and required
// fields come from shapes.json; here are only the sentences, the error codes and the examples.
import { API, ids, t } from './words.js';

const VM = ids.vmId;
const NETWORK = '980fdcdc-1893-4ff6-8d1d-afcac0434dae';
const TEMPLATE = '0a5e0000-0000-4000-8000-000000000002';
const SSH_KEY = '9b2d7a10-5c1e-4b7a-8f2a-6d4e1c0b9a55';
const read = 'GET /v1/tenant/vms/{vmId}';

const vm = {
  id: VM, name: 'api-demo', status: 'Running', ipAddress: '10.251.28.2', networkId: NETWORK, vmOfferingId: 's', templateId: TEMPLATE,
  clusterId: 'singapore01', diskSizeGb: 0, userData: null, createdAt: '2026-12-05T10:16:33.301866+00:00', publicIpv6Address: null,
  requestFailureReason: null, requestFailedAt: null, stopTimeoutSeconds: 120, restoredFromBackup: false,
};
const snapshot = { id: ids.snapshotId, name: 'before-upgrade', status: 'Available', createdAt: '2026-12-05T11:00:00Z', requestFailureReason: null, requestFailedAt: null };
const addition = { id: ids.keyAdditionId, status: 'Added', sshKeyIds: [SSH_KEY], restartNeeded: false, createdAt: '2026-12-05T11:10:00Z', requestFailureReason: null, requestFailedAt: null };

const error = (status, code, title) => [String(status), { status, title, code }];

const vmNotFound = [404, 'VM_NOT_FOUND', t('The VM does not exist or is not in your account.', 'VM không tồn tại hoặc không thuộc tài khoản của bạn.')];
const snapshotNotFound = [404, 'VM_SNAPSHOT_NOT_FOUND', t('The snapshot does not exist or does not belong to this VM.', 'Snapshot không tồn tại hoặc không thuộc VM này.')];
const keyNotFound = [404, 'SSH_KEY_NOT_FOUND', t('One of the keys is not saved in your account.', 'Một trong các key chưa được lưu trong tài khoản của bạn.')];
const nameTaken = [409, 'VM_NAME_TAKEN', t('You already have a VM with this name.', 'Bạn đã có một VM khác cùng tên.')];

const failedAt = t('When that happened.', 'Lúc điều đó xảy ra.');

export const virtualMachines = {
  id: 'virtual-machines',
  title: t('Virtual machines', 'Máy ảo'),
  ops: [
    {
      id: 'vm-object',
      title: t('The VM object', 'Object VM'),
      object: read,
      intro: t('<p>Every VM you read has these fields.</p>', '<p>Mọi VM bạn đọc đều có các field này.</p>'),
      fields: {
        id: t('The VM id.', 'Id của VM.'),
        name: t('Unique among the VMs you have.', 'Không trùng giữa các VM bạn đang có.'),
        status: t(
          '<code>Creating</code>, <code>Starting</code>, <code>Stopping</code>, <code>Deleting</code>, <code>Snapshotting</code> while an action runs. Otherwise <code>Running</code>, <code>Ready</code>, <code>Stopped</code>, <code>Frozen</code>, <code>Error</code>, <code>Unknown</code>, <code>NotFound</code>, <code>Failed</code> or <code>Deleted</code>. <code>Ready</code> means the operating system inside has reported that it is ready. See <a href="/docs/concepts/vm-states/">VM states</a>.',
          '<code>Creating</code>, <code>Starting</code>, <code>Stopping</code>, <code>Deleting</code>, <code>Snapshotting</code> khi một thao tác đang chạy. Còn lại là <code>Running</code>, <code>Ready</code>, <code>Stopped</code>, <code>Frozen</code>, <code>Error</code>, <code>Unknown</code>, <code>NotFound</code>, <code>Failed</code> hoặc <code>Deleted</code>. <code>Ready</code> nghĩa là hệ điều hành bên trong đã báo sẵn sàng. Xem <a href="/vi/docs/concepts/vm-states/">Trạng thái VM</a>.',
        ),
        ipAddress: t('Private IPv4 address in the network.', 'Địa chỉ IPv4 riêng trong network.'),
        publicIpv6Address: t('Set only when the network has public IPv6.', 'Chỉ có khi network bật IPv6 công khai.'),
        vmOfferingId: t('The size.', 'Cỡ máy.'),
        templateId: t('The operating system.', 'Hệ điều hành.'),
        diskSizeGb: t('Root disk size asked at creation, in GiB. <code>0</code> means none was sent: the disk is 10 GiB.', 'Cỡ đĩa gốc đã yêu cầu lúc tạo, tính bằng GiB. <code>0</code> nghĩa là không gửi cỡ: đĩa là 10 GiB.'),
        userData: t('The cloud-init document sent at creation.', 'Tài liệu cloud-init gửi lúc tạo.'),
        stopTimeoutSeconds: t('How long a stop waits before power is cut.', 'Lệnh tắt chờ bao lâu trước khi ngắt nguồn.'),
        requestFailureReason: t('Why a request on the VM gave up. It can come from an earlier request: a start or stop that succeeds clears it.', 'Vì sao một yêu cầu trên VM đã bỏ cuộc. Nó có thể là của một yêu cầu cũ: một lần bật hay tắt thành công sẽ xoá giá trị này.'),
        requestFailedAt: failedAt,
        restoredFromBackup: t('Restored from a backup by OpenViCloud. Such a VM is not billed for compute and does not count in your quota.', 'Được OpenViCloud khôi phục từ backup. VM như vậy không bị tính phí compute và không tính vào quota.'),
      },
      example: vm,
    },
    {
      id: 'list-vms', method: 'GET', path: '/v1/tenant/vms',
      title: t('List VMs', 'Liệt kê VM'),
      intro: t('<p>Returns the VMs of your account as an array of <a href="#vm-object">VM objects</a>. Deleted VMs are not in the list.</p>', '<p>Trả về các VM của tài khoản dưới dạng mảng <a href="#vm-object">object VM</a>. VM đã xoá không có trong danh sách.</p>'),
      responses: [['200', [vm]]],
    },
    {
      id: 'create-vm', method: 'POST', path: '/v1/tenant/vms',
      title: t('Create a VM', 'Tạo VM'),
      intro: t(
        '<p>Starts creating a VM and returns its id at once. <a href="#get-vm">Read the VM</a> every 15 to 30 seconds while its <code>status</code> is <code>Creating</code>.</p><p>You need a network in the <code>Created</code> state, in the cluster of the VM.</p>',
        '<p>Bắt đầu tạo một VM và trả ngay id của nó. <a href="#get-vm">Đọc VM</a> mỗi 15 tới 30 giây khi <code>status</code> còn là <code>Creating</code>.</p><p>Bạn cần một network ở trạng thái <code>Created</code>, cùng cluster với VM.</p>',
      ),
      body: {
        name: t('Up to 64 letters, digits and hyphens, starting with a letter or digit. Unique among your VMs.', 'Tối đa 64 chữ, số và dấu gạch nối, bắt đầu bằng chữ hoặc số. Không trùng giữa các VM của bạn.'),
        networkId: t('A <code>Created</code> network of yours.', 'Một network <code>Created</code> của bạn.'),
        vmOfferingId: t('The size, from <code>GET /v1/vm-offerings</code>.', 'Cỡ máy, lấy từ <code>GET /v1/vm-offerings</code>.'),
        templateId: t('From <code>GET /v1/templates?clusterId=…</code>.', 'Lấy từ <code>GET /v1/templates?clusterId=…</code>.'),
        clusterId: t('Defaults to the cluster of the network.', 'Mặc định là cluster của network.'),
        sshKeyIds: t('Up to 10 saved SSH keys, added for the user <code>ubuntu</code>.', 'Tối đa 10 SSH key đã lưu, thêm cho user <code>ubuntu</code>.'),
        userData: t('A cloud-init document run on first boot. Up to 32768 bytes.', 'Tài liệu cloud-init chạy ở lần khởi động đầu. Tối đa 32768 byte.'),
        stopTimeoutSeconds: t('30 to 1800. Default 120.', 'Từ 30 đến 1800. Mặc định 120.'),
        diskSizeGb: t('Root disk size in GiB, above 0. Optional: without it the disk is 10 GiB.', 'Cỡ đĩa gốc tính bằng GiB, lớn hơn 0. Không bắt buộc: không gửi thì đĩa là 10 GiB.'),
        consolePassword: t('Deprecated. 12 to 72 characters. If sent, it still sets a password for the user <code>ubuntu</code>. The console asks for no password.', 'Không còn dùng. Từ 12 đến 72 ký tự. Nếu gửi, nó vẫn đặt mật khẩu cho user <code>ubuntu</code>. Console không hỏi mật khẩu.'),
      },
      errors: [
        [400, 'VALIDATION_ERROR', t('A field is missing or not valid. <code>title</code> says which.', 'Thiếu field hoặc field không hợp lệ. <code>title</code> nói field nào.')],
        [404, 'NETWORK_NOT_FOUND', t('No such network in your account.', 'Tài khoản của bạn không có network đó.')],
        [404, 'CLUSTER_NOT_FOUND', t('No such cluster.', 'Không có cluster đó.')],
        [404, 'VM_OFFERING_NOT_FOUND', t('No such size.', 'Không có cỡ máy đó.')],
        [404, 'TEMPLATE_NOT_FOUND', t('No such template.', 'Không có template đó.')],
        keyNotFound,
        nameTaken,
        [422, 'VM_QUOTA_EXCEEDED', t('You already have as many VMs as allowed (<a href="/docs/concepts/quotas/">account limits</a>).', 'Bạn đã có đủ số VM được phép (<a href="/vi/docs/concepts/quotas/">giới hạn tài khoản</a>).')],
        [422, 'NETWORK_NOT_ACTIVE', t('The network is not in the <code>Created</code> state.', 'Network không ở trạng thái <code>Created</code>.')],
        [422, 'NETWORK_CLUSTER_MISMATCH', t('The network is in another cluster.', 'Network nằm ở cluster khác.')],
        [422, 'TEMPLATE_NOT_SYNCED', t('The template is not in this cluster yet.', 'Template chưa có ở cluster này.')],
        [422, 'TEMPLATE_UNAVAILABLE', t('The template cannot be used in this cluster for now.', 'Template tạm thời không dùng được ở cluster này.')],
      ],
      request: { body: { name: 'api-demo', networkId: NETWORK, vmOfferingId: 's', templateId: TEMPLATE } },
      responses: [['202', { vmId: VM }], error(409, 'VM_NAME_TAKEN', "VM name 'api-demo' is already taken.")],
    },
    {
      id: 'get-vm', method: 'GET', path: '/v1/tenant/vms/{vmId}',
      title: t('Get a VM', 'Xem một VM'),
      intro: t(
        '<p>Returns one <a href="#vm-object">VM object</a>.</p><p>If a create gave up, <code>requestFailureReason</code> says why.</p><p>A deleted VM can still be read by its id, with <code>status</code> <code>Deleted</code>.</p>',
        '<p>Trả về một <a href="#vm-object">object VM</a>.</p><p>Nếu yêu cầu tạo đã bỏ cuộc, <code>requestFailureReason</code> nói lý do.</p><p>VM đã xoá vẫn đọc được bằng id, với <code>status</code> là <code>Deleted</code>.</p>',
      ),
      errors: [vmNotFound],
      responses: [['200', vm], error(404, 'VM_NOT_FOUND', 'VM not found.')],
    },
    {
      id: 'update-vm', method: 'PATCH', path: '/v1/tenant/vms/{vmId}',
      title: t('Update a VM', 'Sửa VM'),
      intro: t('<p>Changes the name, the stop timeout, or both. A new stop timeout applies from the next stop.</p>', '<p>Đổi tên, thời gian dừng, hoặc cả hai. Thời gian dừng mới có hiệu lực từ lần tắt kế tiếp.</p>'),
      body: {
        name: t('Same rules as at creation. Send <code>name</code>, <code>stopTimeoutSeconds</code>, or both.', 'Cùng quy tắc như lúc tạo. Gửi <code>name</code>, <code>stopTimeoutSeconds</code>, hoặc cả hai.'),
        stopTimeoutSeconds: t('30 to 1800.', 'Từ 30 đến 1800.'),
      },
      errors: [
        [400, 'VALIDATION_ERROR', t('Neither field was sent, or one is not valid.', 'Không gửi field nào, hoặc có field không hợp lệ.')],
        vmNotFound,
        nameTaken,
        [422, 'VM_INVALID_STATUS', t('The VM is deleted.', 'VM đã bị xoá.')],
      ],
      request: { body: { stopTimeoutSeconds: 600 } },
      responses: [['204', null]],
    },
    {
      id: 'delete-vm', method: 'DELETE', path: '/v1/tenant/vms/{vmId}',
      title: t('Delete a VM', 'Xoá VM'),
      intro: t(
        '<p>Cuts the power of the VM, then deletes it with all its snapshots. Attached volumes are detached and kept.</p><p>Deleting a VM that is <code>Deleting</code> or <code>Deleted</code> answers <code>202</code> again.</p>',
        '<p>Ngắt nguồn VM, rồi xoá nó cùng mọi snapshot của nó. Volume đang gắn được tháo ra và giữ lại.</p><p>Xoá một VM đang <code>Deleting</code> hoặc đã <code>Deleted</code> vẫn trả <code>202</code>.</p>',
      ),
      errors: [
        vmNotFound,
        [422, 'VM_INVALID_STATUS', t('The VM is <code>Creating</code>, <code>Starting</code>, <code>Stopping</code> or <code>Snapshotting</code>. Wait for that to end.', 'VM đang <code>Creating</code>, <code>Starting</code>, <code>Stopping</code> hoặc <code>Snapshotting</code>. Chờ việc đó xong.')],
        [422, 'VM_IS_LOAD_BALANCER_BACKEND', t('A load balancer still sends to this VM. Remove it from the load balancer first.', 'Một load balancer vẫn đang gửi traffic tới VM này. Gỡ VM khỏi load balancer trước.')],
      ],
      responses: [['202', null], error(422, 'VM_IS_LOAD_BALANCER_BACKEND', 'A load balancer still sends to this VM. Remove it from the load balancer first.')],
    },
    {
      id: 'start-vm', method: 'POST', path: '/v1/tenant/vms/{vmId}/start',
      title: t('Start a VM', 'Bật VM'),
      intro: t(
        '<p>Starts a <code>Stopped</code> VM, or resumes a <code>Frozen</code> one. The VM shows <code>Starting</code> until it is done.</p><p>On a VM that is already starting or running, it answers <code>202</code> and does nothing.</p>',
        '<p>Bật một VM <code>Stopped</code>, hoặc cho VM <code>Frozen</code> chạy tiếp. VM hiện <code>Starting</code> cho tới khi xong.</p><p>Với VM đang bật hoặc đã chạy, lệnh trả <code>202</code> và không làm gì.</p>',
      ),
      errors: [vmNotFound, [422, 'VM_INVALID_STATUS', t('The VM is not <code>Stopped</code> or <code>Frozen</code>, or another action is running.', 'VM không ở <code>Stopped</code> hay <code>Frozen</code>, hoặc đang có thao tác khác.')]],
      responses: [['202', null], error(422, 'VM_INVALID_STATUS', 'VM can only be started while its instance is Stopped or Frozen.')],
    },
    {
      id: 'stop-vm', method: 'POST', path: '/v1/tenant/vms/{vmId}/stop',
      title: t('Stop a VM', 'Tắt VM'),
      intro: t(
        '<p>Asks the operating system to shut down and waits up to the stop timeout of the VM. Then the power is cut, and unsaved work inside can be lost. A VM in <code>Error</code> has its power cut at once.</p><p>Allowed when the VM is <code>Running</code>, <code>Ready</code>, <code>Frozen</code> or <code>Error</code>. A <code>Stopped</code> VM is not billed for compute.</p><p>On a VM that is already stopping or stopped, it answers <code>202</code> and does nothing.</p>',
        '<p>Yêu cầu hệ điều hành tự tắt và chờ tối đa thời gian dừng của VM. Hết giờ thì ngắt nguồn, và việc chưa lưu bên trong có thể mất. VM ở <code>Error</code> bị ngắt nguồn ngay.</p><p>Được phép khi VM ở <code>Running</code>, <code>Ready</code>, <code>Frozen</code> hoặc <code>Error</code>. VM <code>Stopped</code> không bị tính phí compute.</p><p>Với VM đang tắt hoặc đã tắt, lệnh trả <code>202</code> và không làm gì.</p>',
      ),
      errors: [vmNotFound, [422, 'VM_INVALID_STATUS', t('The state does not allow a stop, or another action is running.', 'Trạng thái không cho tắt, hoặc đang có thao tác khác.')]],
      responses: [['202', null], error(422, 'VM_INVALID_STATUS', 'VM can only be stopped while its instance is Running, Ready, Frozen or Error.')],
    },
    {
      id: 'vm-metrics', method: 'GET', path: '/v1/tenant/vms/{vmId}/metrics',
      title: t('Get usage metrics', 'Xem số liệu sử dụng'),
      intro: t('<p>CPU, memory and disk use over time. Usage is kept for 7 days. These numbers do not change your bill.</p>', '<p>Mức dùng CPU, bộ nhớ và đĩa theo thời gian. Số liệu được giữ 7 ngày. Chúng không làm đổi hoá đơn.</p>'),
      params: { range: t('<code>1h</code> (default), <code>24h</code> or <code>7d</code>. A point covers 60, 300 or 1800 seconds.', '<code>1h</code> (mặc định), <code>24h</code> hoặc <code>7d</code>. Một điểm phủ 60, 300 hoặc 1800 giây.') },
      fields: {
        stepSeconds: t('Seconds one point covers.', 'Số giây một điểm phủ.'),
        'points[].cpuPercent': t('100 means all vCPUs are busy.', '100 nghĩa là mọi vCPU đều bận.'),
        'points[].rootFsUsedBytes': t('Needs the guest agent inside the VM.', 'Cần guest agent bên trong VM.'),
        'points[].rootFsSizeBytes': t('Needs the guest agent inside the VM.', 'Cần guest agent bên trong VM.'),
      },
      errors: [[400, 'VALIDATION_ERROR', t('<code>range</code> is not one of the three values.', '<code>range</code> không phải một trong ba giá trị.')], vmNotFound],
      request: { query: { range: '1h' } },
      responses: [['200', {
        range: '1h', stepSeconds: 60,
        points: [{ at: '2026-12-05T10:20:00+00:00', cpuPercent: 3.2, memoryUsedBytes: 412000000, memoryTotalBytes: 2040000000, rootFsUsedBytes: 1900000000, rootFsSizeBytes: 9600000000, diskReadBytesPerSecond: 0, diskWriteBytesPerSecond: 4096 }],
      }]],
    },
    {
      id: 'vm-cost', method: 'GET', path: '/v1/tenant/vms/{vmId}/cost',
      title: t('Get the cost of a VM', 'Xem chi phí của VM'),
      intro: t('<p>Compute cost of this VM in one month, in VND. Volumes and snapshots are not included. Months are counted in UTC.</p>', '<p>Chi phí compute của VM này trong một tháng, bằng VND. Không gồm volume và snapshot. Tháng tính theo UTC.</p>'),
      extraQuery: { month: { type: 'string', note: t('<code>YYYY-MM</code>. Default: the current month. Detailed usage is kept for 90 days.', '<code>YYYY-MM</code>. Mặc định: tháng hiện tại. Số liệu chi tiết được giữ 90 ngày.') } },
      errors: [
        [400, 'VALIDATION_ERROR', t('<code>month</code> is not <code>YYYY-MM</code>.', '<code>month</code> không đúng dạng <code>YYYY-MM</code>.')],
        vmNotFound,
        [422, 'USAGE_PERIOD_EXPIRED', t('The first day of that month is more than 90 days ago. Read the invoice instead.', 'Ngày đầu tháng đó đã quá 90 ngày. Hãy xem hoá đơn.')],
      ],
      fields: {
        vmId: t('The VM.', 'VM.'),
        month: t('<code>YYYY-MM</code>, in UTC.', '<code>YYYY-MM</code>, theo UTC.'),
        totalCost: t('The sum of the lines below. It can have decimals.', 'Tổng các dòng bên dưới. Có thể có số lẻ.'),
        currency: t('<code>VND</code>.', '<code>VND</code>.'),
        breakdown: t('One line for each 10 minutes the VM was billed.', 'Mỗi dòng là 10 phút VM bị tính phí.'),
        'breakdown[].bucket': t('Start of those 10 minutes.', 'Thời điểm bắt đầu của 10 phút đó.'),
        'breakdown[].usageType': t('<code>RUNNING_VM</code>.', '<code>RUNNING_VM</code>.'),
        'breakdown[].cost': t('A sixth of the hourly price of the size.', 'Một phần sáu giá theo giờ của cỡ máy.'),
      },
      request: { query: { month: '2026-12' } },
      responses: [['200', {
        vmId: VM, month: '2026-12', totalCost: 56.6666666666, currency: 'VND',
        breakdown: [
          { bucket: '2026-12-05T10:20:00+00:00', usageType: 'RUNNING_VM', cost: 28.3333333333 },
          { bucket: '2026-12-05T10:30:00+00:00', usageType: 'RUNNING_VM', cost: 28.3333333333 },
        ],
      }]],
    },
  ],
};

export const vmSnapshots = {
  id: 'vm-snapshots',
  title: t('VM snapshots', 'Snapshot của VM'),
  ops: [
    {
      id: 'list-snapshots', method: 'GET', path: '/v1/tenant/vms/{vmId}/snapshots',
      title: t('List snapshots', 'Liệt kê snapshot'),
      intro: t('<p>The snapshots of one VM. A snapshot cannot be read on its own: find it in this list.</p>', '<p>Các snapshot của một VM. Không đọc riêng được một snapshot: hãy tìm nó trong danh sách này.</p>'),
      fields: {
        status: t(
          '<code>Creating</code>, <code>Reverting</code>, <code>Deleting</code> while an action runs. Otherwise <code>Available</code>, <code>NotFound</code>, <code>Failed</code> or <code>Deleted</code>. A <code>Deleted</code> snapshot is no longer in the list.',
          '<code>Creating</code>, <code>Reverting</code>, <code>Deleting</code> khi một thao tác đang chạy. Còn lại là <code>Available</code>, <code>NotFound</code>, <code>Failed</code> hoặc <code>Deleted</code>. Snapshot <code>Deleted</code> không còn trong danh sách.',
        ),
        requestFailureReason: t('Why a request on the snapshot gave up. It can come from an earlier request: a revert that succeeds clears it.', 'Vì sao một yêu cầu trên snapshot đã bỏ cuộc. Nó có thể là của một yêu cầu cũ: một lần quay về thành công sẽ xoá giá trị này.'),
        requestFailedAt: failedAt,
      },
      errors: [vmNotFound],
      responses: [['200', [snapshot]]],
    },
    {
      id: 'create-snapshot', method: 'POST', path: '/v1/tenant/vms/{vmId}/snapshots',
      title: t('Create a snapshot', 'Tạo snapshot'),
      intro: t(
        '<p>Saves the disk of the VM as it is now. The VM shows <code>Snapshotting</code> until it is done, and cannot be started, stopped or deleted meanwhile.</p><p>Each snapshot is billed at a fixed hourly price until its deletion finishes.</p>',
        '<p>Lưu lại đĩa của VM như hiện tại. VM hiện <code>Snapshotting</code> cho tới khi xong, và trong lúc đó không bật, tắt hay xoá được.</p><p>Mỗi snapshot bị tính một giá cố định theo giờ cho tới khi xoá xong.</p>',
      ),
      body: { name: t('Up to 100 characters.', 'Tối đa 100 ký tự.') },
      errors: [
        [400, 'VALIDATION_ERROR', t('The name is not valid.', 'Tên không hợp lệ.')],
        vmNotFound,
        [422, 'VM_INVALID_STATUS', t('The VM is not <code>Running</code>, <code>Ready</code>, <code>Stopped</code> or <code>Frozen</code>.', 'VM không ở <code>Running</code>, <code>Ready</code>, <code>Stopped</code> hay <code>Frozen</code>.')],
        [422, 'VM_SNAPSHOT_QUOTA_EXCEEDED', t('The VM already has as many snapshots as allowed (<a href="/docs/concepts/quotas/">account limits</a>).', 'VM đã có đủ số snapshot được phép (<a href="/vi/docs/concepts/quotas/">giới hạn tài khoản</a>).')],
      ],
      request: { body: { name: 'before-upgrade' } },
      responses: [['202', { snapshotId: ids.snapshotId }], error(422, 'VM_SNAPSHOT_QUOTA_EXCEEDED', 'VM snapshot quota exceeded (max 3).')],
    },
    {
      id: 'revert-snapshot', method: 'POST', path: '/v1/tenant/vms/{vmId}/snapshots/{snapshotId}/revert',
      title: t('Revert to a snapshot', 'Quay về snapshot'),
      intro: t(
        '<p>Brings the disk of the VM back to the time of the snapshot. Size and attached volumes do not change. It does not stop or start the VM.</p><p>While it runs, the snapshot shows <code>Reverting</code> and the VM shows <code>Snapshotting</code>: the VM cannot be started, stopped or deleted. <a href="#list-snapshots">List the snapshots</a> until this one leaves <code>Reverting</code>.</p><p>Reverting a snapshot that is already <code>Reverting</code> answers <code>202</code> again.</p>',
        '<p>Đưa đĩa của VM về lúc chụp snapshot. Cỡ máy và volume đang gắn không đổi. Lệnh này không tắt hay bật VM.</p><p>Trong lúc chạy, snapshot hiện <code>Reverting</code> và VM hiện <code>Snapshotting</code>: không bật, tắt hay xoá VM được. <a href="#list-snapshots">Liệt kê snapshot</a> cho tới khi snapshot này rời <code>Reverting</code>.</p><p>Quay về một snapshot đang <code>Reverting</code> vẫn trả <code>202</code>.</p>',
      ),
      errors: [
        vmNotFound,
        snapshotNotFound,
        [422, 'VM_SNAPSHOT_INVALID_STATE', t('The snapshot is not ready to be reverted.', 'Snapshot chưa sẵn sàng để quay về.')],
        [422, 'VM_INVALID_STATUS', t('The VM is not <code>Running</code>, <code>Ready</code>, <code>Stopped</code> or <code>Frozen</code>.', 'VM không ở <code>Running</code>, <code>Ready</code>, <code>Stopped</code> hay <code>Frozen</code>.')],
      ],
      responses: [['202', null], error(422, 'VM_INVALID_STATUS', 'VM must be Running, Ready, Stopped or Frozen to snapshot or revert.')],
    },
    {
      id: 'delete-snapshot', method: 'DELETE', path: '/v1/tenant/vms/{vmId}/snapshots/{snapshotId}',
      title: t('Delete a snapshot', 'Xoá snapshot'),
      intro: t('<p>Deletes a snapshot. A <code>Failed</code> or <code>NotFound</code> snapshot can also be deleted.</p><p>Deleting a snapshot that is <code>Deleting</code> or <code>Deleted</code> answers <code>202</code> again.</p>', '<p>Xoá một snapshot. Snapshot <code>Failed</code> hay <code>NotFound</code> cũng xoá được.</p><p>Xoá một snapshot đang <code>Deleting</code> hoặc đã <code>Deleted</code> vẫn trả <code>202</code>.</p>'),
      errors: [vmNotFound, snapshotNotFound, [422, 'VM_SNAPSHOT_INVALID_STATE', t('Another action is running on the snapshot.', 'Đang có thao tác khác trên snapshot.')]],
      responses: [['202', null]],
    },
  ],
};

export const keyAdditions = {
  id: 'ssh-key-additions',
  title: t('SSH keys on a running VM', 'SSH key cho VM đang chạy'),
  ops: [
    {
      id: 'add-keys', method: 'POST', path: '/v1/tenant/vms/{vmId}/key-additions',
      title: t('Add SSH keys to a running VM', 'Thêm SSH key vào VM đang chạy'),
      intro: t(
        '<p>Adds saved keys for the user <code>ubuntu</code>. The VM must be <code>Running</code>, with no other addition in progress.</p>',
        '<p>Thêm các key đã lưu cho user <code>ubuntu</code>. VM phải ở <code>Running</code> và không có lần thêm nào khác đang chạy.</p>',
      ),
      body: { sshKeyIds: t('1 to 10 saved keys.', 'Từ 1 đến 10 key đã lưu.') },
      // The validator requires it; the contract does not mark it.
      alsoRequired: ['sshKeyIds'],
      errors: [
        [400, 'VALIDATION_ERROR', t('Not 1 to 10 keys.', 'Số key không nằm trong 1 đến 10.')],
        vmNotFound,
        keyNotFound,
        [422, 'VM_INVALID_STATUS', t('The VM is not <code>Running</code>, or another addition is in progress.', 'VM không ở <code>Running</code>, hoặc đang có lần thêm khác.')],
      ],
      request: { body: { sshKeyIds: [SSH_KEY] } },
      responses: [['202', { keyAdditionId: ids.keyAdditionId }], error(422, 'VM_INVALID_STATUS', 'VM must be Running to add keys.')],
    },
    {
      id: 'list-key-additions', method: 'GET', path: '/v1/tenant/vms/{vmId}/key-additions',
      title: t('List key additions', 'Liệt kê các lần thêm key'),
      intro: t('<p>The key additions of one VM, with the same fields as <a href="#get-key-addition">one addition</a>.</p>', '<p>Các lần thêm key của một VM, cùng field với <a href="#get-key-addition">một lần thêm</a>.</p>'),
      errors: [vmNotFound],
      responses: [['200', [addition]]],
    },
    {
      id: 'get-key-addition', method: 'GET', path: '/v1/tenant/vms/{vmId}/key-additions/{keyAdditionId}',
      title: t('Get a key addition', 'Xem một lần thêm key'),
      intro: t('<p>Read this until <code>status</code> leaves <code>Adding</code>.</p>', '<p>Đọc lại cho tới khi <code>status</code> rời <code>Adding</code>.</p>'),
      fields: {
        status: t('<code>Adding</code>, <code>Added</code> or <code>Failed</code>.', '<code>Adding</code>, <code>Added</code> hoặc <code>Failed</code>.'),
        restartNeeded: t(
          '<code>true</code>: stop and start the VM for the key to take effect. This happens for a VM created earlier without any SSH key, or one where <code>/etc/ssh/sshd_config.d/10-openvicloud.conf</code> was removed.',
          '<code>true</code>: hãy tắt rồi bật VM để key có hiệu lực. Việc này xảy ra với VM được tạo trước đây mà không có SSH key nào, hoặc VM đã bị xoá mất file <code>/etc/ssh/sshd_config.d/10-openvicloud.conf</code>.',
        ),
        requestFailureReason: t('Why this addition gave up.', 'Vì sao lần thêm này đã bỏ cuộc.'),
        requestFailedAt: failedAt,
      },
      errors: [vmNotFound, [404, 'VM_KEY_ADDITION_NOT_FOUND', t('No such addition on this VM.', 'VM này không có lần thêm đó.')]],
      responses: [['200', addition]],
    },
  ],
};

const consoleCurl = `TICKET="ovct_$(openssl rand -base64 32 | tr '+/' '-_' | tr -d '=')"

curl -X POST "${API}/v1/tenant/vms/${VM}/console-tickets" \\
  -H "Authorization: Bearer $OPENVICLOUD_TOKEN" \\
  -H "Content-Type: application/json" \\
  -d "{\\"ticket\\": \\"$TICKET\\"}"`;

export const consoleAccess = {
  id: 'console',
  title: t('Console', 'Console'),
  ops: [
    {
      id: 'create-console-ticket', method: 'POST', path: '/v1/tenant/vms/{vmId}/console-tickets',
      title: t('Create a console ticket', 'Tạo vé console'),
      intro: t(
        '<p>First step of a console session. You make a one-time ticket, register it here, then open the websocket <code>GET /v1/tenant/vms/{vmId}/console?ticket=…</code> within 30 seconds. The console is a shell as the user <code>ubuntu</code>.</p><p>The VM must be <code>Running</code> or <code>Ready</code>. An account can have 5 SSH or console sessions open at once.</p><p>On the websocket, binary messages are the terminal bytes, in both directions. To set the window size, send the text message <code>{"type":"resize","cols":120,"rows":40}</code>, each side from 1 to 1000. The session closes after 30 minutes with no byte either way.</p><p>A ticket that is unknown, used or expired gets HTTP <code>401</code> <code>CONSOLE_TICKET_INVALID</code>. A later refusal closes the websocket with code 4000 plus the HTTP status (for example <code>4422</code>) and the error code as the reason.</p>',
        '<p>Bước đầu của một phiên console. Bạn tự tạo một vé dùng một lần, đăng ký nó ở đây, rồi mở websocket <code>GET /v1/tenant/vms/{vmId}/console?ticket=…</code> trong 30 giây. Console là một shell với user <code>ubuntu</code>.</p><p>VM phải ở <code>Running</code> hoặc <code>Ready</code>. Một tài khoản mở được cùng lúc 5 phiên SSH hoặc console.</p><p>Trên websocket, message nhị phân là byte của terminal, theo cả hai chiều. Để đặt cỡ cửa sổ, gửi message dạng text <code>{"type":"resize","cols":120,"rows":40}</code>, mỗi cạnh từ 1 đến 1000. Phiên đóng sau 30 phút không có byte nào theo cả hai chiều.</p><p>Vé lạ, đã dùng hoặc hết hạn nhận HTTP <code>401</code> <code>CONSOLE_TICKET_INVALID</code>. Lần từ chối về sau đóng websocket với mã 4000 cộng HTTP status (ví dụ <code>4422</code>), lý do là mã lỗi.</p>',
      ),
      body: { ticket: t('<code>ovct_</code> followed by 43 base64url characters that you generate.', '<code>ovct_</code> theo sau là 43 ký tự base64url do bạn sinh.') },
      errors: [
        [400, 'VALIDATION_ERROR', t('The ticket does not have that shape.', 'Vé không đúng dạng đó.')],
        vmNotFound,
        [422, 'VM_INVALID_STATUS', t('The VM is not <code>Running</code> or <code>Ready</code>.', 'VM không ở <code>Running</code> hay <code>Ready</code>.')],
        [422, 'VM_SESSION_LIMIT_REACHED', t('5 sessions are already open.', 'Đã mở đủ 5 phiên.')],
      ],
      request: { curl: consoleCurl },
      responses: [['204', null], error(422, 'VM_SESSION_LIMIT_REACHED', 'Your tenant already has 5 SSH or console sessions open; close one first.')],
    },
  ],
};
