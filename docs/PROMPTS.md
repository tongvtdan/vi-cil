# Bộ Prompts Triển Khai Dự Án Vietnam Civ (`vi-cil`)

Chạy lần lượt từng prompt dưới đây trong **Claude Code**, **Antigravity** hoặc **Codex**. Đợi AI Agent hoàn thành và kiểm chứng xong bước trước rồi mới chuyển sang bước tiếp theo.

## Prompt 1: Khởi tạo dự án & Pipeline thu thập dữ liệu mở Việt Nam

```text
Hãy đọc file AGENTS.md ở thư mục gốc và docs/PRD.md, sau đó khởi tạo dự án `vi-cil` theo đúng cấu trúc thư mục gồm `pipeline/` (Python) và `web/` (React + Vite + TypeScript + Tailwind + MapLibre GL + Deck.gl).

Trong bước 1 này, hãy tập trung hoàn thiện phần thu thập dữ liệu thô ở `pipeline/`:
1. Tạo `pipeline/requirements.txt` gồm `h3>=4.0.0`, `shapely`, `requests`, `tqdm`.
2. Viết `pipeline/01_fetch_boundaries.py`:
   - Tải GeoJSON ranh giới hành chính các tỉnh/thành Việt Nam từ nguồn mở đáng tin cậy trên GitHub hoặc Natural Earth / GADM, lưu vào `pipeline/cache/vn_provinces.geojson`.
   - Kiểm tra và bổ sung các vùng đa giác/điểm đại diện cho quần đảo Hoàng Sa (Đà Nẵng) và Trường Sa (Khánh Hòa) nếu bộ GeoJSON tải về bị thiếu.
3. Viết `pipeline/02_fetch_osm_infra.py`:
   - Sử dụng Overpass API (`https://overpass-api.de/api/interpreter`) với cơ chế cache từng nhóm truy vấn vào `pipeline/cache/` và tự động nghỉ 5 giây giữa các request để tránh lỗi 429.
   - Truy vấn các hạng mục hạ tầng thực tế tại Việt Nam:
     * Công nghiệp: `landuse=industrial` (khu công nghiệp, cụm công nghiệp)
     * Giao thông trọng điểm: `aeroway=aerodrome` (sân bay), `harbour=yes` hoặc `industrial=port` (cảng biển), `highway=motorway` (đường cao tốc), `railway=rail` (đường sắt)
     * Năng lượng: `power=plant` (nhà máy điện)
     * Đô thị: `place~"city|town"` (thành phố, thị xã, trung tâm dân cư)
4. Chạy thử cả 2 script này, xử lý mọi lỗi mạng hoặc phân tích cú pháp, và báo cáo lại số lượng tỉnh/thành cùng số lượng điểm hạ tầng thực tế đã tải được.
```

## Prompt 2: Chia lưới lục giác H3 & Tính toán 5 chỉ số "Game hóa"

```text
Dựa trên dữ liệu thực tế đã cache ở `pipeline/cache/`, hãy viết phần xử lý lưới lục giác và kiểm thử:

1. Viết `pipeline/03_build_hex_grid.py`:
   - Dùng thư viện `h3` phiên bản 4+ để phủ kín toàn bộ đa giác đất liền Việt Nam và các vùng đảo (gồm Phú Quốc, Côn Đảo, Hoàng Sa, Trường Sa) bằng lưới lục giác H3 ở độ phân giải `resolution = 6` (~36 km²/ô).
   - Ánh xạ từng ô H3 vào đúng `province` (tỉnh/thành) và `region` (vùng kinh tế).
   - Tính toán 5 chỉ số `yields` (chuẩn hóa thang điểm từ 0 đến 100) cho từng ô H3 dựa trên dữ liệu OpenStreetMap đã tải ở bước 1 và khoảng cách không gian (ví dụ: sức lan tỏa từ các KCN, cảng biển, sân bay, nhà máy điện, mật độ đô thị và vùng đồng bằng sông Hồng / ĐBSCL cho chỉ số `food`).
   - Gắn danh sách `features` (tối đa 3 tên hạ tầng nổi bật nhất nằm trong ô đó bằng tiếng Việt nếu có tên trong OSM).
   - Xuất ra 2 file: `web/public/data/vn_hex_grid.json` và `web/public/data/provinces_summary.json` (mỗi tỉnh gồm `province`, `region`, `center` `[lat, lng]`, `hexCount`, `avgYields`, `maxYields`, `ranks` theo từng chỉ số toàn quốc, và `topFeatures` từ tên công trình OSM thực tế — phục vụ Leaderboard, Province Compare và Education Quests).
