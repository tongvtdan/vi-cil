# AGENTS.md — Quy chuẩn phát triển dự án Vietnam Civ (vi-cil)

## Nguyên tắc cốt lõi
1. **Toàn vẹn lãnh thổ:** Mọi bản đồ và dữ liệu địa lý của Việt Nam BẮT BUỘC phải bao gồm đầy đủ hai quần đảo Hoàng Sa (16.5°N, 112.0°E) và Trường Sa (10.0°N, 114.5°E) cùng nhãn tiếng Việt có dấu rõ ràng. Không sử dụng bản đồ nền có đường lưỡi bò hay tên gọi sai lệch.
2. **Dữ liệu thật, không bịa số:** Không hardcode hoặc random giả tạo dữ liệu hạ tầng nếu có thể truy vấn từ OpenStreetMap / nguồn mở. Nếu một API bị giới hạn tốc độ (rate limit), phải viết cơ chế cache ra thư mục `pipeline/cache/` và retry có độ trễ.
3. **Tiết kiệm kích thước JSON:** File `vn_hex_grid.json` cuối cùng phải tối ưu dung lượng (dưới 5MB) bằng cách rút gọn tên khóa và chỉ giữ tối đa 2 chữ số thập phân cho các giá trị số nếu cần.
4. **Kiểm chứng bắt buộc:** Mọi script trong `pipeline/` sau khi chạy phải vượt qua `python pipeline/validate_data.py`. Mọi thay đổi ở `web/` phải chạy `npm run build` không lỗi TypeScript trước khi báo hoàn thành.
5. **Thẩm mỹ Civilization:** Giao diện sử dụng tông màu tối cổ điển (`#0b1116` nền biển, `#1a242d` thẻ UI, `#d4af37` vàng đồng làm điểm nhấn), font chữ hỗ trợ đầy đủ tiếng Việt có dấu (`Be Vietnam Pro` kết hợp `Cinzel`).

## Cấu trúc dự án chuẩn
- `pipeline/`: Python data engineering scripts (Uber H3 v4+, Shapely, Overpass API).
- `web/`: React 19 + TypeScript + Vite + Tailwind CSS + MapLibre GL + Deck.gl.
- `docs/`: Tài liệu PRD, đặc tả kỹ thuật và prompt hướng dẫn.
