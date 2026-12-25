---
title: Dùng function
description: Chạy code của bạn qua một URL hoặc theo lịch mà không cần VM - tạo function từ file zip, thêm biến và secret, deploy một phiên bản, quay lại phiên bản cũ, đọc log, và các giới hạn.
---

Function chạy code của bạn khi URL của nó được gọi, hoặc theo lịch, mà bạn không phải quản lý VM nào. Mỗi lần gọi chạy trong một máy ảo nhỏ riêng. Mọi thao tác nằm ở mục **Function** trên thanh bên trái. Thanh bên chỉ hiện **Function** ở nơi OpenViCloud chạy function; xem [giới hạn hiện tại](/vi/docs/known-limitations/).

## Viết function

Một function là một file zip. Nội dung zip tuỳ theo runtime:

| Runtime | File zip chứa | Handler |
|---|---|---|
| Python | `main.py` và các thư viện nó cần, ở gốc của zip (`pip install --target .`, build cho Linux x86-64) | `main.handler`: hàm `handler(event, context)` trong `main.py`, không `async` |
| Node.js | `index.mjs` (hoặc `.js`, `.cjs`) và `node_modules` nó cần | `index.handler`: hàm `handler(event, context)` được export, `async` hay không đều được |
| Go | một file chạy tĩnh cho Linux x86-64 tên `bootstrap` (`CGO_ENABLED=0 GOOS=linux GOARCH=amd64`) gọi `function.Start` của [github.com/OpenViCloud/titan-function-runtimes/function](https://github.com/OpenViCloud/titan-function-runtimes) | không có |

Khi URL được gọi, function nhận một `event` có `method`, `path`, `query`, `headers` (tên viết thường) và `body`, rồi trả `{statusCode, headers, body}`, hoặc một chuỗi (gửi đi là `200`, `text/plain`). Lỗi function ném ra được trả lời `500 Internal Server Error`; nội dung lỗi vào [log](#đọc-log), không bao giờ tới người gọi. Body request lớn hơn 6 MiB được trả lời `413` mà không gọi function. Hợp đồng đầy đủ ở [repository runtime](https://github.com/OpenViCloud/titan-function-runtimes).

Ví dụ Python:

```python
def handler(event, context):
    return {"statusCode": 200, "headers": {"content-type": "text/plain"}, "body": "hello " + event["path"]}
```

Khi function chạy, nội dung zip chỉ đọc: chỉ ghi file dưới `/tmp`. Với Python, hãy đưa sẵn file đã biên dịch vào zip (`python -m compileall .` trước khi nén): Python không ghi được chúng lúc chạy, nên nếu thiếu, mỗi lần khởi động nó lại biên dịch.

## Tạo function

1. Bấm **Tạo function**.
2. Điền **Tên**: chữ, số, `-` và `_`, bắt đầu bằng chữ hoặc số, tối đa 100 ký tự.
3. Chọn **Runtime**. Danh sách chỉ có các runtime còn nhận phiên bản mới.
4. Điền **Handler**, ví dụ `main.handler` (Go không hỏi).
5. Chọn **Bộ nhớ**, từ 128 MiB tới 2048 MiB, và **Timeout (giây)**, từ 1 tới 300.
6. Nếu cần, thêm **Biến môi trường** và **Secret** (xem [bên dưới](#biến-và-secret)), và một **Lịch (cron, giờ UTC)**.
7. Chọn file zip ở **Code (zip)**: tối đa 50 MiB, sau khi giải nén tối đa 250 MiB và 20.000 file.
8. Bấm **Tạo và deploy**.

Portal tạo function, tải zip lên làm phiên bản đầu tiên, rồi deploy nó. Function hiện **Deploying**, rồi **Active**: khi đó URL của nó trả lời. Lần deploy đầu của một function mất tối đa khoảng một phút. Nếu tải lên hoặc deploy không thành công sau khi function đã được tạo, function vẫn được giữ: sửa theo thông báo rồi bấm **Tạo và deploy** lần nữa, portal tải lên đúng function đó.

URL của function dùng để thử. Mọi URL function nằm dưới cùng một domain, nên cookie mà một function đặt cho cả domain cũng tới function của khách hàng khác, và trình duyệt coi request từ trang của một function tới function khác là cùng site. Đừng dùng cookie để đăng nhập trên URL function. Trang function trên portal nói điều này dưới URL.

Function không có lần gọi nào trong khoảng một phút thì không còn instance nào chạy. Lần gọi kế tiếp khởi động một instance, mất vài giây; các lần gọi sau đó được trả lời ngay. Mỗi function chạy tối đa 10 instance, mỗi instance trả lời một request một lúc.

## Chạy theo lịch

Điền **Lịch (cron, giờ UTC)** gồm năm trường: phút, giờ, ngày trong tháng, tháng, thứ trong tuần (`0` tới `6`, Chủ nhật là `0`). Mỗi trường là `*`, số, khoảng (`1-5`) và bước (`*/5`); tên như `MON` và macro như `@daily` không được nhận. Function chạy dày nhất là mỗi phút một lần. Ví dụ, `0 9 * * 1-5` chạy lúc 09:00 UTC các ngày trong tuần.

Một lần chạy theo lịch nhận `event` có `trigger: "cron"`, `schedule` và `scheduledTime`. Lần chạy bắt đầu vài giây sau giờ hẹn. Nếu lần trước còn đang chạy khi tới giờ lần sau, lần sau phải chờ hoặc bị bỏ qua: không bao giờ có hơn một lần chạy của một function cùng lúc. Lần chạy dài hơn timeout bị dừng, và log ghi lại điều đó. Function có lịch vẫn giữ URL của nó.

## Biến và secret

**Biến môi trường** thuộc về một phiên bản. Function đọc chúng như biến môi trường, và tab **Phiên bản** hiện chúng đúng như đã viết. Tên gồm chữ, số và `_`, không bắt đầu bằng số, tối đa 128 ký tự. Tên bắt đầu bằng `TITAN_`, và `PORT`, `K_SERVICE`, `K_REVISION`, `K_CONFIGURATION` do nền tảng đặt nên bị từ chối.

**Secret** dùng cho mật khẩu và khoá. Tạo chúng ở **Function secret**: bấm **Tạo secret**, điền **Tên** và **Giá trị**, bấm **Tạo secret**. Giá trị được lưu mã hoá và không bao giờ hiện lại, cả trên portal lẫn API. Trong function, thêm secret ở mục **Secret**: tên biến, secret, và **Mới nhất** hoặc một số phiên bản. **Mới nhất** được chốt thành phiên bản mới nhất lúc phiên bản function được tải lên.

Để đổi giá trị của secret, bấm **Giá trị mới** ở hàng của nó rồi bấm **Lưu**: thao tác này thêm một phiên bản của secret. Function đang chạy giữ giá trị lúc nó được deploy. Để dùng giá trị mới, tải lên một phiên bản mới của function (cùng file zip cũng được) rồi deploy nó. Cột **Được dùng bởi** cho biết phiên bản nào của function nào đọc phiên bản nào của secret.

Không xoá được secret mà một function đang chạy hoặc đang deploy đọc: thông báo nêu các function đó (mã `FUNCTION_SECRET_IN_USE`). Phiên bản cũ của function đọc một secret đã xoá thì không deploy lại được nữa.

Tổng biến và secret của một phiên bản tối đa 8 KiB. Một giá trị secret tối đa 4096 byte. Mỗi tài khoản có tối đa 50 secret.

## Phiên bản và quay lại

Mỗi lần tải lên tạo một phiên bản mới, đánh số 1, 2, 3, v.v. Phiên bản không bao giờ đổi: muốn đổi code, bộ nhớ, timeout, biến, secret hay lịch, hãy tải lên phiên bản mới. Ở trang của function, bấm **Tải lên phiên bản mới**: form bắt đầu từ phiên bản mới nhất, mỗi secret để ở **Mới nhất**; chọn file zip, rồi bấm **Tải lên và deploy**.

Tab **Phiên bản** liệt kê các phiên bản được giữ, mới nhất trước: năm phiên bản mới nhất, cộng phiên bản đang chạy và phiên bản đang deploy. Để quay lại, bấm **Deploy** ở một phiên bản cũ hơn. Quay lại một phiên bản đã từng chạy mất vài giây. Các lần gọi vẫn được trả lời trong lúc phiên bản mới được deploy.

## Đọc log

Tab **Log** hiện những gì function ghi ra standard output và standard error, mới nhất trước, kèm thời điểm, luồng (`stdout`, `stderr`, hoặc `titan` cho dòng do nền tảng ghi, ví dụ một lần chạy bị dừng vì quá timeout) và phiên bản. Chọn **Khoảng thời gian** tới 7 ngày rồi bấm **Làm mới**. Một dòng hiện ra vài giây sau khi function ghi nó. Log được giữ 7 ngày.

## Dùng tên miền của bạn

Function còn có thể trả lời trên một tên miền của bạn, ví dụ `api.example.com`.

1. Ở trang của function, mở tab **Tên miền**. Function nhận tên miền khi đã có một lần deploy thành công.
2. Gõ tên miền rồi bấm **Thêm**.
3. Ở nơi bạn quản lý DNS, thêm bản ghi CNAME từ tên miền tới tên ở cột **Trỏ CNAME tới**. Trên Cloudflare, đặt bản ghi ở chế độ **DNS only**.
4. Trạng thái là **WaitingForDns** tới khi bản ghi được thấy, rồi **WaitingForCertificate** trong lúc cấp chứng chỉ, rồi **Active**: function trả lời trên `https://` và tên miền của bạn. Danh sách tự làm mới.

Tên miền chưa Active sau 7 ngày sẽ bị gỡ. Hãy dùng một tên thuộc domain của bạn, ví dụ `api.example.com`: nhiều nơi quản lý DNS không cho đặt bản ghi CNAME trên chính domain. Mỗi tài khoản có tối đa 5 tên miền trên tất cả function (`FUNCTION_HOSTNAME_QUOTA_EXCEEDED`), và một tên miền chỉ ở trên một function (`FUNCTION_HOSTNAME_TAKEN`).

Để gỡ một tên miền, bấm biểu tượng xoá ở hàng của nó, rồi **Xác nhận**. Bản ghi CNAME vẫn còn ở nơi bạn quản lý DNS: hãy tự xoá ở đó. CLI (`openvicloud function hostname add`, `list`, `delete`) và Terraform (`openvicloud_function_hostname`) làm được việc tương tự.

## Xoá function

Bấm biểu tượng xoá ở hàng của nó, hoặc ở trang của nó, rồi bấm **Xác nhận**. URL và tên miền riêng của nó ngừng trả lời, và lịch của nó ngừng chạy. Không xoá được function trong lúc đang deploy.

## Giới hạn

| Mục | Giới hạn |
|---|---|
| Function mỗi tài khoản | 20 (`FUNCTION_QUOTA_EXCEEDED`) |
| Secret mỗi tài khoản | 50 (`FUNCTION_SECRET_QUOTA_EXCEEDED`) |
| Bộ nhớ | 128 tới 2048 MiB, bước 128 MiB |
| Timeout | 1 tới 300 giây, cho lần gọi lẫn lần chạy theo lịch |
| File zip | 50 MiB; sau khi giải nén 250 MiB và 20.000 file |
| Biến và secret của một phiên bản | tổng 8 KiB; một giá trị secret 4096 byte |
| Instance của một function | 10, mỗi instance trả lời một request một lúc |
| Body request | 6 MiB |
| Log | giữ 7 ngày |
| Tên miền riêng | 5 mỗi tài khoản, trên tất cả function (`FUNCTION_HOSTNAME_QUOTA_EXCEEDED`) |

Mã lỗi ở trang [mã lỗi](/vi/docs/concepts/error-codes/#function).