2. Viết `pipeline/validate_data.py` để kiểm tra:
   - Không có ô H3 nào thiếu trường `province` hoặc có giá trị `NaN`.
   - Xác nhận có sự hiện diện của các ô H3 thuộc Hoàng Sa và Trường Sa.
   - Kiểm tra dung lượng `vn_hex_grid.json` dưới 5MB.
3. Chạy cả 2 script và khắc phục cho đến khi `validate_data.py` báo PASSED 100%.
```

## Prompt 3: Dựng giao diện Bản đồ Chiến thuật Civilization (`web/` — phong cách `usaciv`)

```text
Bây giờ hãy xây dựng ứng dụng web tương tác tại thư mục `web/` đọc trực tiếp hai file JSON vừa tạo ở `web/public/data/`, áp dụng bố cục HUD chiến thuật kiểu `usaciv`:

1. Cấu hình nền bản đồ:
   - Dùng `maplibre-gl` kết hợp `@deck.gl/react` và `@deck.gl/layers` / `@deck.gl/geo-layers` (`H3HexagonLayer`).
   - Sử dụng style bản đồ tối tối giản (Carto Dark Matter miễn phí không chữ hoặc tự tùy chỉnh style tối `#0b1116` cho biển và `#131c24` cho đất liền xung quanh) để làm nổi bật lớp lục giác Việt Nam.
   - Hiển thị nhãn chủ quyền tiếng Việt sắc nét cho Hà Nội, TP.HCM, Đà Nẵng, Quần đảo Hoàng Sa và Quần đảo Trường Sa, cùng các City Banner kiểu Civilization cho các đô thị lớn.
2. Giao diện người dùng (UI) phong cách game Civilization (tông màu `#141d24` / `#1a242d`, viền vàng đồng `#d4af37`, font `Be Vietnam Pro` + `Cinzel`):
   - **Top Empire Bar:** Tên dự án "VIETNAM CIV" + 5 thẻ tổng hợp chỉ số Đế chế toàn quốc + Thanh tìm kiếm nhanh (`/`) tỉnh/thành hoặc địa danh hạ tầng.
   - **Bottom Layer & Lens Dock:** Thanh điều khiển gọn phía dưới cho phép chuyển đổi mượt mà giữa 6 chế độ hiển thị: Tổng quan Đế chế (Overview), Dân số (Pop), Công nghiệp (Prod), Nông nghiệp (Food), Năng lượng (Energy), Giao thương (Trade), nút **3D Extrusion Toggle**, và bật/tắt lớp phủ hạ tầng (cao tốc/đường sắt, cảng/sân bay, nhãn đô thị).
   - **Bottom-Left Live Minimap:** Bản đồ thu nhỏ đồng bộ màu sắc với lớp đang chọn kèm khung vùng nhìn hiện tại, hỗ trợ bấm/kéo để nhảy nhanh dọc Bắc–Nam và tới Hoàng Sa / Trường Sa.
   - **Ranked Tile & Province Inspector (bên phải):** Khi người dùng hover hoặc click vào một ô lục giác, hiển thị thẻ chi tiết: Tên Tỉnh/Thành, Vùng, Loại địa hình, 5 thẻ chỉ số Yield kèm **thứ hạng toàn quốc (`#rank`)** và so sánh trung bình cả nước, cùng danh sách công trình thực tế (Sân bay, KCN, Cảng...) trong ô đó.
   - **URL Hash Persistence:** Lưu trạng thái góc nhìn, lớp dữ liệu và ô/tỉnh đang chọn vào URL hash để chia sẻ trực tiếp.
3. Chạy `npm run build` để đảm bảo không có lỗi TypeScript hoặc lỗi đóng gói Vite.
```

## Prompt 4: Bảng xếp hạng Tỉnh/Thành, Histogram tương tác & Tự kiểm thử

```text
Hãy hoàn thiện các tính năng khám phá nâng cao và kiểm thử giao diện thực tế cho `web/`:

1. Bổ sung **Empire Leaderboard (Bảng xếp hạng Đế chế)**:
   - Một bảng xếp hạng thu gọn có thể đóng/mở ở góc màn hình, liệt kê Top 10 Tỉnh/Thành dẫn đầu theo lớp dữ liệu đang chọn (ví dụ: Top Công nghiệp, Top Giao thương, Top Nông nghiệp).
   - Khi người dùng bấm vào một tỉnh/thành trên bảng xếp hạng, camera bản đồ tự động bay mượt (`flyTo`) đến trung tâm tỉnh đó và làm nổi bật ranh giới/các ô của tỉnh đó.
