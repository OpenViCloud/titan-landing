---
title: Mã lỗi
description: Các mã lỗi bạn có thể gặp khi dùng portal hoặc API của OpenViCloud, ý nghĩa và cách xử lý.
---

Khi một yêu cầu bị từ chối, OpenViCloud trả về nội dung JSON có trường `code`, ví dụ `VM_QUOTA_EXCEEDED`. Kết nối console bị từ chối sau khi đã mở thì bị đóng, với close code 4000 + mã HTTP (ví dụ 4422) và mã lỗi là lý do đóng. Bảng dưới liệt kê các mã bạn có thể gặp, nhóm theo chủ đề.

## Tài khoản và yêu cầu

| Mã | HTTP | Ý nghĩa | Bạn nên làm gì |
|----|------|---------|----------------|
| `VALIDATION_ERROR` | 400 | Dữ liệu gửi lên không hợp lệ, ví dụ tên quá dài, thiếu trường bắt buộc, hoặc đoạn chữ có [thứ chúng tôi không nhận](#chữ-không-được-nhận). | Đọc trường `title` để biết trường nào sai, sửa rồi gửi lại. |
| `REQUEST_TOO_LARGE` | 413 | Nội dung yêu cầu lớn hơn mức API nhận. | Gửi ít dữ liệu hơn trong một yêu cầu. |
| `IDEMPOTENCY_KEY_REQUIRED` | 400 | Yêu cầu tạo tài nguyên qua API thiếu header `Idempotency-Key`. | Thêm header `Idempotency-Key` với một giá trị mới cho mỗi lần tạo. |
| `IDEMPOTENCY_KEY_REUSED` | 422 | Bạn dùng lại một `Idempotency-Key` cũ cho một yêu cầu có nội dung khác. | Dùng một key mới. |
| `IDEMPOTENCY_IN_PROGRESS` | 409 | Một yêu cầu cùng `Idempotency-Key` đang được xử lý. | Chờ một chút rồi gửi lại đúng yêu cầu đó, với cùng key. |
| `REQUEST_IN_PROGRESS` | 409 | Hai lần ghi giống hệt nhau tới nền tảng cùng lúc. Hôm nay không yêu cầu nào bạn gửi trả mã này: yêu cầu lặp lại khi lần đầu còn chờ (ví dụ bấm đúp nút **Xoá**) được trả lời như lần đầu. | Không cần làm gì. Tải lại trang để xem kết quả. |
| `TENANT_PENDING_APPROVAL` | 403 | Tài khoản của bạn đang chờ duyệt. Bạn chưa tạo hay thay đổi được gì. | Chờ OpenViCloud duyệt. |
| `TENANT_SUSPENDED` | 403 | Tài khoản của bạn đang bị tạm khoá. Bạn không thay đổi được gì. | — |
| `TENANT_NAME_TAKEN` | 409 | Tên tài khoản của bạn (tên đăng nhập, không có thì email) đã thuộc một tài khoản khác, nên tài khoản của bạn không được tạo. | — |
| `NOT_A_MEMBER` | 403 | Bạn không thuộc tài khoản nào. | Đăng nhập bằng tài khoản đã có, hoặc [đăng ký](/vi/docs/guides/sign-up/). |
| `INTERNAL_ERROR` | 500 | Lỗi phía hệ thống. | Thử lại sau ít phút. Nếu vẫn lỗi, liên hệ chúng tôi và gửi kèm mã trong `title`. |

Hai mã trạng thái tài khoản này (`TENANT_PENDING_APPROVAL`, `TENANT_SUSPENDED`) trả về nội dung chỉ có `code` và `message`; khác các mã còn lại trên trang này, không có trường `title` để đọc.

## Chữ không được nhận

Để chữ nguy hiểm không vào hệ thống, tên hay bất kỳ đoạn chữ nào bạn gửi đều bị từ chối với `VALIDATION_ERROR` khi có một trong các thứ sau. Trường `title` nêu tên field, trừ khi chữ bị từ chối là chính tên field hay tên tham số query.

- Một trong các ký tự `<` `>` `'` `"` `;` `\` `$` `{` `}` `|` `&` `=` hoặc dấu backtick, hai dấu gạch nối liền nhau (`--`), hoặc `/*`.
- Tab, xuống dòng hay ký tự điều khiển khác.
- Một trong các từ sau khi đứng riêng, viết hoa hay viết thường: `select`, `insert`, `update`, `delete`, `drop`, `alter`, `create`, `truncate`, `union`, `exec`, `execute`, `grant`, `revoke`. `update server` bị từ chối; `update-server` thì không.

Chữ có dấu, khoảng trắng, dấu chấm, gạch nối và gạch dưới đều được nhận, trừ khi field đó có quy tắc chặt hơn. Các thứ sau không theo danh sách này: tài liệu cloud-init của VM, mật khẩu console, SSH public key, API token hay key của function do bạn tự sinh, ticket console, và giá trị của secret và biến môi trường của function (tên của chúng thì vẫn theo). Chúng vẫn không được có ký tự NUL, và giới hạn của từng field vẫn áp dụng. `Idempotency-Key` thì theo danh sách này, và dài tối đa 255 ký tự.

## Cluster, size và template

| Mã | HTTP | Ý nghĩa | Bạn nên làm gì |
|----|------|---------|----------------|
| `CLUSTER_NOT_FOUND` | 404 | Cluster bạn chọn không tồn tại. | Chọn một cluster trong danh sách. |
| `CLUSTER_UNREACHABLE` | 503 | Không kết nối được tới cluster. | Thử lại sau. |
| `CLUSTER_ERROR` | 503 | Cluster trả về lỗi. | Thử lại sau. |
| `CLUSTER_UNTRUSTED` | 503 | Cluster từ chối kết nối của OpenViCloud. Đây là lỗi phía chúng tôi. | Thử lại sau. |
| `CLUSTER_FINGERPRINT_MISMATCH` | 503 | Chứng chỉ của cluster không đúng như mong đợi. Đây là lỗi phía chúng tôi. | Thử lại sau. |
| `VM_OFFERING_NOT_FOUND` | 404 | Size VM bạn chọn không tồn tại. | Chọn một size khác. |
| `TEMPLATE_NOT_FOUND` | 404 | Template bạn chọn không tồn tại. | Chọn một template khác. |
| `TEMPLATE_NOT_SYNCED` | 422 | Template chưa có ở cluster của VM. | Chọn template khác trong danh sách của cluster đó. |
| `TEMPLATE_UNAVAILABLE` | 422 | Template tạm thời không dùng được ở cluster này. | Chọn template khác, hoặc thử lại sau. |

Kết nối console không tới được cluster thì đóng với mã đóng `4503`, lý do đóng là một trong các mã `503` ở trên.

## VM, snapshot VM, phiên SSH và console

| Mã | HTTP | Ý nghĩa | Bạn nên làm gì |
|----|------|---------|----------------|
| `VM_QUOTA_EXCEEDED` | 422 | Bạn đã dùng hết số VM được phép. | Xoá bớt VM, xem [giới hạn](/vi/docs/concepts/quotas/). |
| `VM_NAME_TAKEN` | 409 | Bạn đã có một VM khác cùng tên. | Chọn tên khác. |
| `VM_NOT_FOUND` | 404 | VM không tồn tại, hoặc không thuộc tài khoản của bạn. | Tải lại danh sách VM. |
| `VM_INVALID_STATUS` | 422 | VM đang ở trạng thái không cho phép thao tác này. Mã này cũng xuất hiện khi bạn mở phiên SSH hay console tới một VM không ở trạng thái Running hoặc Ready, hoặc đang có lệnh tắt, xoá hay snapshot chờ, và khi bạn bật, tắt, xoá, tạo snapshot, quay về snapshot hay gắn volume cho một VM trong lúc một snapshot của nó đang được tạo hoặc đang quay về, và khi bạn đổi tên hay thời gian dừng của VM đã xoá, hay thêm SSH key vào một VM không ở trạng thái Running, hoặc trong lúc một lần thêm key khác trên VM đó còn đang chạy. | Xem [trạng thái VM](/vi/docs/concepts/vm-states/), chờ VM tới trạng thái phù hợp. |
| `VM_AGENT_NOT_READY` | 422 | Bạn mở phiên SSH hay console trong lúc VM còn đang khởi động, hoặc guest agent của nó không chạy; với console, cả khi VM chưa có user `ubuntu` hay quá bận để trả lời kịp. | Chờ một phút rồi thử lại. Nếu VM đã chạy một lúc mà vẫn gặp, vào bằng SSH để kiểm guest agent. |
| `VM_SSH_NOT_READY` | 422 | Bạn mở phiên SSH trong lúc VM đã chạy nhưng chưa có SSH server nào sẵn sàng nhận kết nối ở cổng 22: VM còn đang khởi động, hoặc SSH server trong VM đã bị tắt. | Chờ một hai phút rồi thử lại. Nếu vẫn gặp, kiểm tra SSH server trong VM có đang chạy không. |
| `VM_SESSION_LIMIT_REACHED` | 422 | Tài khoản của bạn đã mở đủ 5 phiên SSH hoặc console. | Đóng bớt một phiên rồi thử lại. |
| `WEBSOCKET_REQUIRED` | 400 | Route phiên SSH hay console được gọi như request thường, không qua websocket. | Mở phiên từ portal, hoặc bằng `openvicloud vm ssh`. |
| `CONSOLE_TICKET_INVALID` | 401 | Một lần kết nối console mang vé bị thiếu, sai dạng, chưa từng được cấp, đã dùng, quá 30 giây, của VM khác, hoặc do người không còn trong tài khoản của bạn lấy. Portal hiện lỗi này là "Phiên không mở được." | Kết nối lại: mỗi lần kết nối có vé mới. |
| `VM_IS_LOAD_BALANCER_BACKEND` | 422 | Bạn xoá một VM mà một load balancer chưa xoá vẫn đang gửi traffic tới. | Gỡ VM khỏi load balancer trước. |
| `VM_SNAPSHOT_QUOTA_EXCEEDED` | 422 | VM đã có đủ số snapshot tối đa. | Xoá bớt snapshot của VM đó. |
| `VM_SNAPSHOT_NOT_FOUND` | 404 | Snapshot không tồn tại, hoặc không thuộc VM này. | Tải lại danh sách snapshot. |
| `VM_SNAPSHOT_INVALID_STATE` | 422 | Snapshot chưa sẵn sàng để quay về hoặc xoá. | Chờ thao tác đang chạy trên snapshot xong rồi thử lại. |

## Network, firewall và IPv6

| Mã | HTTP | Ý nghĩa | Bạn nên làm gì |
|----|------|---------|----------------|
| `NETWORK_QUOTA_EXCEEDED` | 422 | Bạn đã dùng hết số network được phép. | Xoá bớt network, xem [giới hạn](/vi/docs/concepts/quotas/). |
| `NETWORK_NAME_TAKEN` | 409 | Bạn đã có một network khác cùng tên. | Chọn tên khác. |
| `NETWORK_CIDR_OVERLAP` | 422 | Dải CIDR bạn nhập trùng với một network bạn đang có. | Chọn dải CIDR khác. |
| `NETWORK_NOT_FOUND` | 404 | Network không tồn tại, hoặc không thuộc tài khoản của bạn. | Tải lại danh sách network. |
| `NETWORK_NOT_ACTIVE` | 422 | Network chưa tạo xong nên chưa gắn VM vào được. | Chờ network tạo xong rồi tạo VM. |
| `NETWORK_CLUSTER_MISMATCH` | 422 | Network nằm ở cluster khác với cluster của VM. | Chọn network cùng [cluster](/vi/docs/concepts/cluster/). |
| `NETWORK_NOT_EMPTY` | 422 | Network vẫn còn VM, hoặc còn load balancer chưa xoá xong, nên chưa xoá được. | Xoá các VM và load balancer trên network trước. |
| `NETWORK_INVALID_STATE` | 422 | Network đang ở trạng thái không cho phép thao tác này, ví dụ chưa tạo xong. | Chờ network tạo xong rồi thử lại. |
| `FIREWALL_QUOTA_EXCEEDED` | 422 | Network đã có đủ số firewall rule tối đa. | Xoá bớt rule trên network đó. |
| `FIREWALL_NETWORK_NOT_READY` | 422 | Network chưa tạo xong nên chưa thêm firewall rule được. | Chờ network tạo xong rồi thêm rule. |
| `FIREWALL_RULE_NOT_READY` | 422 | Rule còn đang được tạo nên chưa xoá được. | Chờ rule tạo xong rồi xoá. |
| `FIREWALL_RULE_INVALID_STATE` | 422 | Rule đang ở trạng thái không xoá được. | Tải lại trang để xem trạng thái mới của rule. |
| `FIREWALL_RULE_NOT_FOUND` | 404 | Rule không tồn tại, hoặc thuộc network khác. | Tải lại danh sách rule. |
| `IPV6_QUOTA_EXCEEDED` | 422 | Bạn đã dùng hết số network được bật IPv6 công khai. | Xoá một network đang bật IPv6, hoặc tạo network này không bật IPv6. |
| `IPV6_NOT_AVAILABLE` | 422 | Cluster không có IPv6 công khai, hoặc đã hết dải địa chỉ trống ở cluster đó. | Chọn cluster khác, hoặc tạo network không bật IPv6 công khai. |

## Volume và snapshot volume

| Mã | HTTP | Ý nghĩa | Bạn nên làm gì |
|----|------|---------|----------------|
| `VOLUME_OFFERING_NOT_FOUND` | 404 | Loại volume bạn chọn không tồn tại. | Chọn một loại volume trong danh sách. |
| `VOLUME_QUOTA_EXCEEDED` | 422 | Bạn đã dùng hết số volume được phép. | Xoá bớt volume, xem [giới hạn](/vi/docs/concepts/quotas/). |
| `VOLUME_NOT_FOUND` | 404 | Volume không tồn tại, hoặc không thuộc tài khoản của bạn. | Tải lại danh sách volume. |
| `VOLUME_INVALID_STATE` | 422 | Volume đang ở trạng thái không cho phép thao tác này, ví dụ xoá một volume còn gắn vào VM, hoặc gắn, gỡ, xoá một volume mà máy ngoài portal đang dùng. | Chờ volume xong việc đang làm, hoặc tháo volume khỏi VM trước. |
| `VOLUME_HAS_SNAPSHOTS` | 422 | Volume còn snapshot nên chưa xoá được. | Xoá các snapshot của volume trước. |
| `VOLUME_CLUSTER_MISMATCH` | 422 | Volume và VM nằm ở hai cluster khác nhau. | Chọn VM cùng [cluster](/vi/docs/concepts/cluster/) với volume. |
| `VOLUME_SNAPSHOT_QUOTA_EXCEEDED` | 422 | Volume đã có đủ số snapshot tối đa. | Xoá bớt snapshot của volume đó. |
| `VOLUME_SNAPSHOT_NOT_FOUND` | 404 | Snapshot không tồn tại, hoặc không thuộc volume này. | Tải lại danh sách snapshot. |
| `VOLUME_SNAPSHOT_INVALID_STATE` | 422 | Snapshot chưa sẵn sàng để khôi phục hoặc xoá. | Chờ snapshot tạo xong rồi thử lại. |

## SSH key

| Mã | HTTP | Ý nghĩa | Bạn nên làm gì |
|----|------|---------|----------------|
| `SSH_KEY_EXISTS` | 409 | Bạn đã lưu đúng key này rồi. | Dùng key đã có, hoặc tạo một key mới. |
| `SSH_KEY_NAME_TAKEN` | 409 | Bạn đã có một SSH key khác cùng tên. | Chọn tên khác. |
| `SSH_KEY_NOT_FOUND` | 404 | Key không tồn tại, hoặc không thuộc tài khoản của bạn. Mã này cũng xuất hiện khi bạn tạo VM với một id SSH key như vậy. | Tải lại danh sách SSH key, xem [SSH key](/vi/docs/guides/ssh-keys/). |
| `SSH_KEY_QUOTA_EXCEEDED` | 422 | Bạn đã dùng hết số SSH key được phép. | Xoá một key không cần dùng nữa, xem [giới hạn](/vi/docs/concepts/quotas/). |
| `VM_KEY_ADDITION_NOT_FOUND` | 404 | Lần thêm key này không tồn tại, hoặc không thuộc VM đó hay tài khoản của bạn. | Tải lại trang VM, xem [thêm SSH key vào VM đang chạy](/vi/docs/guides/vm/#thêm-ssh-key-vào-vm-đang-chạy). |

## Token API

| Mã | HTTP | Ý nghĩa | Bạn nên làm gì |
|----|------|---------|----------------|
| `API_TOKEN_NAME_TAKEN` | 409 | Bạn đã có một token API khác cùng tên. | Chọn tên khác. |
| `API_TOKEN_EXISTS` | 409 | Giá trị token này đã được đăng ký. | Sinh một giá trị token mới. |
| `API_TOKEN_NOT_FOUND` | 404 | Token không tồn tại, hoặc không thuộc tài khoản của bạn. Xoá một token hai lần cũng ra mã này. | Tải lại danh sách token, xem [Token API](/vi/docs/guides/api-tokens/). |
| `API_TOKEN_QUOTA_EXCEEDED` | 422 | Bạn đã có 20 token API; token hết hạn vẫn tính cho tới khi xoá. | Xoá một token không cần dùng nữa. |

## Load balancer

| Mã | HTTP | Ý nghĩa | Bạn nên làm gì |
|----|------|---------|----------------|
| `LOAD_BALANCER_NOT_FOUND` | 404 | Load balancer không tồn tại, hoặc không thuộc tài khoản của bạn. | Tải lại danh sách load balancer. |
| `LOAD_BALANCER_NAME_TAKEN` | 409 | Bạn đã có một load balancer khác cùng tên. | Chọn tên khác. |
| `LOAD_BALANCER_QUOTA_EXCEEDED` | 422 | Bạn đã dùng hết số load balancer được phép. | Xoá một load balancer không cần dùng nữa, xem [giới hạn](/vi/docs/concepts/quotas/). |
| `LOAD_BALANCER_NEEDS_PUBLIC_IPV6` | 422 | Network bạn chọn chưa bật IPv6 công khai. | Chọn network đã bật IPv6 công khai, xem [IPv6 công khai](/vi/docs/guides/public-ipv6/). |
| `LOAD_BALANCER_BACKEND_INVALID` | 422 | Một trong các VM bạn chọn làm backend không phải VM của bạn trên network đó, hoặc đang `Creating`, `Deleting`, `Deleted`, `Failed`, `NotFound` hay `Unknown`. | Chọn VM của bạn trên cùng network và không ở các trạng thái đó. |
| `LOAD_BALANCER_INVALID_STATE` | 422 | Load balancer đang ở trạng thái không cho phép thao tác này, hoặc network đã hết địa chỉ trống cho load balancer mới. | Tải lại trang để xem trạng thái hiện tại. |
| `LOAD_BALANCER_VIP_CONFLICT` | 409 | Hai load balancer cùng network xin địa chỉ cùng lúc và được cấp trùng một địa chỉ. | Thử lại. |

## Function

| Mã | HTTP | Ý nghĩa | Bạn nên làm gì |
|----|------|---------|----------------|
| `FUNCTION_NOT_FOUND` | 404 | Function không tồn tại, không thuộc tài khoản của bạn, hoặc đã bị xoá. | Tải lại danh sách function. |
| `INVALID_STATUS` | 422 | Function, hoặc một hostname của nó, chưa ở trạng thái cho phép việc này: đang deploy hay đang xoá, hostname đang được thêm hay xoá, function đã bị xoá, chưa deploy lần nào, hoặc không còn trên cluster. Trường `title` nói việc gì bị từ chối. | Đọc lại function. Có thao tác đang chạy thì chờ xong rồi thử lại. Function chưa deploy lần nào hay không còn trên cluster thì deploy trước. |
| `FUNCTION_VERSION_NOT_FOUND` | 404 | Phiên bản không tồn tại, thuộc function khác, hoặc không còn được giữ (chỉ giữ năm phiên bản mới nhất, phiên bản đang chạy và phiên bản đang deploy). | Deploy một phiên bản ở tab **Phiên bản**, hoặc tải lên phiên bản mới. |
| `FUNCTION_QUOTA_EXCEEDED` | 422 | Tài khoản của bạn đã có 20 function. | Xoá một function không còn cần. |
| `FUNCTION_INSTANCE_QUOTA_EXCEEDED` | 422 | Deploy phiên bản này làm các function của bạn giữ chạy quá 10 instance cùng lúc. Một phiên bản giữ instance chạy khi không có request qua `minInstances` của nó; tổng tính phiên bản đang chạy hay đang deploy của mỗi function, với phiên bản này thay phiên bản đang chạy của function đó. `title` nêu tổng. | Deploy một phiên bản giữ ít instance hơn (`minInstances` thấp hơn), hoặc trước đó deploy một phiên bản giữ ít instance hơn của function khác. |
| `FUNCTION_RUNTIME_NOT_USABLE` | 422 | Runtime không tồn tại, không còn nhận phiên bản mới, hoặc chưa sẵn sàng ở nơi function chạy. | Chọn runtime trong danh sách, hoặc thử deploy lại sau. |
| `FUNCTION_CODE_INVALID` | 422 | File zip bị từ chối: không đọc được, có link, có đường dẫn ra ngoài zip hay trùng nhau, giải nén quá 250 MiB hay 20.000 file, thiếu file của handler, hoặc `bootstrap` của Go không phải file chạy Linux x86-64. Trường `title` nói lý do. | Sửa file zip rồi tải lên lại. |
| `FUNCTION_CODE_TOO_LARGE` | 413 | File zip lớn hơn 50 MiB. | Thu nhỏ file zip, ví dụ bỏ các file function không cần. |
| `FUNCTION_ARTIFACT_UNAVAILABLE` | 503 | Kho lưu code của function không trả lời lúc tải lên hay lúc deploy, hoặc zip của phiên bản mà phiên bản mới được làm từ đó bị mất hay không còn khớp với bản đã tải lên. | Thử lại sau vài phút. Nếu nguyên nhân là zip của một phiên bản trước, hãy tải zip lên lại. |
| `FUNCTION_SECRET_NOT_FOUND` | 404 hoặc 422 | `404`: tài khoản không có secret tên đó. `422`: một phiên bản trỏ tới secret, hoặc phiên bản secret, không tồn tại. | Tạo secret đó, hoặc tải lên phiên bản trỏ tới một secret còn tồn tại. |
| `FUNCTION_SECRET_EXISTS` | 409 | Bạn đã có secret trùng tên. | Chọn tên khác, hoặc đặt **Giá trị mới** cho secret đó. |
| `FUNCTION_SECRET_IN_USE` | 409 | Một function đang chạy hoặc đang deploy đọc secret này. Trường `title` nêu các function đó. | Deploy các phiên bản không đọc secret này cho những function đó, rồi xoá. |
| `FUNCTION_SECRET_QUOTA_EXCEEDED` | 422 | Tài khoản của bạn đã có 50 secret. | Xoá một secret không còn cần. |
| `FUNCTION_LOGS_UNAVAILABLE` | 503 | Kho log không trả lời. | Thử lại sau vài phút. Function của bạn vẫn chạy. |
| `FUNCTION_KEY_UNSUPPORTED` | 422 | Bạn khoá URL của một function bằng khoá trong khi runtime của phiên bản đang chạy không kiểm tra khoá, hoặc deploy một phiên bản có runtime như vậy lên function đã có khoá. Go không kiểm tra. | Dùng runtime Python hoặc Node.js cho function có khoá, hoặc gỡ khoá trước. |
| `FUNCTION_KEY_LIMIT` | 422 | Khoá của function này đã đổi tới số lần tối đa (999; lần hỏng và việc gỡ khoá cũng tính). | Tạo function mới và chuyển người gọi sang đó. |
| `INVALID_FUNCTION_HOSTNAME` | 422 | Không thêm được hostname này: mỗi nhãn dài 1 tới 63 ký tự, gồm chữ, số hay `-`, không mở đầu hay kết thúc bằng `-`; tên có ít nhất hai nhãn và tối đa 253 ký tự, nhãn cuối không chỉ toàn số, và chỉ dùng ký tự ASCII (tên có chữ khác thì viết ở dạng `xn--`). Wildcard (`*`), `ovc-run.com`, `openvicloud.com` và tên dưới hai domain này cũng bị từ chối. Chữ hoa và dấu chấm cuối vẫn được: hostname được lưu bằng chữ thường, bỏ dấu chấm. | Dùng một hostname thuộc domain của bạn, ví dụ `api.example.com`. |
| `FUNCTION_HOSTNAME_QUOTA_EXCEEDED` | 422 | Tài khoản của bạn đã có 5 hostname trên mọi function. | Xoá một hostname không còn cần. |
| `FUNCTION_HOSTNAME_TAKEN` | 409 | Một function, của bạn hay của tài khoản khác, đã có hostname này. | Nếu nó nằm trên function của bạn, xoá nó ở đó và chờ tới khi nó không còn trong danh sách. Nếu không, dùng hostname khác. |
| `FUNCTION_HOSTNAME_NOT_FOUND` | 404 | Function này không có hostname nào mang id này. | Tải lại danh sách hostname của function. |

## Hoá đơn

| Mã | HTTP | Ý nghĩa | Bạn nên làm gì |
|----|------|---------|----------------|
| `INVOICE_NOT_FOUND` | 404 | Hoá đơn không tồn tại, hoặc không thuộc tài khoản của bạn. | Tải lại danh sách hoá đơn. |
| `INVOICE_INVALID_STATE` | 422 | Hoá đơn đã được thanh toán, nên không trả từ ví được nữa. | Không cần làm gì. |
| `INVOICE_WALLET_INSUFFICIENT` | 422 | Số dư ví không đủ trả trọn hoá đơn. Không đồng nào bị trừ. Trường `title` cho biết còn thiếu bao nhiêu. | — |
| `INVOICE_PAYMENT_CONFLICT` | 409 | Lần trả này không bắt đầu được, hoặc đã có một lần trả khác đang xử lý. Lần bấm này không trừ tiền. | Tải lại hoá đơn để xem trạng thái mới trước khi bấm lại. |
| `USAGE_PERIOD_EXPIRED` | 422 | Bạn xem chi phí của một tháng có ngày đầu cách hôm nay hơn 90 ngày. Mức sử dụng chi tiết chỉ được giữ 90 ngày. | Xem hoá đơn của tháng đó. |
