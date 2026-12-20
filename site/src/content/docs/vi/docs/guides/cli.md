---
title: Công cụ dòng lệnh
description: Tải, kiểm tra và cài đặt CLI openvicloud, đăng nhập, tạo và quản lý VM, SSH key, network và firewall rule, và mở phiên SSH.
---

`openvicloud` là CLI (công cụ dòng lệnh) của OpenViCloud. CLI cho phép đăng nhập, xem [tài khoản](/vi/docs/guides/account/) của bạn (CLI gọi nó là "tenant"), xem cluster, template và size để chọn, tạo và quản lý VM, SSH key, network và firewall rule của nó, và mở phiên SSH tới một VM. Volume, snapshot và load balancer, cũng như trả hoá đơn, vẫn làm trên portal.

## Cài bằng một lệnh

Trên macOS hoặc Linux, chạy:

```bash
curl -fsSL https://openvicloud.com/install.sh | sh
```

Script chọn file theo hệ điều hành và kiến trúc máy của bạn, tải nó cùng `SHA256SUMS` từ bản phát hành mới nhất của CLI trên GitHub, và không cài gì nếu file không khớp dòng của nó trong `SHA256SUMS`. Script đặt `openvicloud` vào `/usr/local/bin` khi ghi được vào đó, nếu không thì vào `~/.local/bin`, và không bao giờ hỏi `sudo`. Sau đó script chạy `openvicloud version`, và nếu thư mục đã cài không nằm trong `PATH`, script in dòng cần thêm vào file cấu hình shell của bạn.

