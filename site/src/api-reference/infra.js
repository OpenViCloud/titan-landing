// Networks, firewall rules, volumes, volume snapshots and load balancers. Each sentence must match the code on main of
// OpenViCloud/titan-control-plane (titan-ops features/public-site/design.md#docs-scope). Names, types and required
// fields come from shapes.json; here are only the sentences, the error codes and the examples.
import { ids, t } from './words.js';

const NETWORK = ids.networkId;
const RULE = ids.ruleId;
const VOLUME = ids.volumeId;
const RESTORED_VOLUME = 'e2b94d07-1a6c-4f58-b3d2-90c5a7e41b6d';
const LOAD_BALANCER = ids.loadBalancerId;
const IPV6_NETWORK = '2b6e9f14-7c08-4d35-a1b9-e4f0c2d7568a';
const WEB_1 = 'a1c3e5f7-2468-4bdf-9ace-13579bdf2468';
const WEB_2 = 'b2d4f6a8-1357-4ace-8bdf-2468ace13579';

const network = {
  id: NETWORK, name: 'api-demo', clusterId: 'singapore01', cidr: '10.251.28.0/24', gateway: '10.251.28.1',
  externalId: `net-${NETWORK}`, status: 'Created', requestFailureReason: null, requestFailedAt: null,
  defaultIngressPolicy: 'Deny', defaultEgressPolicy: 'Allow', createdAt: '2026-12-05T10:16:30.120477+00:00', publicIpv6Subnet: null,
};
const rule = {
  id: RULE, direction: 'Ingress', protocol: 'TCP', startPort: 22, endPort: 22, cidr: '::/0', externalId: `acl-${NETWORK}/${RULE}`,
  status: 'enabled', requestFailureReason: null, requestFailedAt: null, createdAt: '2026-12-05T10:18:02.554810+00:00',
};
const volume = {
  id: VOLUME, name: 'data', status: 'Available', currentAttachedVmId: ids.vmId, currentAttachedElsewhere: false, desiredAttachedVmId: ids.vmId,
  clusterId: 'singapore01', volumeOfferingId: 'standard', sizeGb: 20, createdAt: '2026-12-05T10:40:12.482113+00:00',
  requestFailureReason: null, requestFailedAt: null, restoredFromBackup: false,
};
const volumeSnapshot = {
  id: ids.snapshotId, volumeId: VOLUME, name: 'before-upgrade', status: 'Available',
  externalId: 'volnipqyuu5hzfxvhcbf6hf2c32cm/spspgm6luevan5fcl4b74d6ik44', createdAt: '2026-12-05T11:00:41.907215+00:00',
  requestFailureReason: null, requestFailedAt: null,
};
const loadBalancer = {
  id: LOAD_BALANCER, name: 'web', networkId: IPV6_NETWORK, clusterId: 'singapore01', vip: '2001:db8:0:d401::1:1',
  listeners: [{ protocol: 'TCP', port: 80, targetPort: 8080 }], backends: [{ vmId: WEB_1 }, { vmId: WEB_2 }],
  status: 'Available', requestFailureReason: null, requestFailedAt: null, createdAt: '2026-12-05T12:05:19.336702+00:00',
};

const error = (status, code, title) => [String(status), { status, title, code }];
const invalid = (en, vi) => [400, 'VALIDATION_ERROR', t(en, vi)];

const networkNotFound = [404, 'NETWORK_NOT_FOUND', t('The network does not exist or is not in your account.', 'Network không tồn tại hoặc không thuộc tài khoản của bạn.')];
const networkNameTaken = [409, 'NETWORK_NAME_TAKEN', t('You already have a network with this name.', 'Bạn đã có một network khác cùng tên.')];
const volumeNotFound = [404, 'VOLUME_NOT_FOUND', t('The volume does not exist or is not in your account.', 'Volume không tồn tại hoặc không thuộc tài khoản của bạn.')];
const volumeSnapshotNotFound = [404, 'VOLUME_SNAPSHOT_NOT_FOUND', t('The snapshot does not exist or does not belong to this volume.', 'Snapshot không tồn tại hoặc không thuộc volume này.')];
const volumeQuota = [422, 'VOLUME_QUOTA_EXCEEDED', t('You already have as many volumes as allowed (<a href="/docs/concepts/quotas/">account limits</a>).', 'Bạn đã có đủ số volume được phép (<a href="/vi/docs/concepts/quotas/">giới hạn tài khoản</a>).')];
const loadBalancerNotFound = [404, 'LOAD_BALANCER_NOT_FOUND', t('The load balancer does not exist or is not in your account.', 'Load balancer không tồn tại hoặc không thuộc tài khoản của bạn.')];
const loadBalancerNameTaken = [409, 'LOAD_BALANCER_NAME_TAKEN', t('You already have a load balancer with this name.', 'Bạn đã có một load balancer khác cùng tên.')];
const backendInvalid = [422, 'LOAD_BALANCER_BACKEND_INVALID', t('One of the VMs is not yours, is on another network, or is <code>Creating</code>, <code>Deleting</code>, <code>Deleted</code>, <code>Failed</code>, <code>NotFound</code> or <code>Unknown</code>.', 'Có VM không phải của bạn, nằm ở network khác, hoặc đang <code>Creating</code>, <code>Deleting</code>, <code>Deleted</code>, <code>Failed</code>, <code>NotFound</code> hay <code>Unknown</code>.')];

const failedAt = t('When that happened.', 'Lúc điều đó xảy ra.');

