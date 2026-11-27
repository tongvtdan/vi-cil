# PRD & Đặc tả Kỹ thuật — Vietnam Civ (`vi-cil`)

## 1. Tổng quan & Mục tiêu sản phẩm
Biến dữ liệu địa lý, dân số, hạ tầng và kinh tế công khai của Việt Nam thành một bản đồ tương tác dạng lưới lục giác (Hexagonal Grid) mang phong cách game chiến thuật *Civilization* (lấy cảm hứng từ `usaciv`), phục vụ cả nhu cầu **khám phá dữ liệu lãnh thổ** lẫn **giáo dục Địa lý tương tác** cho học sinh và trẻ em: giúp người học tự khám phá quy luật nhân–quả giữa địa hình, sông ngòi, hạ tầng, tài nguyên và kinh tế vùng miền thông qua tương tác trực quan thay vì học thuộc lòng (từ cấp tỉnh/thành đến từng ô ~36 km²).

## 2. Yêu cầu chức năng cốt lõi

### 2.1. Lưới lục giác toàn lãnh thổ (Hex Grid)
- Bao phủ toàn bộ đất liền Việt Nam, các đảo lớn (Phú Quốc, Côn Đảo, Lý Sơn, Cát Bà...) và **hiển thị đầy đủ hai quần đảo Hoàng Sa (Đà Nẵng) và Trường Sa (Khánh Hòa)** với nhãn chủ quyền rõ ràng.
- Sử dụng chuẩn lưới **Uber H3 cấp 6** (diện tích trung bình ~36,1 km²/ô, tổng cộng khoảng 9.500–10.000 ô trên đất liền và vùng biển đảo).

### 2.2. Hệ thống 5 lớp dữ liệu "Chỉ số Đế chế" (Empire Yields)
1. **Dân số & Đô thị (`pop`):** Mật độ dân cư, phân cấp đô thị (Thủ đô/Siêu đô thị, Đô thị loại 1, Thị trấn, Vùng thưa dân).
2. **Sản xuất & Công nghiệp (`prod`):** Tập trung khu công nghiệp, nhà máy, cụm cảng, đường cao tốc, đường sắt.
3. **Lương thực & Nông nghiệp (`food`):** Vùng đồng bằng, đất trồng lúa, mạng lưới sông ngòi, thủy lợi.
4. **Năng lượng & Hạ tầng (`energy`):** Nhà máy thủy điện, nhiệt điện, điện mặt trời/gió, trạm biến áp lớn.
5. **Giao thương & Kết nối (`trade`):** Sân bay, cảng biển quốc tế, cửa khẩu biên giới, nút giao cao tốc.

### 2.3. Trải nghiệm tương tác bản đồ (Map UX — phong cách `usaciv`)
- **Top Empire Yield Bar:** Thanh đỉnh màn hình hiển thị tổng hợp 5 chỉ số toàn quốc (kèm tổng số ô H3 và hạ tầng đã lập chỉ mục), ô tìm kiếm nhanh tỉnh/thành hoặc địa danh (`/`), nút chuyển chế độ Giáo dục và nút mở Cẩm nang Địa lý.
- **Bottom Layer/Lens Dock:** Thanh điều khiển phía dưới cho phép chuyển đổi mượt mà giữa 6 chế độ hiển thị (*Tổng quan Đế chế*, *Dân số*, *Công nghiệp*, *Nông nghiệp*, *Năng lượng*, *Giao thương*), bật/tắt chế độ **nâng khối 3D** (độ cao ô lục giác tỷ lệ thuận với chỉ số đang chọn), và bật/tắt các lớp phủ bản đồ (cao tốc/đường sắt, cảng/sân bay, nhãn đô thị kiểu Civ).
- **Bottom-Left Live Minimap:** Bản đồ thu nhỏ tự động cập nhật màu sắc theo lớp dữ liệu đang chọn kèm khung vùng nhìn hiện tại, hỗ trợ bấm/kéo để nhảy nhanh dọc chiều dài Bắc–Nam hoặc tới **Quần đảo Hoàng Sa** và **Quần đảo Trường Sa**.
- **Interactive Histogram Legend:** Thẻ chú giải thang điểm 0–100 kèm biểu đồ phân bố (histogram); người dùng có thể rê chuột hoặc kéo chọn khoảng điểm để lọc và làm nổi bật các ô lục giác tương ứng trực tiếp trên bản đồ.
- **Ranked Tile & Province Inspector:** Khi rê chuột hoặc bấm vào bất kỳ ô lục giác nào, hiển thị tên tỉnh/thành, vùng kinh tế, loại địa hình, 5 thẻ chỉ số Yield kèm **thứ hạng toàn quốc (`#rank`)** và so sánh với trung bình Việt Nam, cùng danh sách hạ tầng thực tế nằm trong ô đó (tên KCN, sân bay, cảng, nhà máy điện...).
- **Empire Leaderboard:** Bảng xếp hạng Top 10 Tỉnh/Thành dẫn đầu theo từng chỉ số kèm nút bấm bay camera (`flyTo`) thẳng tới địa phương đó và làm nổi bật ranh giới/các ô của tỉnh.
- **Shareable URL Hash State:** Lưu trạng thái góc nhìn (`lat/lng/zoom`), lớp dữ liệu đang bật, ô/tỉnh đang chọn và chế độ hiển thị vào URL hash để dễ chia sẻ bài học hoặc góc nhìn.

