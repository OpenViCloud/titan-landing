---
title: Dùng API
description: Gọi thẳng API của OpenViCloud bằng curl và token API — tạo network và VM, gửi lại yêu cầu tạo an toàn, chờ VM chạy, xoá, và đọc lỗi.
---

CLI và Terraform provider gọi cùng một API công khai mà bạn tự gọi được. Trang này đi từng bước bằng `curl`: tạo một network và một VM, chờ VM chạy, rồi xoá cả hai.

## Trước khi bắt đầu

- Base URL là `https://api.openvicloud.com`. Route cho tài nguyên trong tài khoản của bạn bắt đầu bằng `/v1/tenant/`.
- Bạn cần một token API. Tạo ở trang [Token API](/vi/docs/guides/api-tokens/); token bắt đầu bằng `ovc_`.
- Spec OpenAPI ở [https://api.openvicloud.com/swagger/v1/swagger.json](https://api.openvicloud.com/swagger/v1/swagger.json) mô tả các route cùng field của request và câu trả lời. Trong các câu trả lời lỗi, spec chỉ khai `401`: các lỗi mang `code` chưa có trong đó (xem [Lỗi](#lỗi) bên dưới), vài tham số query cũng chưa có. Bạn mở được nó bằng bất kỳ công cụ OpenAPI nào, hay sinh client từ nó.

Đặt token và base URL một lần trong shell:

```bash
export OPENVICLOUD_TOKEN=ovc_...
API=https://api.openvicloud.com
```

Id, địa chỉ và ngày giờ trong các câu trả lời dưới đây lấy từ một tài khoản thử. Của bạn sẽ khác: ở mỗi lệnh gán id, hãy điền id mà chính request của bạn trả về.

## Chọn cluster, cỡ máy và template

Danh sách cluster và danh sách cỡ máy không cần token:

```bash
curl -s "$API/v1/clusters"
```

```text
[{"id":"singapore01","name":"Singapore 01"}]
```

```bash
curl -s "$API/v1/vm-offerings"
```

```text
[{"id":"s","name":"Small","vcpu":1,"memoryMb":2048,"pricePerHour":170},{"id":"m","name":"Medium","vcpu":2,"memoryMb":4096,"pricePerHour":320},{"id":"l","name":"Large","vcpu":4,"memoryMb":8192,"pricePerHour":640},{"id":"xl","name":"Extra Large","vcpu":8,"memoryMb":16384,"pricePerHour":1280}]
```

`pricePerHour` tính bằng VND. Template của một cluster cần token của bạn:

```bash
curl -s "$API/v1/templates?clusterId=singapore01" \
  -H "Authorization: Bearer $OPENVICLOUD_TOKEN"
```

```text
[{"id":"0a5e0000-0000-4000-8000-000000000002","name":"Ubuntu-22.04-Standard","description":"Ubuntu 22.04 LTS general purpose","os":"ubuntu/22.04","diskGb":25}]
```

## Tạo network

```bash
KEY=$(uuidgen)
curl -s -w '\nHTTP %{http_code}\n' -X POST "$API/v1/tenant/networks" \
  -H "Authorization: Bearer $OPENVICLOUD_TOKEN" \
  -H "Idempotency-Key: $KEY" \
  -H "Content-Type: application/json" \
  -d '{"name": "api-demo", "clusterId": "singapore01"}'
```

```text
{"networkId":"980fdcdc-1893-4ff6-8d1d-afcac0434dae"}
HTTP 202
```

Request tạo tài nguyên phải mang header `Idempotency-Key`, mỗi tài nguyên mới một giá trị mới; `uuidgen` tạo giá trị đó. Câu trả lời là `202` chỉ kèm id của tài nguyên mới: network được tạo ở nền. Đọc lại network mỗi 15 tới 30 giây cho tới khi `status` là `Created`: VM chỉ tạo được trong network `Created`. Sau `Creating`, network có thể hiện `Pending` hay `Unknown` một lúc trong khi hạ tầng hoàn tất. Nếu `requestFailureReason` khác `null`, yêu cầu tạo đã bỏ cuộc và nó nói lý do. Ở mọi trạng thái khác `Created`, network không dùng được:

```bash
NETWORK_ID=980fdcdc-1893-4ff6-8d1d-afcac0434dae
curl -s "$API/v1/tenant/networks/$NETWORK_ID" \
  -H "Authorization: Bearer $OPENVICLOUD_TOKEN"
```

```text
{"id":"980fdcdc-1893-4ff6-8d1d-afcac0434dae","name":"api-demo","clusterId":"singapore01","cidr":"10.251.28.0/24","gateway":"10.251.28.1","externalId":"net-980fdcdc-1893-4ff6-8d1d-afcac0434dae","status":"Created","requestFailureReason":null,"requestFailedAt":null,"defaultIngressPolicy":"Deny","defaultEgressPolicy":"Allow","createdAt":"2026-12-05T10:16:30.120477+00:00","publicIpv6Subnet":null}
```

## Tạo VM

```bash
TEMPLATE_ID=0a5e0000-0000-4000-8000-000000000002
KEY=$(uuidgen)
curl -s -w '\nHTTP %{http_code}\n' -X POST "$API/v1/tenant/vms" \
  -H "Authorization: Bearer $OPENVICLOUD_TOKEN" \
  -H "Idempotency-Key: $KEY" \
  -H "Content-Type: application/json" \
  -d "{\"name\": \"api-demo\", \"networkId\": \"$NETWORK_ID\", \"vmOfferingId\": \"s\", \"templateId\": \"$TEMPLATE_ID\"}"
```

```text
{"vmId":"bb2f02a8-2d66-413f-accf-d4210af26bf7"}
HTTP 202
```

### Gửi lại yêu cầu tạo an toàn

Nếu kết nối rớt trước khi bạn nhận câu trả lời, hãy gửi lại đúng request đó, với cùng `KEY`, trong vòng 24 giờ. Bạn nhận lại câu trả lời đầu tiên và không VM thứ hai nào được tạo. Dưới đây lệnh trên được gửi lần thứ hai:

```bash
curl -s -w '\nHTTP %{http_code}\n' -X POST "$API/v1/tenant/vms" \
  -H "Authorization: Bearer $OPENVICLOUD_TOKEN" \
  -H "Idempotency-Key: $KEY" \
  -H "Content-Type: application/json" \
  -d "{\"name\": \"api-demo\", \"networkId\": \"$NETWORK_ID\", \"vmOfferingId\": \"s\", \"templateId\": \"$TEMPLATE_ID\"}"
```

```text
{"vmId":"bb2f02a8-2d66-413f-accf-d4210af26bf7"}
HTTP 202
```

Cùng key mà body khác thì bị từ chối với `422` và mã `IDEMPOTENCY_KEY_REUSED`.

## Chờ VM

```bash
VM_ID=bb2f02a8-2d66-413f-accf-d4210af26bf7
curl -s "$API/v1/tenant/vms/$VM_ID" \
  -H "Authorization: Bearer $OPENVICLOUD_TOKEN"
```

```text
{"id":"bb2f02a8-2d66-413f-accf-d4210af26bf7","name":"api-demo","status":"Running","ipAddress":"10.251.28.2","networkId":"980fdcdc-1893-4ff6-8d1d-afcac0434dae","vmOfferingId":"s","templateId":"0a5e0000-0000-4000-8000-000000000002","clusterId":"singapore01","diskSizeGb":0,"userData":null,"createdAt":"2026-12-05T10:16:33.301866+00:00","publicIpv6Address":null,"requestFailureReason":null,"requestFailedAt":null,"stopTimeoutSeconds":120,"restoredFromBackup":false}
```

Đọc lại VM mỗi 15 tới 30 giây khi `status` còn là `Creating`. `Running` hay `Ready` nghĩa là VM đã chạy. Nếu yêu cầu tạo đã bỏ cuộc, `requestFailureReason` khác `null` và nói lý do; lúc đó `status` là `Failed`, hoặc một trạng thái khác khi VM đã được tạo trên cluster. Mọi trạng thái được giải thích ở [Trạng thái VM](/vi/docs/concepts/vm-states/).

Network và VM đọc được từng cái theo id. Volume, snapshot của volume, snapshot của VM và firewall rule thì không: đọc danh sách (`/v1/tenant/volumes`, `/v1/tenant/volumes/{volumeId}/snapshots`, `/v1/tenant/vms/{vmId}/snapshots`, `/v1/tenant/networks/{networkId}/firewall-rules`) rồi tìm id trong đó.

## Xoá VM và network

```bash
curl -s -w '\nHTTP %{http_code}\n' -X DELETE "$API/v1/tenant/vms/$VM_ID" \
  -H "Authorization: Bearer $OPENVICLOUD_TOKEN"
```

```text

HTTP 202
```

VM hiện `Deleting`, rồi `Deleted`. Khi VM đã `Deleted`, xoá network:

```bash
curl -s -w '\nHTTP %{http_code}\n' -X DELETE "$API/v1/tenant/networks/$NETWORK_ID" \
  -H "Authorization: Bearer $OPENVICLOUD_TOKEN"
```

```text

HTTP 202
```

## Lỗi

Câu trả lời lỗi mang một `code`. Phân biệt lỗi bằng `code`, không bằng câu đi kèm (`title`, hay `message` với hai trạng thái tài khoản ở bảng dưới). Ví dụ:

```json
{"status":422,"title":"Idempotency-Key already used with a different request body.","code":"IDEMPOTENCY_KEY_REUSED"}
```

Các lỗi bạn gặp trước tiên khi gọi thẳng API:

| HTTP | Mã | Ý nghĩa |
|---|---|---|
| 401 | — | Token thiếu, gõ sai, đã hết hạn hay đã bị xoá. Câu trả lời không có nội dung. |
| 400 | `IDEMPOTENCY_KEY_REQUIRED` | Request tạo tài nguyên không có header `Idempotency-Key`. |
| 422 | `IDEMPOTENCY_KEY_REUSED` | Key đã dùng cho một request có body khác. Dùng key mới. |
| 409 | `IDEMPOTENCY_IN_PROGRESS` | Request đầu tiên với key này vẫn đang chạy. Chờ một chút rồi gửi lại đúng request đó với cùng key. |
| 403 | `TENANT_PENDING_APPROVAL` | Tài khoản của bạn đang chờ duyệt: bạn đọc được nhưng chưa tạo hay thay đổi được gì. |
| 403 | `TENANT_SUSPENDED` | Tài khoản của bạn đang bị tạm khoá: bạn đọc được nhưng không thay đổi được gì. |

Các mã khác, theo từng loại tài nguyên, có ở trang [Mã lỗi](/vi/docs/concepts/error-codes/).