export const networks = {
  id: 'networks',
  title: t('Networks', 'Network'),
  ops: [
    {
      id: 'network-object',
      title: t('The network object', 'Object network'),
      object: 'GET /v1/tenant/networks/{networkId}',
      intro: t(
        '<p>A network is a private network that connects your VMs to each other. See <a href="/docs/guides/network/">networks</a>.</p>',
        '<p>Network là mạng riêng nối các VM của bạn với nhau. Xem <a href="/vi/docs/guides/network/">network</a>.</p>',
      ),
      fields: {
        id: t('The network id.', 'Id của network.'),
        name: t('Unique among your networks.', 'Không trùng giữa các network của bạn.'),
        clusterId: t('The cluster the network is in.', 'Cluster chứa network.'),
        cidr: t('The IPv4 range. <code>null</code> until the network has been made.', 'Dải IPv4. <code>null</code> cho tới khi network được tạo xong.'),
        gateway: t('The address of the network’s router.', 'Địa chỉ router của network.'),
        externalId: t('The name of the network on the infrastructure.', 'Tên của network trên hạ tầng.'),
        status: t(
          '<code>Creating</code>, <code>Deleting</code> while an action runs. <code>Created</code>: ready for VMs, firewall rules and load balancers. <code>Pending</code>, <code>Errored</code>, <code>Unavailable</code> and <code>Unknown</code> are not ready. <code>NotFound</code>: not found on the infrastructure. <code>Failed</code>: the create gave up before the network existed. <code>Deleted</code>: gone.',
          '<code>Creating</code>, <code>Deleting</code> khi một thao tác đang chạy. <code>Created</code>: dùng được cho VM, firewall rule và load balancer. <code>Pending</code>, <code>Errored</code>, <code>Unavailable</code> và <code>Unknown</code> là chưa dùng được. <code>NotFound</code>: không thấy trên hạ tầng. <code>Failed</code>: yêu cầu tạo bỏ cuộc trước khi có network. <code>Deleted</code>: đã xoá.',
        ),
        requestFailureReason: t('Why a create or a delete gave up.', 'Vì sao một yêu cầu tạo hay xoá đã bỏ cuộc.'),
        requestFailedAt: failedAt,
        defaultIngressPolicy: t('<code>Allow</code> or <code>Deny</code>: what happens to inbound traffic from outside the network that no firewall rule allows.', '<code>Allow</code> hoặc <code>Deny</code>: traffic từ ngoài network đi vào mà không firewall rule nào cho phép thì được qua hay bị chặn.'),
        defaultEgressPolicy: t('<code>Allow</code> or <code>Deny</code>: the same for outbound traffic, including traffic to another VM of the network. When both policies are <code>Deny</code>, that traffic needs an <code>Egress</code> rule and an <code>Ingress</code> rule.', '<code>Allow</code> hoặc <code>Deny</code>: tương tự cho traffic đi ra, kể cả traffic tới VM khác trong network. Khi cả hai chính sách là <code>Deny</code>, traffic đó cần một rule <code>Egress</code> và một rule <code>Ingress</code>.'),
        publicIpv6Subnet: t('The public IPv6 <code>/64</code> of the network. <code>null</code> when it has none.', 'Dải IPv6 công khai <code>/64</code> của network. <code>null</code> nếu không có.'),
      },
      example: network,
    },
    {
      id: 'list-networks', method: 'GET', path: '/v1/tenant/networks',
      title: t('List networks', 'Liệt kê network'),
      intro: t(
        '<p>Returns your networks as an array of <a href="#network-object">network objects</a>. Deleted networks are not in the list.</p><p>Your account may already have a <a href="/docs/guides/network/#your-default-network">network named <code>default</code></a>, with public IPv6.</p>',
        '<p>Trả về các network của bạn dưới dạng mảng <a href="#network-object">object network</a>. Network đã xoá không có trong danh sách.</p><p>Tài khoản của bạn có thể đã có sẵn một <a href="/vi/docs/guides/network/#network-mặc-định-của-bạn">network tên <code>default</code></a>, bật IPv6 công khai.</p>',
      ),
      responses: [['200', [network]]],
    },
    {
      id: 'create-network', method: 'POST', path: '/v1/tenant/networks',
      title: t('Create a network', 'Tạo network'),
      intro: t(
        '<p>Starts creating a network and returns its id at once. <a href="#get-network">Read the network</a> every 15 to 30 seconds until its <code>status</code> is <code>Created</code>. It can show <code>Pending</code> or <code>Unknown</code> for a while on the way.</p><p>The default policies and public IPv6 cannot be changed later.</p>',
        '<p>Bắt đầu tạo một network và trả ngay id của nó. <a href="#get-network">Đọc network</a> mỗi 15 tới 30 giây cho tới khi <code>status</code> là <code>Created</code>. Trong lúc đó nó có thể hiện <code>Pending</code> hoặc <code>Unknown</code> một lúc.</p><p>Chính sách mặc định và IPv6 công khai không đổi được về sau.</p>',
      ),
      body: {
        name: t('Up to 100 letters, digits, hyphens and underscores, starting with a letter or digit. Unique among your networks; a network that is being deleted still holds its name.', 'Tối đa 100 chữ, số, dấu gạch nối và gạch dưới, bắt đầu bằng chữ hoặc số. Không trùng giữa các network của bạn; network đang xoá vẫn giữ tên của nó.'),
        clusterId: t('From <code>GET /v1/clusters</code>.', 'Lấy từ <code>GET /v1/clusters</code>.'),
        cidr: t('IPv4 range, for example <code>10.0.1.0/24</code>, with a prefix of <code>/30</code> or shorter. It must not overlap another of your networks. Left out, a range is picked for you.', 'Dải IPv4, ví dụ <code>10.0.1.0/24</code>, số prefix không quá <code>30</code>. Không được chồng lên network khác của bạn. Bỏ trống thì hệ thống tự chọn dải.'),
        defaultIngressPolicy: t('A number: <code>0</code> allow, <code>1</code> deny. Default <code>1</code>. It does not block traffic between VMs of the network, unless the outbound policy is <code>1</code> too.', 'Là số: <code>0</code> cho qua, <code>1</code> chặn. Mặc định <code>1</code>. Nó không chặn traffic giữa các VM cùng network, trừ khi chính sách chiều ra cũng là <code>1</code>.'),
        defaultEgressPolicy: t('A number: <code>0</code> allow, <code>1</code> deny. Default <code>0</code>. With <code>1</code>, VMs of the network also reach each other only where an Egress rule allows it, and an Ingress rule too when the inbound policy is <code>1</code>.', 'Là số: <code>0</code> cho qua, <code>1</code> chặn. Mặc định <code>0</code>. Với <code>1</code>, các VM cùng network cũng chỉ tới được nhau ở chỗ có rule Egress cho phép, thêm rule Ingress khi chính sách chiều vào cũng là <code>1</code>.'),
        enablePublicIpv6: t('Gives the network a public <code>/64</code>, and its VMs public IPv6 addresses. Default <code>false</code>. With it, <code>cidr</code> must be inside <code>10.0.0.0/8</code>, <code>172.16.0.0/12</code> or <code>192.168.0.0/16</code>.', 'Cấp cho network một dải <code>/64</code> công khai, và các VM trong đó có địa chỉ IPv6 công khai. Mặc định <code>false</code>. Khi bật, <code>cidr</code> phải nằm trong <code>10.0.0.0/8</code>, <code>172.16.0.0/12</code> hoặc <code>192.168.0.0/16</code>.'),
      },
      errors: [
        invalid('A field is missing or not valid. <code>title</code> says which.', 'Thiếu field hoặc field không hợp lệ. <code>title</code> nói field nào.'),
        [404, 'CLUSTER_NOT_FOUND', t('No such cluster.', 'Không có cluster đó.')],
        networkNameTaken,
        [422, 'NETWORK_CIDR_OVERLAP', t('<code>cidr</code> overlaps another of your networks.', '<code>cidr</code> chồng lên một network khác của bạn.')],
        [422, 'NETWORK_QUOTA_EXCEEDED', t('You already have as many networks as allowed (<a href="/docs/concepts/quotas/">account limits</a>).', 'Bạn đã có đủ số network được phép (<a href="/vi/docs/concepts/quotas/">giới hạn tài khoản</a>).')],
        [422, 'IPV6_QUOTA_EXCEEDED', t('You already have as many networks with public IPv6 as allowed.', 'Bạn đã có đủ số network bật IPv6 công khai được phép.')],
        [422, 'IPV6_NOT_AVAILABLE', t('The cluster has no public IPv6, or no free range is left.', 'Cluster không có IPv6 công khai, hoặc đã hết dải trống.')],
      ],
      request: { body: { name: 'api-demo', clusterId: 'singapore01' } },
      responses: [['202', { networkId: NETWORK }], error(409, 'NETWORK_NAME_TAKEN', "Network name 'api-demo' is already taken.")],
    },
    {
      id: 'get-network', method: 'GET', path: '/v1/tenant/networks/{networkId}',
      title: t('Get a network', 'Xem một network'),
      intro: t(
        '<p>Returns one <a href="#network-object">network object</a>.</p><p>A deleted network can still be read by its id, with <code>status</code> <code>Deleted</code>.</p>',
        '<p>Trả về một <a href="#network-object">object network</a>.</p><p>Network đã xoá vẫn đọc được bằng id, với <code>status</code> là <code>Deleted</code>.</p>',
      ),
      errors: [networkNotFound],
      responses: [['200', network], error(404, 'NETWORK_NOT_FOUND', 'Network not found.')],
    },
    {
      id: 'rename-network', method: 'PATCH', path: '/v1/tenant/networks/{networkId}',
      title: t('Rename a network', 'Đổi tên network'),
      intro: t('<p>Changes the name. Nothing else about a network can be changed with this request.</p>', '<p>Đổi tên. Request này không đổi được gì khác của network.</p>'),
      body: { name: t('Same rules as at creation.', 'Cùng quy tắc như lúc tạo.') },
      errors: [
        invalid('The name is missing or not valid.', 'Thiếu tên hoặc tên không hợp lệ.'),
        networkNotFound,
        networkNameTaken,
        [422, 'NETWORK_INVALID_STATE', t('The network is being deleted or is deleted.', 'Network đang bị xoá hoặc đã xoá.')],
      ],
      request: { body: { name: 'backend' } },
      responses: [['204', null]],
    },
    {
      id: 'delete-network', method: 'DELETE', path: '/v1/tenant/networks/{networkId}',
      title: t('Delete a network', 'Xoá network'),
      intro: t(
        '<p>Deletes a network and its firewall rules. Delete its load balancers and VMs first.</p><p>Deleting a network that is <code>Deleting</code> or <code>Deleted</code> answers <code>202</code> again.</p>',
        '<p>Xoá network cùng các firewall rule của nó. Hãy xoá load balancer và VM trong network trước.</p><p>Xoá một network đang <code>Deleting</code> hoặc đã <code>Deleted</code> vẫn trả <code>202</code>.</p>',
      ),
      errors: [
        networkNotFound,
        [422, 'NETWORK_NOT_EMPTY', t('The network still has VMs or load balancers, including ones still being deleted.', 'Network vẫn còn VM hoặc load balancer, kể cả cái đang bị xoá dở.')],
        [422, 'NETWORK_INVALID_STATE', t('The network is still <code>Creating</code>.', 'Network còn đang <code>Creating</code>.')],
      ],
      responses: [['202', null], error(422, 'NETWORK_NOT_EMPTY', 'Cannot delete a network that still has VMs.')],
    },
  ],
};