File tải bằng `curl` không mang cờ quarantine, nên macOS chạy được ngay, không cần bước `xattr` của [cài tay](#cài-đặt).

Trên Windows, hoặc khi muốn cài tay, làm theo các bước dưới.

## Tải về

CLI được phát hành trên GitHub: mọi file dưới đây lấy từ [bản phát hành mới nhất](https://github.com/OpenViCloud/titan-cli/releases/latest) của [OpenViCloud/titan-cli](https://github.com/OpenViCloud/titan-cli), nơi có cả mã nguồn của CLI. Chọn file theo hệ điều hành và kiến trúc máy của bạn.

| Hệ điều hành | Kiến trúc | Tải về |
|---|---|---|
| macOS | Apple silicon | [openvicloud-darwin-arm64](https://github.com/OpenViCloud/titan-cli/releases/latest/download/openvicloud-darwin-arm64) |
| macOS | Intel | [openvicloud-darwin-amd64](https://github.com/OpenViCloud/titan-cli/releases/latest/download/openvicloud-darwin-amd64) |
| Linux | x86_64 | [openvicloud-linux-amd64](https://github.com/OpenViCloud/titan-cli/releases/latest/download/openvicloud-linux-amd64) |
| Linux | arm64 | [openvicloud-linux-arm64](https://github.com/OpenViCloud/titan-cli/releases/latest/download/openvicloud-linux-arm64) |
| Windows | x86_64 | [openvicloud-windows-amd64.exe](https://github.com/OpenViCloud/titan-cli/releases/latest/download/openvicloud-windows-amd64.exe) |
| Windows | arm64 | [openvicloud-windows-arm64.exe](https://github.com/OpenViCloud/titan-cli/releases/latest/download/openvicloud-windows-arm64.exe) |

Tải thêm [SHA256SUMS](https://github.com/OpenViCloud/titan-cli/releases/latest/download/SHA256SUMS) vào cùng thư mục với file CLI, để kiểm tra ở bước sau.

## Kiểm tra file đã tải

Checksum giúp xác nhận file tải về đầy đủ và khớp với file được công bố cùng nó.

**macOS**, trong thư mục chứa cả hai file:

```bash
shasum -a 256 -c SHA256SUMS --ignore-missing
```

**Linux**, cùng thư mục đó:

```bash
sha256sum -c SHA256SUMS --ignore-missing
```

**Windows**, trong PowerShell:

```powershell
Get-FileHash .\openvicloud-windows-amd64.exe -Algorithm SHA256
```

(dùng đúng tên file bạn đã tải). PowerShell in hash bằng chữ hoa, còn `SHA256SUMS` ghi bằng chữ thường. So sánh hai chuỗi từng ký tự, bỏ qua phân biệt hoa/thường.

Trên macOS hoặc Linux, file tải đúng sẽ in ra một dòng kết thúc bằng `OK`, ví dụ `openvicloud-darwin-arm64: OK`. Cờ `--ignore-missing` bỏ qua các dòng của file bạn chưa tải, thay vì báo lỗi vì chúng.

### Kiểm tra chữ ký (không bắt buộc)

`SHA256SUMS` được ký bằng khoá phát hành của OpenViCloud, fingerprint `BB74 B8EC F2BA A232 1296  E3BA 6200 9A5A 7C77 9F46`. Nếu máy có GnuPG, tải chữ ký và khoá công khai vào cùng thư mục rồi kiểm tra:

```bash
curl -fsSLO https://github.com/OpenViCloud/titan-cli/releases/latest/download/SHA256SUMS.sig
curl -fsSLO https://raw.githubusercontent.com/OpenViCloud/titan-cli/main/openvicloud-release.asc
gpg --import openvicloud-release.asc
gpg --verify SHA256SUMS.sig SHA256SUMS
```

File đúng sẽ in `Good signature from "OpenViCloud Release <sysadmin@openvicloud.com>"`. GnuPG có thể cảnh báo thêm rằng khoá chưa được chứng nhận bởi một chữ ký tin cậy: khi đó hãy so fingerprint nó in ra với fingerprint ở trên.

## Cài đặt

**macOS và Linux**

1. Cấp quyền thực thi cho file rồi đổi tên:
   ```bash
   chmod +x openvicloud-darwin-arm64
   mv openvicloud-darwin-arm64 openvicloud
   ```
   (dùng đúng tên file bạn đã tải)
   File CLI không có chữ ký mã của Apple. Trên macOS, file tải bằng trình duyệt mang cờ quarantine, và macOS dừng file ngay khi nó chạy: terminal chỉ in `killed`. Gỡ cờ đó trước khi chuyển file đi:
   ```bash
   xattr -d com.apple.quarantine openvicloud
   ```
2. Chuyển file vào một thư mục nằm trong `PATH`, ví dụ:
   ```bash
   sudo mv openvicloud /usr/local/bin/
   ```

**Windows**

1. Đổi tên file đã tải thành `openvicloud.exe`.
2. Chuyển file vào một thư mục nằm trong `PATH`.

## Đăng nhập

```bash
openvicloud auth login
```

CLI in ra một trang để mở và một mã để kiểm tra, thử tự mở trình duyệt tới trang đó, rồi chờ (thông báo của CLI giữ nguyên tiếng Anh):

```
To log in, open this page and check that it shows the code <CODE>:
  https://auth.openvicloud.com/<login page and code>
Waiting for you to confirm in the browser...
```

Đăng nhập vào OpenViCloud trên trang đó và xác nhận mã. CLI sau đó in ra:

```
Logged in to <api> as <username>
```

Nếu bạn từ chối mã trên trình duyệt, CLI báo đăng nhập bị từ chối và không lưu gì. Nếu bạn chờ quá lâu và mã hết hạn, CLI bảo bạn chạy lại `openvicloud auth login`.

Bạn phải đồng ý điều khoản sử dụng hiện hành trên portal trước khi các lệnh cần tới tài khoản (như `tenant get` và `vm ssh`) chạy được. Nếu chưa, lệnh sẽ dừng lại với:

```
you have not accepted the current terms of service: accept them at <portal>, then run the command again
```

Nếu bạn đăng nhập trước khi đồng ý điều khoản, `auth login` vẫn thành công, và CLI thêm một dòng nhắc:

```
Before you use the CLI, accept the current terms of service at <portal>
```

Xem [đăng ký và chờ duyệt](/vi/docs/guides/sign-up/) để biết bước đồng ý điều khoản.

Sau khi đăng nhập, phiên của bạn còn dùng được miễn là bạn chạy một lệnh có dùng tới tài khoản (như `tenant get` hoặc `vm ssh`) ít nhất một lần mỗi 30 ngày; CLI tự làm mới phiên khi cần, không bắt bạn đăng nhập lại. Phiên được lưu trong file `~/.config/openvicloud/session.json` (trên Windows, nằm dưới thư mục hồ sơ người dùng của bạn), hoặc dưới `$XDG_CONFIG_HOME/openvicloud/` thay vào đó nếu bạn có đặt biến này. Trên macOS và Linux, thư mục và file đó được đặt quyền để chỉ bạn đọc được.

Các lệnh khác về tài khoản:

- `openvicloud auth status` — hiện bạn đang đăng nhập với tên gì, dùng API và login server nào.
- `openvicloud auth logout` — thu hồi phiên và xoá nó khỏi máy. Nếu máy chủ không xác nhận thu hồi được, file vẫn bị xoá, và lệnh kết thúc bằng một lỗi nói rằng phiên có thể vẫn còn hiệu lực phía máy chủ tới khi hết hạn.

## Dùng token API thay cho đăng nhập

Với CI và script, không mở được trình duyệt, hãy tạo một [token API](/vi/docs/guides/api-tokens/) trên portal rồi đặt vào biến môi trường:

```bash
export OPENVICLOUD_TOKEN=ovc_...
openvicloud vm list
```

Khi `OPENVICLOUD_TOKEN` có giá trị, mọi lệnh — kể cả `vm ssh` — dùng token và bỏ qua phiên đăng nhập đã lưu (phiên vẫn còn trên máy). Nếu API từ chối token, lệnh báo token trong `OPENVICLOUD_TOKEN` bị từ chối (đã xoá, hết hạn, hoặc gõ sai) thay vì bảo bạn đăng nhập lại. Việc kiểm điều khoản sử dụng vẫn áp dụng.

## Các lệnh hiện có

- `openvicloud auth login` / `logout` / `status`
- `openvicloud tenant get` — hiện thông tin tenant của bạn: ID, tên, trạng thái, số VM tối đa, số network tối đa, và ngày tạo.
- `openvicloud cluster list` / `template list [--cluster <cluster>]` / `size list` — những gì bạn chọn khi tạo VM. `size list` hiện số vCPU, bộ nhớ và giá mỗi giờ (VND) của từng size.
- `openvicloud vm list` / `get` / `create` / `rename` / `add-ssh-key` / `start` / `stop` / `delete` — xem [tạo và quản lý VM](#tạo-và-quản-lý-vm) và [thêm SSH key vào VM](#thêm-ssh-key-vào-vm).
- `openvicloud ssh-key add` / `list` / `delete` — xem [SSH key](#ssh-key).
- `openvicloud network list` / `get` / `create` / `rename` / `delete` và `openvicloud network rule list` / `add` / `delete` — xem [network và firewall rule](#network-và-firewall-rule).
- `openvicloud vm ssh <tên hoặc id VM>` — mở phiên SSH tới một VM.
- `openvicloud version` — hiện phiên bản CLI và API, login server đang dùng.
- `openvicloud help` và `openvicloud completion` — trợ giúp có sẵn và script tự động hoàn thành (autocompletion) cho shell.

Mọi lệnh đều nhận cờ `-o, --output table` (mặc định) hoặc `-o, --output json`. Lệnh in kết quả (các lệnh `list`, `get`, `tenant get`, `auth status`, `version`, và ID mà lệnh tạo trả về) in theo định dạng đó; với `json` là nguyên đối tượng API trả về, giá giữ đủ mọi chữ số. Lệnh chỉ gửi yêu cầu (`start`, `stop`, `delete`, `rename`) in một dòng báo đã gửi, dòng này không thuộc kết quả; có `--wait` thì `start` và `stop` sau đó in VM theo định dạng đó.

Mọi việc khác — volume, snapshot, load balancer, trả hoá đơn — vẫn làm trên portal.

## Tạo và quản lý VM

Xem những gì có để chọn, rồi tạo VM:

```bash
openvicloud cluster list
openvicloud template list --cluster <cluster>
openvicloud size list
openvicloud vm create web-1 --cluster <cluster> --network <network> --template Ubuntu-22.04-Standard --size <size> --ssh-key laptop
```

Bắt buộc có `--cluster`, `--network`, `--template` và `--size`. Network phải có sẵn (tạo trên portal). Network, template, size và SSH key cho theo tên hoặc ID. `--ssh-key` lặp được để thêm nhiều key; không có key thì bạn không đăng nhập được bằng SSH. `--disk-size <GB>` đặt dung lượng đĩa. Tên nào không khớp, CLI báo tên đó và không tạo gì.

`--user-data <file>` gửi đúng nội dung file làm cloud-init user data, tối đa 32768 byte UTF-8 — đúng giới hạn server kiểm. File không có, quá giới hạn, hay không phải UTF-8 hợp lệ thì báo lỗi trước khi gửi gì, và không tạo gì. Không dùng cờ này thì không gửi user data:

```bash
openvicloud vm create web-1 --cluster <cluster> --network <network> --template Ubuntu-22.04-Standard --size <size> --ssh-key laptop --user-data cloud-init.yaml
```

`--console-password-stdin` sắp bỏ: [console](/vi/docs/guides/vm/#mở-console-của-vm) trên portal không hỏi mật khẩu. Cờ này vẫn đọc một mật khẩu (12 đến 72 ký tự) từ standard input và đặt nó cho user `ubuntu` trong VM mới. CLI không bao giờ nhận mật khẩu trên dòng lệnh, nơi người dùng khác của máy và lịch sử shell nhìn thấy nó. Toàn bộ standard input là mật khẩu, bỏ một dấu xuống dòng ở cuối; input rỗng thì bị từ chối và không tạo gì:

```bash
openvicloud vm create web-1 --cluster <cluster> --network <network> --template Ubuntu-22.04-Standard --size <size> --console-password-stdin < console-password.txt
```

Lệnh tạo in ID của VM mới. VM được tạo tiếp ở phía sau; thêm `--wait` để chờ tới khi VM Running hoặc Ready rồi in VM ra:

```bash
openvicloud vm create web-1 --cluster <cluster> \
  --network <network> --template Ubuntu-22.04-Standard \
  --size <size> --ssh-key laptop --wait
```

CLI in một dòng trước, rồi chờ và in VM ra. Trường không có giá trị, như địa chỉ IPv6 công khai của VM mà network không có, hiện `-`:

```
Creating VM web-1, waiting until it is Running or Ready...
ID:           <VM ID>
Name:         web-1
Cluster:      <cluster ID>
Status:       Running
IPv4:         <IPv4 address>
Public IPv6:  <public IPv6 address>
Network:      <network ID>
Size:         <size ID>
Template:     <template ID>
Disk GB:      <disk size>
Created:      <time created>
```

Nếu mạng rớt lúc đang gửi lệnh tạo, CLI gửi lại, tổng cộng tối đa ba lần gửi. Mọi lần gửi mang cùng một khoá yêu cầu, nên bạn vẫn chỉ có một VM.

Các lệnh VM khác nhận tên hoặc ID của VM:

- `openvicloud vm list` — các VM của bạn (trừ VM đã xoá): tên, ID, cluster, trạng thái, địa chỉ IPv4.
- `openvicloud vm get <vm>` — chi tiết một VM, kể cả lý do nếu tạo VM thất bại.
- `openvicloud vm stop <vm>` / `vm start <vm>` — dừng một VM, hoặc bật VM đã dừng (`start` cũng tiếp tục một VM Frozen). VM đã dừng không bị tính tiền máy. CLI chưa đặt hay xem được thời gian dừng; hãy dùng portal. `stop` tắt VM như nút Tắt của portal, chờ tối đa [thời gian dừng](/vi/docs/guides/vm/#stop-start-và-resume) của VM.
- `openvicloud vm rename <vm> <tên mới>`
- `openvicloud vm delete <vm>` — hỏi bạn gõ `y` trước khi xoá VM và đĩa của nó; `--yes` bỏ qua câu hỏi.

`create`, `start`, `stop` và `delete` nhận `--wait`, và `--timeout` (mặc định `10m`) để đổi thời gian chờ. CLI xem VM mỗi 5 giây tới khi yêu cầu xong:

- `create` và `start` thành công khi VM Running hoặc Ready, `stop` khi VM Stopped, `delete` khi VM đã xoá.
- Yêu cầu kết thúc kiểu khác — tạo thất bại, hoặc VM ở trạng thái khác — lệnh in lý do và kết thúc với mã thoát 1.
- Hết thời gian chờ, lệnh nói VM còn ở trạng thái nào và kết thúc với mã thoát 1; `openvicloud vm get <vm>` cho bạn xem VM đi tiếp ra sao.
- Với `stop --wait`, đặt `--timeout` dài hơn thời gian dừng của VM, ví dụ `--timeout 35m` cho thời gian dừng 30 phút.

Không có `--wait`, lệnh trả về ngay khi yêu cầu được nhận. Ý nghĩa từng trạng thái ở [trạng thái VM](/vi/docs/concepts/vm-states/).

## Thêm SSH key vào VM

```bash
openvicloud vm add-ssh-key web-1 --ssh-key laptop
```

Thêm một hoặc nhiều [SSH key](/vi/docs/guides/ssh-keys/) của bạn vào một VM đang chạy. `--ssh-key` lặp được để thêm nhiều key, từ 1 đến 10; cùng một key gõ hai lần chỉ tính một. Khác với `create`, `start`, `stop` và `delete`, lệnh này chờ mặc định tới khi việc thêm key **Added** (đã thêm) hay **Failed** (thất bại) rồi mới in gì, vì lúc đó mới có gì đáng in — VM có cần tắt rồi bật lại mới dùng được key hay không, hay lý do thất bại. `--no-wait` in ngay ID của lần thêm; `--timeout` (mặc định như các lệnh chờ khác) đổi thời gian chờ.

## SSH key

```bash
openvicloud ssh-key add laptop --public-key-file ~/.ssh/id_ed25519.pub
openvicloud ssh-key list
openvicloud ssh-key delete laptop
```

`add` đọc public key từ file và in ID của key mới. `list` hiện tên, ID, loại và fingerprint của từng key. `delete` hỏi bạn gõ `y` trước (`--yes` bỏ qua câu hỏi); VM đã có key vẫn giữ key đó. Loại key được nhận và giới hạn ở [SSH key](/vi/docs/guides/ssh-keys/).

## SSH vào một VM

```bash
openvicloud vm ssh <tên hoặc id VM>
```

Lệnh này dùng chương trình `ssh` có sẵn trên máy bạn, nên `ssh` phải được cài và nằm trong `PATH` — nếu không, CLI báo `ssh is not installed or not on PATH`. VM phải:

- có một trong các [SSH key](/vi/docs/guides/ssh-keys/) của bạn được chọn lúc tạo VM, và
- đang ở trạng thái **Running** hoặc **Ready**.

VM không cần địa chỉ công khai: OpenViCloud chuyển tiếp phiên làm việc, nên lệnh này dùng được trên mọi network.

Mặc định CLI đăng nhập với user `ubuntu`, chính là user mà SSH key bạn chọn được thêm vào. Dùng `--user <tên>` để đăng nhập với user khác.

Mọi tham số sau `--` được chuyển cho `ssh`, ví dụ để chọn key hoặc chạy một lệnh thay vì mở shell:

```bash
openvicloud vm ssh web-1 -- -i ~/.ssh/id_ed25519
openvicloud vm ssh web-1 -- uptime
```

Lệnh thứ hai in ra đúng những gì `uptime` in trên VM, ví dụ:

```
 10:42:17 up 3 min,  0 users,  load average: 0.12, 0.05, 0.01
```

Mã thoát của lệnh chính là mã thoát của `ssh`.

Lưu ý:

- Tài khoản của bạn mở được tối đa 5 phiên SSH hoặc console cùng lúc (tính chung cho mọi người trong tài khoản; xem [console của VM](/vi/docs/guides/vm/#mở-console-của-vm)). Một phiên không có hoạt động trong 30 phút sẽ bị đóng.
- Ngay sau khi VM bật, `vm ssh` có thể báo lỗi `VM_AGENT_NOT_READY` hoặc `VM_SSH_NOT_READY` trong vài phút (xem [mã lỗi](/vi/docs/concepts/error-codes/)) trong lúc VM khởi động xong. Nếu gặp vậy, chờ một chút rồi thử lại.
- Nếu tên hoặc id không khớp VM nào của bạn, CLI in `no VM named "<name>" in your tenant: see your VMs on the portal`.
- Nếu phiên bị từ chối vì lý do khác (ví dụ VM chưa ở trạng thái Running hoặc Ready), CLI in ra một lỗi. Hãy kiểm tra trạng thái VM trên portal rồi thử lại khi VM đã Running hoặc Ready.

## Network và firewall rule

Tạo một network trên một cluster:

```sh
openvicloud network create web --cluster <cluster> --wait
```

`--cidr` chọn dải IPv4 riêng của nó (như `10.0.5.0/24`; mặc định cluster tự chọn), `--ipv6` cấp cho nó một dải IPv6 public, còn `--ingress` và `--egress` (`allow` hoặc `deny`) quyết định lưu lượng không rule nào cho phép thì sao: mặc định chặn chiều vào, cho chiều ra. `network list`, `network get`, `network rename <network> <tên mới>` và `network delete <network>` làm việc trên các network bạn có; network chỉ xoá được sau khi các VM và load balancer của nó đã xoá.

Firewall rule cho phép một phần lưu lượng vào hoặc ra network. Cho SSH vào qua IPv6 từ mọi nơi:

```sh
openvicloud network rule add web --direction ingress --protocol tcp --port 22 --cidr ::/0
```

`--protocol` là `tcp`, `udp`, `icmp` hoặc `all`; `--port` nhận một port như `22` hoặc một dải như `1000-2000`, chỉ với `tcp` và `udp`. `network rule list <network>` liệt kê rule kèm ID, và `network rule delete <network> <id rule>` xoá một rule. `network create`, `network delete` và `network rule add` nhận `--wait` để chỉ trả về khi yêu cầu đã xong.

## Hiểu các thông báo lỗi

Khi một lệnh thất bại, CLI diễn giải các mã lỗi thường gặp bằng câu của riêng nó — ví dụ tài khoản bạn không thuộc tenant nào, tenant của bạn đang bị suspend, hoặc đang chờ duyệt. Nếu phiên đăng nhập không còn được chấp nhận, CLI bảo bạn chạy lại `openvicloud auth login`; nếu bạn dùng `OPENVICLOUD_TOKEN`, CLI báo token bị từ chối.

Xem đầy đủ danh sách mã lỗi và ý nghĩa ở trang [mã lỗi](/vi/docs/concepts/error-codes/).
