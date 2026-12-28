---
title: SSH key và đăng nhập
description: Thêm SSH public key, chọn nó khi tạo VM, và đăng nhập bằng CLI hoặc qua SSH.
---

SSH key nằm ở mục **Tài khoản → SSH key** trên thanh bên trái.

## Thêm SSH key

1. Ở trang **SSH key**, bấm **Thêm SSH key**.
2. Điền **Tên**, tối đa 64 ký tự. Một số ký tự và từ [không được nhận](/vi/docs/concepts/error-codes/#chữ-không-được-nhận).
3. Dán public key vào ô **Public key** — một dòng public key, ví dụ nội dung của `~/.ssh/id_ed25519.pub`.
4. Bấm **Thêm SSH key**.

Portal báo "Đã thêm SSH key" và key xuất hiện trong bảng, với các cột **Tên**, **Loại**, **Fingerprint** và **Ngày thêm**. Fingerprint có dạng `SHA256:…`, giống giá trị `ssh-keygen -lf` in ra. Chỉ loại key và dữ liệu key được giữ lại; comment cuối dòng (nếu có) sẽ bị bỏ.

Loại key được chấp nhận: `ssh-ed25519`, `ecdsa-sha2-nistp256`, `ecdsa-sha2-nistp384`, `ecdsa-sha2-nistp521`, và `ssh-rsa` với kích thước từ 2048 đến 16384 bit.

### Khi thêm key bị từ chối

| Thông báo trên portal | Mã lỗi | Nghĩa là |
|---|---|---|
| Key này đã được lưu | `SSH_KEY_EXISTS` | Bạn đã có đúng key này rồi. |
| Đã có key trùng tên | `SSH_KEY_NAME_TAKEN` | Bạn đã có key khác cùng tên này. |
| Đã đạt giới hạn số SSH key — hãy xoá bớt một key | `SSH_KEY_QUOTA_EXCEEDED` | Bạn đã đủ số SSH key được phép. Mặc định là 20 key mỗi tài khoản. |
| Không phải public key được chấp nhận. Dùng ed25519, ecdsa hoặc RSA từ 2048 bit. | `VALIDATION_ERROR` | Đoạn văn bản dán vào không phải loại hay kích thước key được chấp nhận. |
| Yêu cầu bị từ chối: … | `VALIDATION_ERROR` | Tên có [chữ không được nhận](/vi/docs/concepts/error-codes/#chữ-không-được-nhận). Phần sau của thông báo nói rõ là gì. |

## Chọn key khi tạo VM

Trong hộp thoại [Tạo VM](/vi/docs/guides/vm/), bấm nút dưới **SSH key** ở mục **Truy cập (không bắt buộc)** (ghi *Chưa chọn key nào* tới khi bạn chọn) để mở danh sách key của bạn, rồi đánh dấu key muốn thêm. Chọn tối đa 10 key cho mỗi VM. Key đã chọn chỉ được cài đúng một lần, sớm trong lần khởi động đầu của VM, vào `/etc/ssh/openvicloud/ubuntu` — file mà SSH server của VM đọc cho user `ubuntu`, cạnh `~/.ssh/authorized_keys`.

Muốn thêm key vào một VM đang chạy, dùng [Thêm SSH key vào VM đang chạy](/vi/docs/guides/vm/#thêm-ssh-key-vào-vm-đang-chạy) trên trang của VM, hoặc `openvicloud vm add-ssh-key` ở [CLI](/vi/docs/guides/cli/#thêm-ssh-key-vào-vm). Một VM tạo từ trước mà chưa có SSH key nào có thể cần được tắt rồi bật lại thì key mới thêm mới có hiệu lực — portal và CLI báo cho bạn biết khi nào cần vậy; VM đã có sẵn một key, hay chọn key ngay lúc tạo, thì dùng được key mới ngay. Xoá một key không gỡ nó khỏi các VM đã có key đó — muốn gỡ thì xoá dòng của nó trong `/etc/ssh/openvicloud/ubuntu` ngay trong VM (dùng `sudo`); lần khởi động sau nó không quay lại.

Template duy nhất đang cho khách chọn hôm nay là **Ubuntu-22.04-Standard**.

## Đăng nhập vào VM

### Bằng CLI

```
openvicloud vm ssh <tên hoặc id VM>
```

Cách này dùng được trên mọi network — VM không cần địa chỉ công khai. Control plane chuyển tiếp phiên SSH. VM phải ở trạng thái `Running` hoặc `Ready`. Ngay sau khi VM bật, `vm ssh` có thể báo lỗi `VM_AGENT_NOT_READY` hoặc `VM_SSH_NOT_READY` trong vài phút (xem [mã lỗi](/vi/docs/concepts/error-codes/)) trong lúc VM khởi động xong; hãy thử lại sau ít phút.

Tối đa 5 phiên mỗi tài khoản được mở cùng lúc, và một phiên không hoạt động sẽ tự đóng sau 30 phút.

User đăng nhập mặc định là `ubuntu` (đổi bằng `--user`). Thêm tham số `ssh` hoặc lệnh cần chạy sau dấu `--`, ví dụ:

```
openvicloud vm ssh web-1 -- -i ~/.ssh/id_ed25519
```

Xem [trang hướng dẫn CLI](/vi/docs/guides/cli/) để cài `openvicloud` và đăng nhập.

### SSH trực tiếp qua IPv6 công khai

```
ssh ubuntu@<địa chỉ Public IPv6 của VM>
```

Cách này chỉ dùng được với VM trên network có bật IPv6 công khai (xem [IPv6 công khai](/vi/docs/guides/public-ipv6/)), và chỉ khi network cho cổng TCP 22 đi vào: network mới chặn chiều vào, nên hãy thêm [rule firewall](/vi/docs/guides/firewall/) Ingress TCP 22 trước — từ `::/0`, hoặc chỉ từ dải IPv6 của bạn.

Trang của VM trong portal hiện cả hai câu lệnh ở ô **Kết nối**, sẵn để sao chép. Portal không tự chạy SSH; tab **Console** của nó mở một shell trong VM mà không cần SSH — xem [console của VM](/vi/docs/guides/vm/#mở-console-của-vm).