export const firewallRules = {
  id: 'firewall-rules',
  title: t('Firewall rules', 'Firewall rule'),
  ops: [
    {
      id: 'list-firewall-rules', method: 'GET', path: '/v1/tenant/networks/{networkId}/firewall-rules',
      title: t('List firewall rules', 'Liệt kê firewall rule'),
      intro: t(
        '<p>The rules of one network. A rule cannot be read on its own: find it in this list. Deleted rules are not in it.</p>',
        '<p>Các rule của một network. Không đọc riêng được một rule: hãy tìm nó trong danh sách này. Rule đã xoá không có trong danh sách.</p>',
      ),
      fields: {
        direction: t('<code>Ingress</code> or <code>Egress</code>.', '<code>Ingress</code> hoặc <code>Egress</code>.'),
        protocol: t('<code>TCP</code>, <code>UDP</code>, <code>ICMP</code> or <code>All</code>.', '<code>TCP</code>, <code>UDP</code>, <code>ICMP</code> hoặc <code>All</code>.'),
        startPort: t('<code>null</code> for <code>ICMP</code> and <code>All</code>.', '<code>null</code> với <code>ICMP</code> và <code>All</code>.'),
        endPort: t('<code>null</code> for <code>ICMP</code> and <code>All</code>.', '<code>null</code> với <code>ICMP</code> và <code>All</code>.'),
        cidr: t('The source for <code>Ingress</code>, the destination for <code>Egress</code>.', 'Nguồn với <code>Ingress</code>, đích với <code>Egress</code>.'),
        externalId: t('The name of the rule on the infrastructure. <code>null</code> before it is there.', 'Tên của rule trên hạ tầng. <code>null</code> khi rule chưa có ở đó.'),
        status: t(
          '<code>Creating</code>, <code>Deleting</code> while an action runs. <code>enabled</code>: the rule is in place. <code>disabled</code> or <code>logged</code>: the rule was changed outside OpenViCloud. <code>Unknown</code>: its state has not been read. <code>NotFound</code>: not found on the infrastructure. <code>Failed</code>: the create gave up before the rule existed. A <code>Deleted</code> rule is not in the list.',
          '<code>Creating</code>, <code>Deleting</code> khi một thao tác đang chạy. <code>enabled</code>: rule đã được đặt. <code>disabled</code> hoặc <code>logged</code>: rule đã bị đổi bên ngoài OpenViCloud. <code>Unknown</code>: chưa đọc được trạng thái. <code>NotFound</code>: không thấy trên hạ tầng. <code>Failed</code>: yêu cầu tạo bỏ cuộc trước khi có rule. Rule <code>Deleted</code> không có trong danh sách.',
        ),
        requestFailureReason: t('Why a create or a delete of the rule gave up.', 'Vì sao một yêu cầu tạo hay xoá rule đã bỏ cuộc.'),
        requestFailedAt: failedAt,
      },
      errors: [networkNotFound],
      responses: [['200', [rule]]],
    },
    {
      id: 'create-firewall-rule', method: 'POST', path: '/v1/tenant/networks/{networkId}/firewall-rules',
      title: t('Create a firewall rule', 'Tạo firewall rule'),
      intro: t(
        '<p>Adds a rule that allows some traffic. What no rule allows follows the default policy of the network.</p><p>The answer is <code>201</code>, but the rule is still <code>Creating</code>. <a href="#list-firewall-rules">List the rules</a> until it is <code>enabled</code>.</p><p>A rule cannot be edited: delete it and create another. The network must be <code>Created</code>.</p>',
        '<p>Thêm một rule cho phép một phần traffic. Phần không rule nào cho phép thì theo chính sách mặc định của network.</p><p>Câu trả lời là <code>201</code>, nhưng rule còn đang <code>Creating</code>. <a href="#list-firewall-rules">Liệt kê rule</a> cho tới khi nó là <code>enabled</code>.</p><p>Không sửa được rule: hãy xoá rồi tạo rule khác. Network phải ở <code>Created</code>.</p>',
      ),
      body: {
        direction: t('<code>Ingress</code> (inbound) or <code>Egress</code> (outbound).', '<code>Ingress</code> (đi vào) hoặc <code>Egress</code> (đi ra).'),
        protocol: t('<code>TCP</code>, <code>UDP</code>, <code>ICMP</code> or <code>All</code>. With <code>ICMP</code>, the kind of CIDR picks ICMPv4 or ICMPv6.', '<code>TCP</code>, <code>UDP</code>, <code>ICMP</code> hoặc <code>All</code>. Với <code>ICMP</code>, CIDR là IPv4 hay IPv6 quyết định dùng ICMPv4 hay ICMPv6.'),
        startPort: t('1 to 65535. Required for <code>TCP</code> and <code>UDP</code>; leave it out for <code>ICMP</code> and <code>All</code>.', 'Từ 1 đến 65535. Bắt buộc với <code>TCP</code> và <code>UDP</code>; không gửi với <code>ICMP</code> và <code>All</code>.'),
        endPort: t('Same as <code>startPort</code>, and not below it. For one port, send the same number twice.', 'Như <code>startPort</code>, và không nhỏ hơn nó. Chỉ một cổng thì gửi cùng một số cho cả hai.'),
        cidr: t('An IPv4 or IPv6 range, such as <code>0.0.0.0/0</code> or <code>::/0</code>. An IPv6 range is written from its first address.', 'Một dải IPv4 hoặc IPv6, ví dụ <code>0.0.0.0/0</code> hoặc <code>::/0</code>. Dải IPv6 phải viết từ địa chỉ đầu của dải.'),
      },
      errors: [
        invalid('A field is missing or not valid, or the ports do not fit the protocol.', 'Thiếu field, field không hợp lệ, hoặc cổng không khớp với protocol.'),
        networkNotFound,
        [422, 'FIREWALL_QUOTA_EXCEEDED', t('The network already has as many rules as allowed (<a href="/docs/concepts/quotas/">account limits</a>).', 'Network đã có đủ số rule được phép (<a href="/vi/docs/concepts/quotas/">giới hạn tài khoản</a>).')],
        [422, 'FIREWALL_NETWORK_NOT_READY', t('The network is not <code>Created</code>.', 'Network không ở <code>Created</code>.')],
      ],
      request: { body: { direction: 'Ingress', protocol: 'TCP', startPort: 22, endPort: 22, cidr: '::/0' } },
      responses: [['201', { ruleId: RULE }], error(422, 'FIREWALL_QUOTA_EXCEEDED', 'Firewall rule quota of 20 per network has been reached.')],
    },
    {
      id: 'delete-firewall-rule', method: 'DELETE', path: '/v1/tenant/networks/{networkId}/firewall-rules/{ruleId}',
      title: t('Delete a firewall rule', 'Xoá firewall rule'),
      intro: t(
        '<p>Removes a rule. The answer is <code>204</code>; a rule that is on the infrastructure shows <code>Deleting</code> in the list until it is removed there.</p><p>Deleting a rule that is <code>Deleting</code> or deleted answers <code>204</code> again.</p>',
        '<p>Xoá một rule. Câu trả lời là <code>204</code>; rule đã có trên hạ tầng thì còn hiện <code>Deleting</code> trong danh sách cho tới khi được gỡ ở đó.</p><p>Xoá một rule đang <code>Deleting</code> hoặc đã xoá vẫn trả <code>204</code>.</p>',
      ),
      errors: [
        networkNotFound,
        [404, 'FIREWALL_RULE_NOT_FOUND', t('No such rule on this network.', 'Network này không có rule đó.')],
        [422, 'FIREWALL_RULE_NOT_READY', t('The rule is still <code>Creating</code>.', 'Rule còn đang <code>Creating</code>.')],
      ],
      responses: [['204', null], error(422, 'FIREWALL_RULE_NOT_READY', 'Firewall rule is not yet provisioned. Wait for activation before deleting.')],
    },
  ],
};

