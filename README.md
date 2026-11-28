# Vietnam Civ (`vi-cil`) · v1.0.0

Bản đồ chiến thuật tương tác dạng lưới lục giác **Uber H3** toàn lãnh thổ Việt Nam mang phong cách *Civilization*, trực quan hóa dữ liệu địa hình, dân số, công nghiệp, nông nghiệp, năng lượng, giao thương và dòng chảy lịch sử từ nguồn mở **OpenStreetMap**, **SRTM90m DEM** và số liệu **Tổng cục Thống kê (GSO)** — hỗ trợ chuyển đổi linh hoạt giữa **34 tỉnh/thành & 6 vùng mới (NQ 202/2025/QH15 & TT 17/2025/TT-BGDĐT)** và **63 tỉnh/thành**, bao gồm đầy đủ hai quần đảo **Hoàng Sa** và **Trường Sa**.

## Tính năng chính (v1.0.0)

- **Lưới lục giác H3 (resolution 6):** 8.510 ô lục giác (~36 km²/ô) phủ kín đất liền, các đảo lớn (Phú Quốc, Côn Đảo, Cát Bà, Lý Sơn...) cùng quần đảo Hoàng Sa (Đà Nẵng, 24 ô) và Trường Sa (Khánh Hòa, 243 ô).
- **Chuyển đổi hành chính 34 tỉnh (2025) / 63 tỉnh:** Gộp ranh giới địa lý thực (`vn_provinces_borders_34.geojson`), cộng dồn dân số – diện tích – GRDP và tái xếp hạng tự động theo thời gian thực.
- **7 lớp dữ liệu bản đồ & nâng khối 3D:** Tổng quan Đế chế, Địa hình & Độ cao Atlat (SRTM90m DEM), Dân số & Đô thị, Sản xuất & Công nghiệp, Lương thực & Nông nghiệp, Năng lượng & Hạ tầng, Giao thương & Kết nối.
- **Lớp Di tích Lịch sử & 3 Hành trình Chủ đề chung GDPT 2018:** 21 di tích gắn với 3 thời kỳ (*Dựng nước*, *Phong kiến*, *Hiện đại*) và cột mốc chủ quyền Biển Đông, kèm 3 hành trình camera tự động (*Văn minh châu thổ*, *Đô thị lịch sử*, *Chủ quyền Biển Đông*).
- **16 Nhiệm vụ Khám phá & Câu hỏi "Vì sao?":** Phân theo 3 cấp học (Tiểu học, THCS, THPT), tự động chấm điểm theo chế độ 34/63 tỉnh, giải thích nhân–quả và lưu huy hiệu cục bộ.
- **Empire Leaderboard & Interactive Histogram Legend:** Bảng xếp hạng Top 10 Tỉnh/Thành dẫn đầu theo từng chỉ số (dân số thực tế GSO, độ cao TB, hoặc mật độ/ô H3) và biểu đồ phân bố 20 cột lọc trực tiếp trên bản đồ.
- **Tile & Province Inspector + Tìm kiếm nhanh (`/`):** Xem thứ hạng toàn quốc, số liệu thực tế GSO (dân số, diện tích, mật độ, tỷ lệ đô thị hóa, GRDP/người, HDI), ghim **Địa phương em** và tìm kiếm cả tên tỉnh cũ sau sáp nhập.
- **So sánh Địa phương & Vùng kinh tế:** Đối chiếu trực tiếp 2 tỉnh/thành hoặc 2 vùng kinh tế (kèm thế mạnh – hạn chế & thiên tai theo Địa lí 9, 12).
- **Cẩm nang Địa lý (Civilopedia) & Đa bản đồ nền:** Tổng hợp 6 vùng kinh tế, cơ sở pháp lý Biển Đông (Đội Hoàng Sa, Đội Bắc Hải, UNCLOS 1982), phương pháp luận dữ liệu, 4 kiểu bản đồ nền (*Civilization*, *Vệ tinh thật*, *Địa hình*, *Đường phố*) và chia sẻ URL Hash State.

## Cấu trúc thư mục

```text
vi-cil/
├── pipeline/               # Python data engineering (H3 v4+, Shapely, Overpass, SRTM DEM, GSO)
│   ├── 01_fetch_boundaries.py
│   ├── 02_fetch_osm_infra.py
│   ├── 02b_fetch_elevation.py
│   ├── 02c_fetch_gso_stats.py
│   ├── 03_build_hex_grid.py
│   └── validate_data.py
└── web/                    # React 19 + TypeScript + Vite + Tailwind + MapLibre GL + Deck.gl
    └── public/data/
        ├── vn_hex_grid.json
        ├── provinces_summary.json
        ├── vn_provinces_borders.geojson
        ├── vn_provinces_borders_34.geojson
        └── vn_infra_paths.json
```

## Chạy ứng dụng web cục bộ

Yêu cầu **Node.js 20+**:

```bash
cd web
npm install
npm run dev
```

Mở trình duyệt tại `http://localhost:5173`. Để kiểm tra TypeScript và đóng gói production:

```bash
cd web
npm run build
```

## Cập nhật dữ liệu từ Pipeline (`pipeline/`)

Yêu cầu **Python 3.11+**. Các truy vấn Overpass API tự động cache vào `pipeline/cache/` và nghỉ 5 giây giữa mỗi nhóm truy vấn để tránh rate limit.

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r pipeline/requirements.txt

# 1. Tải ranh giới 63 tỉnh/thành + bổ sung Hoàng Sa & Trường Sa
python pipeline/01_fetch_boundaries.py

# 2. Tải dữ liệu hạ tầng thực tế từ OpenStreetMap (Overpass API)
python pipeline/02_fetch_osm_infra.py

# 2b. Tải độ cao địa hình thực tế SRTM90m DEM (OpenTopoData / Open-Meteo)
python pipeline/02b_fetch_elevation.py

# 2c. Tải mật độ dân số chính thức 63 tỉnh/thành (Tổng cục Thống kê GSO)
python pipeline/02c_fetch_gso_stats.py

# 3. Chia lưới H3 res=6, tính 5 chỉ số Yield và xuất JSON/GeoJSON cho frontend
python pipeline/03_build_hex_grid.py

# 4. Kiểm chứng toàn vẹn dữ liệu (bắt buộc PASSED 100%)
python pipeline/validate_data.py
```

## Deploy miễn phí

Ứng dụng web hiện đang được deploy tự động qua **Vercel** tại **https://vietnam-civ.vercel.app** mỗi khi push lên nhánh `master`.

### Vercel (Live: https://vietnam-civ.vercel.app)
- Cấu hình gốc đặt tại [vercel.json](vercel.json) (`installCommand: npm --prefix web ci`, `buildCommand: npm --prefix web run build`, `outputDirectory: web/dist`, kèm `Cache-Control` cho `/data/*`).
- Mọi commit đẩy lên `master` sẽ tự động build và cập nhật bản production, hoặc chạy thủ công bằng `vercel --cwd web --prod`.

### Cloudflare Pages
1. Kết nối repository GitHub vào **Cloudflare Dashboard → Workers & Pages → Create → Pages**.
2. Cấu hình build:
   - **Root directory:** `web`
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
3. Bấm **Save and Deploy**.
