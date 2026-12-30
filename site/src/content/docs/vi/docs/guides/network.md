---
title: Tạo và xoá network
description: Tạo network riêng cho VM trên portal, chọn tên, cluster, dải CIDR, và xoá network khi không dùng nữa.
---

Network là mạng riêng nối các VM của bạn với nhau. Tài khoản thường đã có sẵn một network tên `default`, tạo tự động khi tài khoản được duyệt — xem [network mặc định của bạn](#network-mặc-định-của-bạn) bên dưới. Chưa có, hay muốn thêm, thì tạo ở đây.

## Network mặc định của bạn

Khi tài khoản của bạn được duyệt, OpenViCloud tạo cho bạn một network tên `default`, bật sẵn IPv6 công khai, trên cluster đầu tiên có IPv6. Giống mọi network mới, nó chặn traffic từ ngoài vào theo mặc định, và khi đã sẵn sàng thường đã mở sẵn sáu rule để bạn vào được ngay: Ingress TCP cổng 22 (SSH), 80 (HTTP) và 443 (HTTPS) từ bất kỳ đâu, qua cả IPv6 (`::/0`) lẫn IPv4 (`0.0.0.0/0`). Network `default` tạo trước khi cổng 80 và 443 được mở mặc định thường cũng đã được thêm rule cho hai cổng đó, trừ rule bạn đã tự xoá. Xem [firewall rule](/vi/docs/guides/firewall/) và [IPv6 công khai](/vi/docs/guides/public-ipv6/).

Nếu lúc tài khoản bạn được duyệt chưa cluster nào có IPv6 công khai, bạn không nhận network này — tự tạo một cái như hướng dẫn bên dưới.

Network mặc định là một network bình thường: đổi tên, thêm/xoá firewall rule, hay xoá nó như mọi network khác. Xoá rồi thì nó không tự mọc lại.

Tài khoản tạo từ trước khi có tính năng này cũng nhận một network `default`, trừ khi đã có sẵn ít nhất một network của riêng mình.

## Tạo network

1. Mở trang **Mạng** ở thanh bên trái.
2. Bấm **Tạo mạng**.
3. Điền **Tên**. Tên dài tối đa 100 ký tự, chỉ gồm chữ, số, dấu gạch ngang (`-`) và gạch dưới (`_`), và phải bắt đầu bằng chữ hoặc số.
4. Chọn **Cluster**. Nếu bỏ trống, portal báo "Chọn một cluster" và không gửi gì.
5. Điền **CIDR** nếu bạn muốn chọn dải địa chỉ, ví dụ `10.0.0.0/24`. Ô này không bắt buộc. Nếu để trống, hệ thống tự chọn một dải và hiện nó ở cột **CIDR** khi network tạo xong.
6. Đánh dấu **Bật IPv6 công khai** nếu bạn muốn VM trên network này có địa chỉ IPv6 công khai. Traffic từ Internet bị chặn cho tới khi bạn thêm [rule firewall](/vi/docs/guides/firewall/) — đọc [IPv6 công khai](/vi/docs/guides/public-ipv6/) trước khi đánh dấu.
7. Bấm **Tạo mạng**.

Network mới hiện trong bảng với trạng thái **Creating**. Bảng poll lại mỗi 5 giây khi còn dòng nào đang thay đổi, rồi dừng. Hết **Creating**, network có thể hiện **Pending** hoặc **Unknown** một lúc trong khi hạ tầng hoàn tất việc dựng nó; bảng không poll vì **Unknown**, nên tải lại trang để thấy trạng thái kế. Khi trạng thái thành **Created**, bạn tạo được VM và firewall rule trên network đó. Nếu tạo không thành, dòng đó hiện **Failed**, **Errored**, **Unavailable**, **Unknown** hoặc **Not found**.

## Tên network

Tên phải khác nhau trong tài khoản của bạn. Trùng tên, portal báo "Đã có mạng trùng tên này" (mã `NETWORK_NAME_TAKEN`). Tên của một network đang xoá vẫn bị giữ. Khi xoá xong, bạn dùng lại được tên đó.

Bạn có thể đổi tên bằng nút **Đổi tên** trên dòng của network. Tên mới theo cùng luật như trên. Nếu bạn chọn một tên đã dùng, portal báo "Đã có mạng tên "<tên mới>"" (mã `NETWORK_NAME_TAKEN`). Nút **Đổi tên** bị tắt khi network đã bị yêu cầu xoá.

## Dải CIDR

Nếu bạn tự chọn CIDR, dải đó không được chồng lên dải của một network khác trong tài khoản, kể cả network đang xoá, hoặc đang tạo với dải bạn tự chọn. Nếu chồng, portal báo "CIDR này trùng với một mạng đã có" (mã `NETWORK_CIDR_OVERLAP`). Luật này chỉ xét các network của bạn. Tài khoản khác dùng cùng dải không ảnh hưởng tới bạn.

Địa chỉ IPv4 trong network chỉ để các VM trên cùng network nói chuyện với nhau. Network không có đường ra Internet qua IPv4. Xem [giới hạn hiện tại](/vi/docs/known-limitations/).

## Cluster

Network nằm trong cluster bạn chọn lúc tạo. Khi tạo VM, portal chỉ liệt kê các network đã **Created** trong cluster của VM.

## Hạn mức

Mặc định, một tài khoản mới có tối đa 2 network; network `default`, nếu bạn có, cũng tính vào đó. Khi đã đủ, portal báo "Đã vượt hạn mức mạng" (mã `NETWORK_QUOTA_EXCEEDED`). Hạn mức này có thể được điều chỉnh riêng cho tài khoản của bạn. Network đang xoá không còn tính vào hạn mức.

## Xoá network

1. Xoá hết các VM đang dùng network. Khi còn VM, nút **Xoá** bị tắt và hiện gợi ý "Xoá hết máy ảo trong mạng trước".
2. Bấm **Xoá** trên dòng của network.
3. Bấm **Xác nhận** trong hộp thoại.

Khi network còn VM hoặc còn [load balancer](/vi/docs/guides/load-balancer/) chưa xoá xong, nút **Xoá** bị tắt; nếu lý do là load balancer, rê chuột lên nút sẽ thấy "Xoá các load balancer của mạng này trước". Nếu server vẫn từ chối, portal báo "Không xoá được: mạng vẫn còn máy ảo hoặc load balancer" (mã `NETWORK_NOT_EMPTY`). Thứ tự xoá: load balancer, rồi VM, rồi network.

Sau khi xác nhận, portal báo "Đã xoá mạng", nhưng network vẫn nằm trong bảng với trạng thái **Deleting** cho tới khi xoá xong, rồi mới biến mất. Các firewall rule của network bị xoá cùng network. Nếu OpenViCloud không xoá được network, dòng đó hiện trạng thái OpenViCloud đọc được gần nhất của network — **Unknown** nếu chưa có — và lý do bằng chữ đỏ dưới dòng cluster; bấm **Xoá** lần nữa để thử lại.

Nút **Xoá** cũng tắt khi network còn đang **Creating** hoặc **Deleting**. Network có trạng thái **Failed** hoặc **Not found** vẫn xoá được.