export const volumes = {
  id: 'volumes',
  title: t('Volumes', 'Volume'),
  ops: [
    {
      id: 'volume-object',
      title: t('The volume object', 'Object volume'),
      object: 'GET /v1/tenant/volumes',
      intro: t(
        '<p>A volume is a data disk that lives apart from any VM. It is attached to a VM when <code>status</code> is <code>Available</code> and <code>currentAttachedVmId</code> is set. See <a href="/docs/guides/volume/">volumes</a>.</p>',
        '<p>Volume là đĩa dữ liệu tồn tại độc lập với VM. Volume đang gắn vào VM khi <code>status</code> là <code>Available</code> và <code>currentAttachedVmId</code> có giá trị. Xem <a href="/vi/docs/guides/volume/">volume</a>.</p>',
      ),
      fields: {
        id: t('The volume id.', 'Id của volume.'),
        name: t('The name you gave. Two volumes can have the same name.', 'Tên bạn đặt. Hai volume có thể trùng tên.'),
        status: t(
          '<code>Creating</code>, <code>Attaching</code>, <code>Detaching</code>, <code>Deleting</code> while an action runs. <code>Available</code>: the volume exists and no action runs, attached or not. <code>NotFound</code>: not found on the infrastructure. <code>Failed</code>: the create gave up before the volume existed. A <code>Deleted</code> volume is not in the list.',
          '<code>Creating</code>, <code>Attaching</code>, <code>Detaching</code>, <code>Deleting</code> khi một thao tác đang chạy. <code>Available</code>: volume đang có và không có thao tác nào, dù gắn hay không. <code>NotFound</code>: không thấy trên hạ tầng. <code>Failed</code>: yêu cầu tạo bỏ cuộc trước khi có volume. Volume <code>Deleted</code> không có trong danh sách.',
        ),
        currentAttachedVmId: t('The VM last seen using the volume.', 'VM đang dùng volume, theo lần đọc gần nhất.'),
        currentAttachedElsewhere: t('<code>true</code>: a machine outside your VMs is using the volume. It then cannot be attached, detached or deleted.', '<code>true</code>: một máy không nằm trong các VM của bạn đang dùng volume. Khi đó không gắn, gỡ hay xoá được.'),
        desiredAttachedVmId: t('The VM you asked the volume to be attached to.', 'VM bạn đã yêu cầu gắn volume vào.'),
        clusterId: t('The cluster the volume is in.', 'Cluster chứa volume.'),
        volumeOfferingId: t('The volume type.', 'Loại volume.'),
        sizeGb: t('Size in GiB.', 'Dung lượng, tính bằng GiB.'),
        requestFailureReason: t('Why a request on the volume gave up. A later attach or detach that is carried out successfully clears it.', 'Vì sao một yêu cầu trên volume đã bỏ cuộc. Một lần gắn hay gỡ sau đó được thực hiện thành công sẽ xoá giá trị này.'),
        requestFailedAt: failedAt,
        restoredFromBackup: t('Restored from a backup by OpenViCloud. Such a volume is not billed and does not count in your quota; its snapshots are billed as usual.', 'Được OpenViCloud khôi phục từ backup. Volume như vậy không bị tính phí và không tính vào quota; snapshot của nó vẫn bị tính phí như thường.'),
      },
      example: volume,
    },
    {
      id: 'list-volumes', method: 'GET', path: '/v1/tenant/volumes',
      title: t('List volumes', 'Liệt kê volume'),
      intro: t(
        '<p>Returns your volumes as an array of <a href="#volume-object">volume objects</a>, newest first. Deleted volumes are not in the list.</p><p>A volume cannot be read on its own: find it in this list.</p>',
        '<p>Trả về các volume của bạn dưới dạng mảng <a href="#volume-object">object volume</a>, mới nhất đứng đầu. Volume đã xoá không có trong danh sách.</p><p>Không đọc riêng được một volume: hãy tìm nó trong danh sách này.</p>',
      ),
      responses: [['200', [volume]]],
    },
    {
      id: 'create-volume', method: 'POST', path: '/v1/tenant/volumes',
      title: t('Create a volume', 'Tạo volume'),
      intro: t(
        '<p>Starts creating an empty block disk and returns its id at once. <a href="#list-volumes">List the volumes</a> every 15 to 30 seconds while it is <code>Creating</code>.</p><p>A volume is billed per GiB per hour while it exists, attached or not, until its deletion finishes.</p>',
        '<p>Bắt đầu tạo một đĩa block trống và trả ngay id của nó. <a href="#list-volumes">Liệt kê volume</a> mỗi 15 tới 30 giây khi nó còn <code>Creating</code>.</p><p>Volume bị tính phí theo mỗi GiB mỗi giờ khi đang tồn tại, dù gắn hay không, cho tới khi xoá xong.</p>',
      ),
      body: {
        name: t('Up to 100 characters, not blank.', 'Tối đa 100 ký tự, không để trống.'),
        volumeOfferingId: t('The volume type, from <code>GET /v1/volume-offerings</code>.', 'Loại volume, lấy từ <code>GET /v1/volume-offerings</code>.'),
        clusterId: t('From <code>GET /v1/clusters</code>. The volume can only be attached to a VM of this cluster.', 'Lấy từ <code>GET /v1/clusters</code>. Volume chỉ gắn được vào VM cùng cluster này.'),
        sizeGb: t('Size in GiB, above 0.', 'Dung lượng tính bằng GiB, lớn hơn 0.'),
      },
      // The validator requires it; the contract does not mark it.
      alsoRequired: ['sizeGb'],
      errors: [
        invalid('A field is missing or not valid. <code>title</code> says which.', 'Thiếu field hoặc field không hợp lệ. <code>title</code> nói field nào.'),
        [404, 'VOLUME_OFFERING_NOT_FOUND', t('No such volume type.', 'Không có loại volume đó.')],
        [404, 'CLUSTER_NOT_FOUND', t('No such cluster.', 'Không có cluster đó.')],
        volumeQuota,
      ],
      request: { body: { name: 'data', volumeOfferingId: 'standard', clusterId: 'singapore01', sizeGb: 20 } },
      responses: [['202', { volumeId: VOLUME }], error(422, 'VOLUME_QUOTA_EXCEEDED', 'Volume quota exceeded (max 10).')],
    },
    {
      id: 'attach-volume', method: 'POST', path: '/v1/tenant/volumes/{volumeId}/attach',
      title: t('Attach a volume', 'Gắn volume'),
      intro: t(
        '<p>Attaches a volume to one VM of the same cluster. It also works while the VM is running. The volume shows <code>Attaching</code> until it is done.</p><p>Attaching again to the VM it is already on, or going to, answers <code>202</code>.</p>',
        '<p>Gắn volume vào một VM cùng cluster. Gắn được cả khi VM đang chạy. Volume hiện <code>Attaching</code> cho tới khi xong.</p><p>Gắn lại vào đúng VM đang gắn, hoặc đang gắn dở, vẫn trả <code>202</code>.</p>',
      ),
      body: { vmId: t('The VM.', 'VM.') },
      errors: [
        invalid('<code>vmId</code> is missing or not a UUID.', 'Thiếu <code>vmId</code> hoặc nó không phải UUID.'),
        volumeNotFound,
        [404, 'VM_NOT_FOUND', t('The VM does not exist or is not in your account.', 'VM không tồn tại hoặc không thuộc tài khoản của bạn.')],
        [422, 'VOLUME_INVALID_STATE', t('The volume is not <code>Available</code>, or it is already used by another machine.', 'Volume không ở <code>Available</code>, hoặc đang được máy khác dùng.')],
        [422, 'VM_INVALID_STATUS', t('The VM is not <code>Running</code>, <code>Ready</code>, <code>Stopped</code>, <code>Frozen</code> or <code>Starting</code>.', 'VM không ở <code>Running</code>, <code>Ready</code>, <code>Stopped</code>, <code>Frozen</code> hay <code>Starting</code>.')],
        [422, 'VOLUME_CLUSTER_MISMATCH', t('The volume and the VM are in different clusters.', 'Volume và VM nằm ở hai cluster khác nhau.')],
      ],
      request: { body: { vmId: ids.vmId } },
      responses: [['202', null], error(422, 'VOLUME_CLUSTER_MISMATCH', 'Volume and VM must be in the same cluster.')],
    },
    {
      id: 'detach-volume', method: 'POST', path: '/v1/tenant/volumes/{volumeId}/detach',
      title: t('Detach a volume', 'Gỡ volume'),
      intro: t(
        '<p>Takes the volume off its VM and keeps it. It shows <code>Detaching</code> until it is done.</p><p>On a volume that is <code>Detaching</code>, or is not attached and has no action running, it answers <code>202</code> and does nothing.</p>',
        '<p>Gỡ volume khỏi VM và giữ volume lại. Volume hiện <code>Detaching</code> cho tới khi xong.</p><p>Với volume đang <code>Detaching</code>, hoặc không gắn vào đâu và không có thao tác nào đang chạy, lệnh trả <code>202</code> và không làm gì.</p>',
      ),
      errors: [
        volumeNotFound,
        [422, 'VOLUME_INVALID_STATE', t('The volume cannot be detached as it is now, for example another action is running on it, or a machine outside your VMs is using it.', 'Volume đang ở tình trạng không gỡ được, ví dụ đang có thao tác khác trên nó, hoặc một máy ngoài các VM của bạn đang dùng nó.')],
      ],
      responses: [['202', null]],
    },
    {
      id: 'delete-volume', method: 'DELETE', path: '/v1/tenant/volumes/{volumeId}',
      title: t('Delete a volume', 'Xoá volume'),
      intro: t(
        '<p>Deletes a volume and its data. Detach it and delete its snapshots first. A <code>Failed</code> or <code>NotFound</code> volume can also be deleted.</p><p>Deleting a volume that is <code>Deleting</code> or deleted answers <code>202</code> again.</p>',
        '<p>Xoá volume cùng dữ liệu trên đó. Hãy gỡ volume và xoá các snapshot của nó trước. Volume <code>Failed</code> hay <code>NotFound</code> cũng xoá được.</p><p>Xoá một volume đang <code>Deleting</code> hoặc đã xoá vẫn trả <code>202</code>.</p>',
      ),
      errors: [
        volumeNotFound,
        [422, 'VOLUME_INVALID_STATE', t('The volume is attached, or another action is running on it.', 'Volume đang gắn, hoặc đang có thao tác khác trên nó.')],
        [422, 'VOLUME_HAS_SNAPSHOTS', t('The volume still has a snapshot that is <code>Creating</code> or <code>Available</code>.', 'Volume còn snapshot đang <code>Creating</code> hoặc <code>Available</code>.')],
      ],
      responses: [['202', null], error(422, 'VOLUME_HAS_SNAPSHOTS', "Delete the volume's snapshots before the volume.")],
    },
  ],
};