2. Nâng cấp chú giải thành **Interactive Histogram Legend**: thẻ nổi hiển thị thang điểm 0–100 kèm biểu đồ phân bố; người dùng có thể rê chuột hoặc kéo chọn khoảng điểm để lọc và làm nổi bật các ô lục giác tương ứng trên bản đồ, cùng thống kê nhanh toàn quốc (Tổng số ô H3, Tổng số công trình hạ tầng đã lập chỉ mục).
3. Khởi động dev server cục bộ, mở trình duyệt kiểm tra trực tiếp (hoặc viết script kiểm tra không có console error khi load `vn_hex_grid.json` và chuyển đổi qua lại giữa tất cả 6 layers), sửa triệt để mọi lỗi hiển thị trên cả màn hình desktop và mobile.
4. Viết file `README.md` ngắn gọn hướng dẫn cách chạy lại pipeline cập nhật dữ liệu và cách deploy miễn phí lên Cloudflare Pages hoặc Vercel.
```

## Prompt 5: Chế độ Giáo dục & Khám phá Địa lý (Education Mode)

```text
Hãy bổ sung **Chế độ Giáo dục (Education Mode — Khám phá Địa lý)** cho `web/`, biến bản đồ `vi-cil` thành công cụ học Địa lý Việt Nam trực quan cho học sinh từ dữ liệu thật trong `vn_hex_grid.json` và `provinces_summary.json`:

1. **Chuyển đổi Chế độ Học sinh / Chuyên sâu (`Explorer` vs. `Analyst`):**
   - Nút bật/tắt ngay trên Top Bar (`Học sinh` / `Chuyên sâu`), lưu lựa chọn vào `localStorage` và đồng bộ URL hash.
   - Ở chế độ `Học sinh`: hiển thị tên chỉ số gần gũi và thêm hộp **"Vì sao vùng này đạt điểm này?"** trong Tile Inspector để giải thích mối liên hệ địa lý nhân–quả bằng tiếng Việt dễ hiểu (ví dụ: đồng bằng + sông ngòi -> Lương thực; núi + thủy điện -> Năng lượng; cảng biển + sân bay + cao tốc -> Giao thương).
2. **Nhiệm vụ Khám phá (`QuestPanel` + `web/src/data/quests.ts`):**
   - Tạo bộ 8–10 nhiệm vụ khám phá địa lý đối chiếu trực tiếp với dữ liệu thật (bao gồm: ĐBSCL & Đồng bằng sông Hồng, trung tâm công nghiệp Bắc/Nam, thủy điện Tây Bắc/Tây Nguyên, đầu mối cảng biển/sân bay, và nhiệm vụ định vị chủ quyền **Quần đảo Hoàng Sa** & **Quần đảo Trường Sa**).
   - Có nút Gợi ý (tự động chuyển lớp dữ liệu hoặc gợi ý vùng), kiểm tra đáp án khi học sinh bấm đúng ô/tỉnh trên bản đồ, hiển thị thẻ kiến thức ngắn ("Bạn có biết?") và lưu tiến độ huy hiệu vào `localStorage`.
3. **So sánh 2 Tỉnh/Thành (`ProvinceCompare`):**
   - Cho phép học sinh chọn 2 tỉnh/thành bất kỳ (ví dụ quê hương của mình vs. một địa phương khác) để xem thẻ đối chiếu cạnh nhau: 5 chỉ số Yield, thứ hạng toàn quốc, vùng kinh tế và công trình hạ tầng tiêu biểu.
4. **Cẩm nang Địa lý (`AlmanacModal`):**
   - Cửa sổ tra cứu kiểu *Civilopedia* trình bày 6 vùng kinh tế Việt Nam, ý nghĩa của 5 trụ cột Đế chế, cùng nguồn dữ liệu mở (OSM/GADM) và công thức chuẩn hóa điểm để rèn kỹ năng đọc hiểu dữ liệu.
5. Chạy `npm run build` đảm bảo không lỗi TypeScript và kiểm thử trực tiếp toàn bộ luồng Education Mode trên trình duyệt desktop và mobile (không có console error).
```

## Mẹo thực chiến khi chạy
- **Nếu Overpass API bị timeout:** Nhắc agent chia truy vấn Overpass API theo từng vùng (Bắc, Trung, Nam) hoặc tăng `timeout:180` trong câu query Overpass QL.
- **Làm giàu thêm dữ liệu:** Sau khi chạy xong Prompt 4, bạn có thể bỏ các file Excel/CSV số liệu GRDP, FDI từ Tổng cục Thống kê vào `pipeline/raw_data/` rồi yêu cầu agent gộp thêm vào `03_build_hex_grid.py`.