### 2.4. Chế độ Giáo dục (Education Mode — Khám phá Địa lý)
- **Chuyển đổi Học sinh / Chuyên sâu (`Explorer` vs. `Analyst`):** Khi bật chế độ Học sinh/Giáo dục, các nhãn chỉ số được đơn giản hóa kèm giải thích nhân–quả bằng tiếng Việt dễ hiểu (ví dụ: vì sao vùng đồng bằng sông Hồng & ĐBSCL đạt điểm Lương thực cao, vì sao vùng núi + sông lớn tập trung Thủy điện, vì sao cửa sông/ven biển dẫn đầu Giao thương).
- **Nhiệm vụ Khám phá (`Discovery Quests`):** Hệ thống thử thách địa lý tính điểm trực tiếp từ dữ liệu thật trong `vn_hex_grid.json` và `provinces_summary.json` (tuyệt đối không bịa số liệu), ví dụ: tìm tỉnh dẫn đầu Nông nghiệp ở ĐBSCL, tìm trung tâm Thủy điện miền Bắc, định vị **Quần đảo Hoàng Sa** và **Quần đảo Trường Sa**, hoặc tìm đầu mối Giao thương phía Nam — có gợi ý từng bước (tự chuyển lớp dữ liệu/vùng liên quan), huy hiệu hoàn thành lưu cục bộ và thẻ kiến thức ngắn sau mỗi nhiệm vụ.
- **So sánh 2 Tỉnh/Thành (`Province Compare`):** Đặt hai tỉnh/thành bất kỳ cạnh nhau (ví dụ quê hương của học sinh vs. một tỉnh/thành khác) dưới dạng thẻ chiến thuật *Civilization*, đối chiếu 5 chỉ số Yield, thứ hạng toàn quốc, vùng kinh tế và các công trình tiêu biểu.
- **Cẩm nang Địa lý (`Geography Almanac`):** Cửa sổ tra cứu kiểu *Civilopedia* giải thích đặc trưng 6 vùng kinh tế Việt Nam, ý nghĩa thực tế của 5 trụ cột Đế chế, nguồn dữ liệu mở (OpenStreetMap, GADM/VN boundaries) và công thức tính điểm minh bạch để rèn luyện tư duy đọc hiểu dữ liệu.

## 3. Đặc tả Kỹ thuật (Technical Specification)

### 3.1. Kiến trúc hệ thống (Static-First Architecture)
Toàn bộ dữ liệu được tiền xử lý bằng Python thành file tĩnh tối ưu trước khi nạp vào Frontend:
- **Data Pipeline (`/pipeline`):** Python 3.11+, `h3` (v4+), `shapely`, `requests` (gọi Overpass API của OpenStreetMap). Xuất ra `web/public/data/vn_hex_grid.json` và `web/public/data/provinces_summary.json`.
- **Frontend (`/web`):** React 19 + TypeScript + Vite + Tailwind CSS + **MapLibre GL JS** + **Deck.gl (`H3HexagonLayer`)**. Không sử dụng Mapbox hay Google Maps API để tránh phát sinh chi phí.

### 3.2. Cấu trúc thư mục dự án
```text
vi-cil/
├── AGENTS.md
├── CLAUDE.md
├── docs/
│   ├── PRD.md
│   └── PROMPTS.md
├── pipeline/
│   ├── requirements.txt
│   ├── 01_fetch_boundaries.py # Tải ranh giới VN + kiểm tra Hoàng Sa/Trường Sa
│   ├── 02_fetch_osm_infra.py  # Truy vấn Overpass API (cảng, sân bay, KCN, điện, cao tốc)
│   ├── 03_build_hex_grid.py   # Chia lưới H3 res=6, tính toán 5 chỉ số Yield
│   └── validate_data.py       # Script kiểm thử toàn vẹn dữ liệu
└── web/
    ├── public/data/
    │   ├── vn_hex_grid.json
    │   └── provinces_summary.json
    └── src/
        ├── components/        # MapCanvas, TopEmpireBar, LayerDock, Minimap, HistogramLegend, TileInspector, Leaderboard, QuestPanel, ProvinceCompare, AlmanacModal
        ├── data/
        │   └── quests.ts      # Bộ nhiệm vụ Khám phá Địa lý đối chiếu dữ liệu thật
        └── types/hex.ts
```

### 3.3. Lược đồ dữ liệu (`vn_hex_grid.json` & `provinces_summary.json`)
Mỗi phần tử trong mảng JSON `vn_hex_grid.json` (tối ưu khóa ngắn gọn, tổng dung lượng < 5MB) đại diện cho một ô lục giác H3:
```json
{
  "h3": "86414c12fffffff",
  "province": "TP. Hồ Chí Minh",
  "region": "Đông Nam Bộ",
  "terrain": "urban",
  "elev": 12,
  "yields": {
    "pop": 92,
    "prod": 88,
    "food": 15,
    "energy": 64,
    "trade": 95
  },
  "features": ["Cảng Cát Lái", "KCX Tân Thuận"]
}
```

File `provinces_summary.json` tổng hợp theo từng tỉnh/thành phục vụ *Empire Leaderboard*, *Tile/Province Inspector*, *Province Compare* và *Discovery Quests*:
```json
{
  "province": "TP. Hồ Chí Minh",
  "region": "Đông Nam Bộ",
  "center": [10.7769, 106.7009],
  "hexCount": 62,
  "avgYields": { "pop": 78, "prod": 74, "food": 24, "energy": 58, "trade": 81 },
  "maxYields": { "pop": 98, "prod": 95, "food": 62, "energy": 85, "trade": 97 },
  "ranks": { "pop": 1, "prod": 1, "food": 42, "energy": 3, "trade": 1 },
  "topFeatures": ["Cảng Cát Lái", "Sân bay Tân Sơn Nhất", "KCX Tân Thuận"]
}
```