export const volumeSnapshots = {
  id: 'volume-snapshots',
  title: t('Volume snapshots', 'Snapshot của volume'),
  ops: [
    {
      id: 'list-volume-snapshots', method: 'GET', path: '/v1/tenant/volumes/{volumeId}/snapshots',
      title: t('List volume snapshots', 'Liệt kê snapshot của volume'),
      intro: t(
        '<p>The snapshots of one volume, newest first. A snapshot cannot be read on its own: find it in this list.</p>',
        '<p>Các snapshot của một volume, mới nhất đứng đầu. Không đọc riêng được một snapshot: hãy tìm nó trong danh sách này.</p>',
      ),
      fields: {
        volumeId: t('The volume it was taken from.', 'Volume được chụp.'),
        status: t(
          '<code>Creating</code>, <code>Deleting</code> while an action runs. <code>Available</code>: ready to restore. <code>NotFound</code>: not found on the infrastructure. <code>Failed</code>: the create gave up before the snapshot existed. A <code>Deleted</code> snapshot is not in the list.',
          '<code>Creating</code>, <code>Deleting</code> khi một thao tác đang chạy. <code>Available</code>: khôi phục được. <code>NotFound</code>: không thấy trên hạ tầng. <code>Failed</code>: yêu cầu tạo bỏ cuộc trước khi có snapshot. Snapshot <code>Deleted</code> không có trong danh sách.',
        ),
        externalId: t('The name of the snapshot on the infrastructure. <code>null</code> before it is there.', 'Tên của snapshot trên hạ tầng. <code>null</code> khi snapshot chưa có ở đó.'),
        requestFailureReason: t('Why a create or a delete of the snapshot gave up.', 'Vì sao một yêu cầu tạo hay xoá snapshot đã bỏ cuộc.'),
        requestFailedAt: failedAt,
      },
      errors: [volumeNotFound],
      responses: [['200', [volumeSnapshot]]],
    },
    {
      id: 'create-volume-snapshot', method: 'POST', path: '/v1/tenant/volumes/{volumeId}/snapshots',
      title: t('Create a volume snapshot', 'Tạo snapshot của volume'),
      intro: t(
        '<p>Saves the volume as it is now. The volume must be <code>Available</code>, attached or not.</p><p><a href="#list-volume-snapshots">List the snapshots</a> until this one leaves <code>Creating</code>. Each snapshot is billed at a fixed hourly price until its deletion finishes.</p>',
        '<p>Lưu lại volume như hiện tại. Volume phải ở <code>Available</code>, gắn hay không đều được.</p><p><a href="#list-volume-snapshots">Liệt kê snapshot</a> cho tới khi snapshot này rời <code>Creating</code>. Mỗi snapshot bị tính một giá cố định theo giờ cho tới khi xoá xong.</p>',
      ),
      body: { name: t('Up to 100 characters, not blank.', 'Tối đa 100 ký tự, không để trống.') },
      errors: [
        invalid('The name is not valid.', 'Tên không hợp lệ.'),
        volumeNotFound,
        [422, 'VOLUME_INVALID_STATE', t('The volume is not <code>Available</code>.', 'Volume không ở <code>Available</code>.')],
        [422, 'VOLUME_SNAPSHOT_QUOTA_EXCEEDED', t('The volume already has as many snapshots as allowed (<a href="/docs/concepts/quotas/">account limits</a>).', 'Volume đã có đủ số snapshot được phép (<a href="/vi/docs/concepts/quotas/">giới hạn tài khoản</a>).')],
      ],
      request: { body: { name: 'before-upgrade' } },
      responses: [['202', { snapshotId: ids.snapshotId }], error(422, 'VOLUME_SNAPSHOT_QUOTA_EXCEEDED', 'Snapshot quota exceeded (max 3 per volume).')],
    },
    {
      id: 'restore-volume-snapshot', method: 'POST', path: '/v1/tenant/volumes/{volumeId}/snapshots/{snapshotId}/restore',
      title: t('Restore a volume snapshot', 'Khôi phục snapshot của volume'),
      intro: t(
        '<p>Creates a <b>new</b> volume from the snapshot, with the cluster, type and size of the original. The original volume and the snapshot do not change.</p><p>The new volume is <code>Creating</code> at first, counts in your volume quota and is billed like any volume.</p>',
        '<p>Tạo một volume <b>mới</b> từ snapshot, cùng cluster, loại và dung lượng với volume gốc. Volume gốc và snapshot giữ nguyên.</p><p>Volume mới lúc đầu ở <code>Creating</code>, tính vào quota volume và bị tính phí như mọi volume.</p>',
      ),
      params: { snapshotId: t('A snapshot of that volume.', 'Một snapshot của volume đó.') },
      body: { name: t('Name of the new volume. Up to 100 characters, not blank.', 'Tên của volume mới. Tối đa 100 ký tự, không để trống.') },
      errors: [
        invalid('The name is not valid.', 'Tên không hợp lệ.'),
        volumeNotFound,
        volumeSnapshotNotFound,
        [422, 'VOLUME_SNAPSHOT_INVALID_STATE', t('The snapshot is not <code>Available</code>.', 'Snapshot không ở <code>Available</code>.')],
        volumeQuota,
      ],
      request: { body: { name: 'data-restored' } },
      responses: [['202', { newVolumeId: RESTORED_VOLUME }], error(422, 'VOLUME_QUOTA_EXCEEDED', 'Volume quota exceeded (max 10).')],
    },
    {
      id: 'delete-volume-snapshot', method: 'DELETE', path: '/v1/tenant/volumes/{volumeId}/snapshots/{snapshotId}',
      title: t('Delete a volume snapshot', 'Xoá snapshot của volume'),
      intro: t(
        '<p>Deletes a snapshot. A <code>Failed</code> or <code>NotFound</code> snapshot can also be deleted.</p><p>Deleting a snapshot that is <code>Deleting</code> or deleted answers <code>202</code> again.</p>',
        '<p>Xoá một snapshot. Snapshot <code>Failed</code> hay <code>NotFound</code> cũng xoá được.</p><p>Xoá một snapshot đang <code>Deleting</code> hoặc đã xoá vẫn trả <code>202</code>.</p>',
      ),
      params: { snapshotId: t('A snapshot of that volume.', 'Một snapshot của volume đó.') },
      errors: [
        volumeNotFound,
        volumeSnapshotNotFound,
        [422, 'VOLUME_SNAPSHOT_INVALID_STATE', t('The snapshot is still <code>Creating</code>.', 'Snapshot còn đang <code>Creating</code>.')],
      ],
      responses: [['202', null]],
    },
  ],
};

