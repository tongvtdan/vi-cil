# Kế hoạch thử nghiệm với người dùng thật — Vietnam Civ

Mục tiêu: kiểm tra xem giáo viên và học sinh có hiểu và dùng được ứng dụng **mà không cần ai giải thích** hay không, sau các đợt cải thiện giao diện (bỏ thuật ngữ H3/OSM, chế độ Học sinh mặc định, màn hình chào, menu điện thoại).

## 1. Người tham gia

| Nhóm | Số người | Gợi ý |
|---|---|---|
| Học sinh THCS/THPT | 3–5 | Mỗi người một thiết bị quen dùng (điện thoại hoặc máy tính) |
| Giáo viên Địa lí/Lịch sử | 2–3 | Có thể dùng máy chiếu để thử cảnh dạy trên lớp |
| Người tò mò về Việt Nam | 1–2 | Không có kiến thức chuyên môn |

Tối thiểu 5 người để thấy được phần lớn vấn đề lặp lại. Nên có ít nhất 2 người thử trên **điện thoại**.

## 2. Chuẩn bị

- Mở bản triển khai thật, **xoá dữ liệu trình duyệt** (hoặc dùng cửa sổ ẩn danh) để thấy màn hình chào lần đầu.
- Người điều phối **không giải thích, không gợi ý** trong lúc thử. Chỉ nhắc: "Em cứ nói to điều em đang nghĩ."
- Ghi màn hình hoặc ghi chép thời gian và chỗ người dùng ngập ngừng.
- Nói trước: "Chúng tôi đang thử ứng dụng, không phải thử em. Làm sai là thông tin quý."

## 3. Nhiệm vụ (giao từng việc, không chỉ đường)

| # | Nhiệm vụ | Điều quan sát | Làm được? (Có/Khó/Không) |
|---|---|---|---|
| 1 | Mở ứng dụng. Cho biết đây là gì và dùng để làm gì. | Màn hình chào có đủ rõ không? Có đọc không? | |
| 2 | Tìm và xem thông tin về tỉnh/thành nơi em sống. | Dùng ô tìm kiếm hay bấm bản đồ? Mất bao lâu? | |
| 3 | Cho biết tỉnh đó đông dân thứ mấy cả nước. | Có hiểu "hạng 2/34" không? | |
| 4 | Chuyển bản đồ sang xem **Nông nghiệp**. Màu sáng/tối nghĩa là gì? | Có hiểu thang điểm 0–100 không? | |
| 5 | Bấm vào một ô trên bản đồ. Ô đó cho em biết điều gì? | Có hiểu "ô bản đồ" và độ cao không? | |
| 6 | Tìm quần đảo Hoàng Sa. | Dùng ô tìm kiếm, nút định vị hay kéo bản đồ? | |
| 7 | Làm một **Nhiệm vụ** bất kỳ. | Có tìm thấy nút Nhiệm vụ? Gợi ý có giúp được không? | |
| 8 | So sánh tỉnh của em với một tỉnh khác. | Có tìm thấy chức năng So sánh? Có hiểu kết quả? | |
| 9 | Tìm hiểu vì sao có "34 tỉnh" và "63 tỉnh". | Có hiểu "sau/trước 2025" không? | |
| 10 | Gửi cho bạn góc nhìn đang xem. | Có tìm thấy nút Chia sẻ? | |
| 11 | (Giáo viên) Em sẽ dùng chức năng nào để dạy một bài về đồng bằng sông Cửu Long? | Giáo viên có thấy ứng dụng hữu ích cho lớp học? | |

Nhiệm vụ 10 trên điện thoại kiểm tra menu "Menu" mới.

## 4. Câu hỏi sau khi thử (hỏi miệng, 5 phút)

1. Có từ hay con số nào em không hiểu? (hỏi cụ thể: "điểm 0–100", "hạng", "ô bản đồ", "GRDP", "Đế chế")
2. Chỗ nào em thấy rối hoặc không biết bấm gì?
3. Chữ có đủ lớn, dễ đọc không? (đặc biệt trên điện thoại hoặc máy chiếu)
4. Em thích nhất điều gì? Muốn có thêm gì?
5. Em có muốn dùng lại không? Sẽ giới thiệu cho ai?
6. (Giáo viên) Nội dung có phù hợp chương trình GDPT 2018 không? Thiếu nội dung nào?

## 5. Ghi nhận và đánh giá

Ghi mỗi vấn đề thành một dòng:

| Người thử | Thiết bị | Nhiệm vụ # | Hiện tượng | Mức độ |
|---|---|---|---|---|

Mức độ: **Chặn** (không làm được) · **Nặng** (làm được nhưng rất khó) · **Nhẹ** (hơi khó hiểu) · **Gợi ý**.

Chỉ số gợi ý:
- Tỉ lệ hoàn thành mỗi nhiệm vụ (mục tiêu: ≥ 80% không cần trợ giúp).
- Thời gian hoàn thành nhiệm vụ 2 và 6 (mục tiêu: dưới 1 phút).
- Số từ/chỉ số mà từ 2 người trở lên không hiểu.

## 6. Sau khi thử

1. Gom các vấn đề trùng nhau, xếp theo mức độ và số người gặp.
2. Sửa các vấn đề **Chặn** và **Nặng** trước, rồi thử lại với 2–3 người mới.
3. Cập nhật `CHANGELOG.md` và đối chiếu kết quả với mục 2.4 của `docs/PRD.md`.

## 7. Những điều chưa kiểm tra bằng máy (cần người thật)

- Cảm giác khi cảm ứng trên điện thoại thật (ảnh chụp kiểm tra chỉ dùng cửa sổ trình duyệt thu hẹp).
- Chữ có đọc được trên máy chiếu lớp học hay không.
- Quest, So sánh và Cẩm nang ở màn hình điện thoại chưa được rà kỹ.
- Người dùng có hiểu "Chế độ Học sinh / Chuyên sâu" mà không cần giải thích không.
- Trình đọc màn hình: bản đồ có mô tả và phím mũi tên, nhưng chưa chọn được ô hay tỉnh bằng bàn phím.
