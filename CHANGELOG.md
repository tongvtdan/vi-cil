# Changelog

## [1.0.0] - 2026-11-28

Phiên bản phát hành chính thức đầu tiên (**v1.0.0**) của **Vietnam Civ (`vi-cil`)** — Bản đồ chiến thuật tương tác dạng lưới lục giác Uber H3 toàn lãnh thổ Việt Nam phục vụ khám phá dữ liệu địa lý, hạ tầng thực tế và giáo dục Lịch sử – Địa lí theo Chương trình GDPT 2018.

### Tính năng nổi bật
- **Lưới lục giác H3 toàn quốc (8.510 ô, 1.74 MB):** Phủ kín đất liền, các đảo lớn (Phú Quốc, Côn Đảo, Cát Bà, Lý Sơn) cùng đầy đủ hai quần đảo **Hoàng Sa (16.5°N, 112.0°E — TP. Đà Nẵng, 24 ô)** và **Trường Sa (10.0°N, 114.5°E — tỉnh Khánh Hòa, 243 ô)**.
- **Chế độ hành chính kép 34 tỉnh (2025) & 63 tỉnh:** Hỗ trợ chuyển đổi mượt mà theo Nghị quyết 202/2025/QH15, Nghị quyết 306/NQ-CP & Thông tư 17/2025/TT-BGDĐT cùng ranh giới hòa trộn `vn_provinces_borders_34.geojson` (36 đối tượng).
- **7 lớp bản đồ & nâng khối 3D:** Tổng quan Đế chế, Địa hình & Độ cao Atlat (`SRTM90m DEM`), Dân số & Đô thị, Sản xuất & Công nghiệp, Lương thực & Nông nghiệp, Năng lượng & Hạ tầng, Giao thương & Kết nối.
- **Dữ liệu thực tế OpenStreetMap & Tổng cục Thống kê (GSO):** Lập chỉ mục 2.565 ô có công trình thực tế (cao tốc, đường sắt, cảng biển, sân bay, cửa khẩu, nhà máy điện, KCN) cùng số liệu dân số, diện tích, mật độ, tỷ lệ đô thị hóa, GRDP/người và HDI cho toàn bộ 63 tỉnh gốc và 34 tỉnh mới.
- **Hệ sinh thái Giáo dục GDPT 2018:**
  - **21 Di tích Lịch sử & Chủ quyền Biển đảo** phân theo 3 thời kỳ (*Dựng nước*, *Phong kiến*, *Hiện đại*).
  - **3 Hành trình Chủ đề chung** điều khiển camera tự động (*Văn minh châu thổ*, *Đô thị lịch sử*, *Chủ quyền Biển Đông*).
  - **16 Nhiệm vụ Khám phá** theo 3 cấp học (Tiểu học, THCS, THPT) tích hợp câu hỏi trắc nghiệm *"Vì sao?"* và huy hiệu lưu cục bộ.
  - **So sánh 2 Tỉnh/Thành & 2 Vùng kinh tế**, ghim **Địa phương em** và **Cẩm nang Địa lý (Civilopedia)**.
- **Đường bay & kết nối 22 cảng hàng không (`airports.ts`):** Mô phỏng tuyến bay kết nối từ 22 cảng hàng không dân dụng/thương mại Việt Nam tới điểm đến đang chọn (hỗ trợ bay thẳng và nối chuyến qua hub Nội Bài/Đà Nẵng/Tân Sơn Nhất).
- **4 bản đồ nền & chia sẻ URL Hash State:** *Civilization*, *Vệ tinh thật*, *Địa hình*, *Đường phố* kèm tùy chỉnh độ mờ lưới H3 và đồng bộ trạng thái qua URL hash.

### Sửa lỗi & hoàn thiện trước phát hành v1.0.0
- Đồng bộ `adminMode` khởi tạo và xử lý nút Back/Forward trình duyệt (`hashchange`) cho cả `adminMode`, `showHistory` và `homeProvince`.
- Khớp chính xác tiêu chí nhiệm vụ `Top 3 địa phương đông dân nhất cả nước` với bảng xếp hạng dân số thực tế GSO, chuẩn hóa thông tin độ cao vùng Tây Bắc ở chế độ 34/63 tỉnh, và ngăn bấm nhầm di tích đất liền hoàn thành nhiệm vụ Hoàng Sa/Trường Sa.
- Hiệu chỉnh tọa độ **Chiến địa sông Bạch Đằng** (Quảng Ninh) và **Địa đạo Củ Chi** (TP. Hồ Chí Minh) để 21/21 di tích nằm đúng ô H3 tỉnh/thành sở tại.
- Nâng cấp toàn diện tìm kiếm (`TopEmpireBar` & `App`): hỗ trợ điều hướng bàn phím (`↑`/`↓`/`Enter`/`Esc`), click-outside ổn định, từ đồng nghĩa phổ thông (`hcm`, `tp hcm`, `sai gon`, `hn`, `dn`, `brvt`, `hue`...), xếp hạng theo độ liên quan và khử trùng tuyến đường liên tỉnh, phân nhóm dropdown rõ ràng và đóng bảng phụ trên mobile khi chọn công trình.
- Sửa lỗi cắt dropdown tìm kiếm trên thiết bị di động (`TopEmpireBar`), hỗ trợ tìm tên tỉnh cũ trong chế độ 34 tỉnh, sửa lỗi khóa state khi đổi tỉnh thứ 2 trong `ProvinceCompare`, giữ nguyên tab `Chủ đề chung` khi thoát hành trình ở `QuestPanel`, và hiển thị mét độ cao đồng bộ trên City Banners, Tooltip di tích và Histogram badge.