const listenerNotes = {
  listeners: t('1 to 10 listeners. No two with the same protocol and port.', 'Từ 1 đến 10 listener. Không có hai listener trùng cả protocol và cổng.'),
  'listeners[].protocol': t('<code>TCP</code> or <code>UDP</code>.', '<code>TCP</code> hoặc <code>UDP</code>.'),
  'listeners[].port': t('The port on the load balancer, 1 to 65535.', 'Cổng trên load balancer, từ 1 đến 65535.'),
  'listeners[].targetPort': t('The port on the VMs, 1 to 65535.', 'Cổng trên các VM, từ 1 đến 65535.'),
  backends: t('1 to 20 different VMs.', 'Từ 1 đến 20 VM khác nhau.'),
  'backends[].vmId': t('A VM of yours on the network of the load balancer. It cannot be <code>Creating</code>, <code>Deleting</code>, <code>Deleted</code>, <code>Failed</code>, <code>NotFound</code> or <code>Unknown</code>; a <code>Stopped</code> VM is accepted.', 'Một VM của bạn trong network của load balancer. VM không được ở <code>Creating</code>, <code>Deleting</code>, <code>Deleted</code>, <code>Failed</code>, <code>NotFound</code> hay <code>Unknown</code>; VM <code>Stopped</code> vẫn chọn được.'),
};

// The validators require all of them; the contract marks none.
const specRequired = ['listeners', 'listeners[].protocol', 'listeners[].port', 'listeners[].targetPort', 'backends', 'backends[].vmId'];

export const loadBalancers = {
  id: 'load-balancers',
  title: t('Load balancers', 'Load balancer'),
  ops: [
    {
      id: 'load-balancer-object',
      title: t('The load balancer object', 'Object load balancer'),
      object: 'GET /v1/tenant/load-balancers/{loadBalancerId}',
      intro: t(
        '<p>A load balancer puts one public IPv6 address in front of VMs of a network. It passes TCP and UDP through; it does not read HTTP or end TLS. See <a href="/docs/guides/load-balancer/">load balancers</a>.</p><p>Health checks are on. The API does not report the health of each VM. A load balancer does not add to your bill.</p>',
        '<p>Load balancer đặt một địa chỉ IPv6 công khai trước các VM của một network. Nó chuyển tiếp TCP và UDP; nó không đọc HTTP và không kết thúc TLS. Xem <a href="/vi/docs/guides/load-balancer/">load balancer</a>.</p><p>Health check được bật sẵn. API không trả trạng thái sức khoẻ của từng VM. Load balancer không làm tăng hoá đơn.</p>',
      ),
      fields: {
        id: t('The load balancer id.', 'Id của load balancer.'),
        name: t('Unique among your load balancers.', 'Không trùng giữa các load balancer của bạn.'),
        networkId: t('Its network.', 'Network của nó.'),
        clusterId: t('The cluster of that network.', 'Cluster của network đó.'),
        vip: t('Its public IPv6 address, picked for you inside the <code>/64</code> of the network. There is no IPv4 address.', 'Địa chỉ IPv6 công khai, được chọn sẵn trong dải <code>/64</code> của network. Không có địa chỉ IPv4.'),
        listeners: t('The listeners you last asked for.', 'Các listener bạn yêu cầu lần gần nhất.'),
        'listeners[].protocol': t('<code>TCP</code> or <code>UDP</code>.', '<code>TCP</code> hoặc <code>UDP</code>.'),
        'listeners[].port': t('The port on the load balancer.', 'Cổng trên load balancer.'),
        'listeners[].targetPort': t('The port on the VMs.', 'Cổng trên các VM.'),
        backends: t('The VMs you last asked for. Each listener sends to all of them.', 'Các VM bạn yêu cầu lần gần nhất. Mỗi listener chuyển tới tất cả các VM này.'),
        'backends[].vmId': t('The VM.', 'VM.'),
        status: t(
          '<code>Creating</code>, <code>Updating</code>, <code>Deleting</code> while an action runs. <code>Available</code>: it exists and no action runs. <code>NotFound</code>: not found on the infrastructure. <code>Failed</code>: the create gave up before the load balancer existed. <code>Deleted</code>: gone.',
          '<code>Creating</code>, <code>Updating</code>, <code>Deleting</code> khi một thao tác đang chạy. <code>Available</code>: đang có và không có thao tác nào. <code>NotFound</code>: không thấy trên hạ tầng. <code>Failed</code>: yêu cầu tạo bỏ cuộc trước khi có load balancer. <code>Deleted</code>: đã xoá.',
        ),
        requestFailureReason: t('Why a request on the load balancer gave up. A later create, update or delete that succeeds clears it.', 'Vì sao một yêu cầu trên load balancer đã bỏ cuộc. Một lần tạo, cập nhật hay xoá sau đó thành công sẽ xoá giá trị này.'),
        requestFailedAt: failedAt,
      },
      example: loadBalancer,
    },
    {
      id: 'list-load-balancers', method: 'GET', path: '/v1/tenant/load-balancers',
      title: t('List load balancers', 'Liệt kê load balancer'),
      intro: t(
        '<p>Returns your load balancers as an array of <a href="#load-balancer-object">load balancer objects</a>, newest first. Deleted ones are not in the list.</p>',
        '<p>Trả về các load balancer của bạn dưới dạng mảng <a href="#load-balancer-object">object load balancer</a>, mới nhất đứng đầu. Cái đã xoá không có trong danh sách.</p>',
      ),
      responses: [['200', [loadBalancer]]],
    },
    {
      id: 'create-load-balancer', method: 'POST', path: '/v1/tenant/load-balancers',
      title: t('Create a load balancer', 'Tạo load balancer'),
      intro: t(
        '<p>Starts creating a load balancer and returns its id at once. <a href="#get-load-balancer">Read it</a> every 15 to 30 seconds while it is <code>Creating</code>.</p><p>The network must be <code>Created</code> and have public IPv6.</p><p>The firewall of the network checks the <b>target</b> port. A new network blocks inbound traffic, so <a href="#create-firewall-rule">add an Ingress rule</a> for each target port.</p>',
        '<p>Bắt đầu tạo một load balancer và trả ngay id của nó. <a href="#get-load-balancer">Đọc lại</a> mỗi 15 tới 30 giây khi nó còn <code>Creating</code>.</p><p>Network phải ở <code>Created</code> và bật IPv6 công khai.</p><p>Firewall của network xét theo <b>target port</b>. Network mới chặn chiều vào, nên hãy <a href="#create-firewall-rule">thêm rule Ingress</a> cho từng target port.</p>',
      ),
      body: {
        name: t('Up to 100 letters, digits, hyphens and underscores, starting with a letter or digit. Unique among your load balancers; one that is being deleted still holds its name.', 'Tối đa 100 chữ, số, dấu gạch nối và gạch dưới, bắt đầu bằng chữ hoặc số. Không trùng giữa các load balancer của bạn; cái đang xoá vẫn giữ tên của nó.'),
        networkId: t('A <code>Created</code> network of yours with public IPv6. It cannot be changed later.', 'Một network <code>Created</code> của bạn có IPv6 công khai. Không đổi được về sau.'),
        ...listenerNotes,
      },
      alsoRequired: specRequired,
      errors: [
        invalid('A field is missing or not valid. <code>title</code> says which.', 'Thiếu field hoặc field không hợp lệ. <code>title</code> nói field nào.'),
        [404, 'NETWORK_NOT_FOUND', t('No such network in your account.', 'Tài khoản của bạn không có network đó.')],
        loadBalancerNameTaken,
        [409, 'LOAD_BALANCER_VIP_CONFLICT', t('Another load balancer of this network took the same address at the same moment. Send the request again.', 'Một load balancer khác của network này vừa lấy cùng địa chỉ. Gửi lại request.')],
        [422, 'LOAD_BALANCER_NEEDS_PUBLIC_IPV6', t('The network has no public IPv6.', 'Network không có IPv6 công khai.')],
        [422, 'NETWORK_INVALID_STATE', t('The network is not <code>Created</code>.', 'Network không ở <code>Created</code>.')],
        backendInvalid,
        [422, 'LOAD_BALANCER_QUOTA_EXCEEDED', t('You already have as many load balancers as allowed (<a href="/docs/concepts/quotas/">account limits</a>).', 'Bạn đã có đủ số load balancer được phép (<a href="/vi/docs/concepts/quotas/">giới hạn tài khoản</a>).')],
      ],
      request: { body: { name: 'web', networkId: IPV6_NETWORK, listeners: [{ protocol: 'TCP', port: 80, targetPort: 8080 }], backends: [{ vmId: WEB_1 }, { vmId: WEB_2 }] } },
      responses: [['202', { loadBalancerId: LOAD_BALANCER }], error(422, 'LOAD_BALANCER_NEEDS_PUBLIC_IPV6', 'A load balancer needs a network with public IPv6.')],
    },
    {
      id: 'get-load-balancer', method: 'GET', path: '/v1/tenant/load-balancers/{loadBalancerId}',
      title: t('Get a load balancer', 'Xem một load balancer'),
      intro: t(
        '<p>Returns one <a href="#load-balancer-object">load balancer object</a>.</p><p>A deleted load balancer can still be read by its id, with <code>status</code> <code>Deleted</code>.</p>',
        '<p>Trả về một <a href="#load-balancer-object">object load balancer</a>.</p><p>Load balancer đã xoá vẫn đọc được bằng id, với <code>status</code> là <code>Deleted</code>.</p>',
      ),
      errors: [loadBalancerNotFound],
      responses: [['200', loadBalancer], error(404, 'LOAD_BALANCER_NOT_FOUND', 'Load balancer not found.')],
    },
    {
      id: 'update-load-balancer', method: 'PUT', path: '/v1/tenant/load-balancers/{loadBalancerId}',
      title: t('Replace listeners and VMs', 'Thay listener và VM'),
      intro: t(
        '<p>Replaces <b>all</b> listeners and <b>all</b> VMs, so send the full lists. The load balancer must be <code>Available</code>.</p><p>The answer is <code>204</code>, but the change is still being applied: it shows <code>Updating</code>. If the change gives up, the lists go back to what was in place and <code>requestFailureReason</code> says why.</p><p>Sending the lists it already has, or is being given, answers <code>204</code> and does nothing.</p>',
        '<p>Thay <b>toàn bộ</b> listener và <b>toàn bộ</b> VM, nên hãy gửi đủ hai danh sách. Load balancer phải ở <code>Available</code>.</p><p>Câu trả lời là <code>204</code>, nhưng thay đổi còn đang được áp dụng: load balancer hiện <code>Updating</code>. Nếu việc thay đổi bỏ cuộc, hai danh sách quay về như trước và <code>requestFailureReason</code> nói lý do.</p><p>Gửi đúng danh sách đang có, hoặc đang được áp dụng, thì trả <code>204</code> và không làm gì.</p>',
      ),
      body: listenerNotes,
      alsoRequired: specRequired,
      errors: [
        invalid('A list is missing or not valid. <code>title</code> says which.', 'Thiếu danh sách hoặc danh sách không hợp lệ. <code>title</code> nói cái nào.'),
        loadBalancerNotFound,
        backendInvalid,
        [422, 'LOAD_BALANCER_INVALID_STATE', t('The load balancer is not <code>Available</code>.', 'Load balancer không ở <code>Available</code>.')],
      ],
      request: { body: { listeners: [{ protocol: 'TCP', port: 80, targetPort: 8080 }, { protocol: 'TCP', port: 443, targetPort: 8443 }], backends: [{ vmId: WEB_1 }, { vmId: WEB_2 }] } },
      responses: [['204', null]],
    },
    {
      id: 'rename-load-balancer', method: 'PATCH', path: '/v1/tenant/load-balancers/{loadBalancerId}',
      title: t('Rename a load balancer', 'Đổi tên load balancer'),
      intro: t('<p>Changes the name. The address stays the same.</p>', '<p>Đổi tên. Địa chỉ giữ nguyên.</p>'),
      body: { name: t('Same rules as at creation.', 'Cùng quy tắc như lúc tạo.') },
      errors: [
        invalid('The name is missing or not valid.', 'Thiếu tên hoặc tên không hợp lệ.'),
        loadBalancerNotFound,
        loadBalancerNameTaken,
        [422, 'LOAD_BALANCER_INVALID_STATE', t('The load balancer is being deleted or is deleted.', 'Load balancer đang bị xoá hoặc đã xoá.')],
      ],
      request: { body: { name: 'web-public' } },
      responses: [['204', null]],
    },
    {
      id: 'delete-load-balancer', method: 'DELETE', path: '/v1/tenant/load-balancers/{loadBalancerId}',
      title: t('Delete a load balancer', 'Xoá load balancer'),
      intro: t(
        '<p>Deletes a load balancer. Its VMs are kept. It can be deleted while it is <code>Updating</code>.</p><p>Deleting one that is <code>Deleting</code> or <code>Deleted</code> answers <code>202</code> again.</p>',
        '<p>Xoá load balancer. Các VM của nó được giữ nguyên. Xoá được cả khi đang <code>Updating</code>.</p><p>Xoá một load balancer đang <code>Deleting</code> hoặc đã <code>Deleted</code> vẫn trả <code>202</code>.</p>',
      ),
      errors: [
        loadBalancerNotFound,
        [422, 'LOAD_BALANCER_INVALID_STATE', t('The load balancer is still <code>Creating</code>.', 'Load balancer còn đang <code>Creating</code>.')],
      ],
      responses: [['202', null]],
    },
  ],
};
