# Vietnam Civ (`vi-cil`)

Bản đồ chiến thuật tương tác dạng lưới lục giác **Uber H3** toàn lãnh thổ Việt Nam mang phong cách *Civilization*, trực quan hóa dữ liệu địa lý, dân số, công nghiệp, nông nghiệp, năng lượng và giao thương từ nguồn mở **OpenStreetMap** và ranh giới hành chính **63 tỉnh/thành** (bao gồm đầy đủ hai quần đảo **Hoàng Sa** và **Trường Sa**).

## Tính năng chính

- **Lưới lục giác H3 (resolution 6):** ~8.510 ô lục giác (~36 km²/ô) phủ kín đất liền, các đảo lớn (Phú Quốc, Côn Đảo, Cát Bà, Lý Sơn...) cùng quần đảo Hoàng Sa (Đà Nẵng) và Trường Sa (Khánh Hòa).
- **6 lớp dữ liệu bản đồ & nâng khối 3D:** Tổng quan Đế chế, Dân số & Đô thị, Sản xuất & Công nghiệp, Lương thực & Nông nghiệp, Năng lượng & Hạ tầng, Giao thương & Kết nối.
- **Empire Leaderboard:** Bảng xếp hạng Top 10 Tỉnh/Thành dẫn đầu theo từng chỉ số, bấm để bay camera (`flyTo`) và làm nổi bật ranh giới ô của tỉnh.
- **Interactive Histogram Legend:** Biểu đồ phân bố điểm 0–100 cho phép rê chuột hoặc kéo chọn khoảng điểm để lọc trực tiếp các ô lục giác trên bản đồ, kèm thống kê nhanh toàn quốc.
- **Tile & Province Inspector + Tìm kiếm nhanh (`/`):** Xem thứ hạng toàn quốc (`#rank/63`), so sánh trung bình cả nước và danh sách công trình hạ tầng thực tế (sân bay, cảng biển, KCN, nhà máy điện...).
- **Chế độ Giáo dục (Education Mode):** Chuyển đổi giữa chế độ **Học sinh** (giải thích nhân–quả vì sao vùng đạt điểm cao) và **Chuyên sâu**; tích hợp 9 **Nhiệm vụ Khám phá Địa lý** lưu huy hiệu cục bộ, công cụ **So sánh 2 Tỉnh/Thành** và **Cẩm nang Địa lý (Civilopedia)** về 6 vùng kinh tế & phương pháp luận dữ liệu.
- **Đa bản đồ nền (Multi-Basemap Switcher):** Chuyển đổi mượt mà giữa 4 kiểu nền (*Civilization*, *Vệ tinh thật*, *Địa hình*, *Đường phố*) kèm tùy chỉnh độ mờ lưới lục giác H3 (100% / 55% / Ẩn lưới).
- **URL Hash State:** Chia sẻ trực tiếp góc nhìn, lớp dữ liệu, chế độ 3D, bản đồ nền, chế độ hiển thị và tỉnh/ô đang chọn qua URL.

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

Dự án frontend là ứng dụng tĩnh hoàn toàn (`web/dist`), có thể deploy miễn phí trong vài phút:

### GitHub Pages (tự động qua GitHub Actions)
1. Repository đã có sẵn workflow [`.github/workflows/deploy-pages.yml`](.github/workflows/deploy-pages.yml) tự build `web/dist` khi push lên `master`/`main`.
2. Vào **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. Sau khi workflow chạy xong, truy cập tại `https://tongvtdan.github.io/vi-cil/`.

### Cloudflare Pages
1. Kết nối repository GitHub vào **Cloudflare Dashboard → Workers & Pages → Create → Pages**.
2. Cấu hình build:
   - **Root directory:** `web`
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
3. Bấm **Save and Deploy**.

### Vercel (Live: https://vietnam-civ.vercel.app)
1. Import repository vào **Vercel Dashboard → Add New Project**.
2. Cấu hình build:
   - **Root Directory:** `web`
   - **Framework Preset:** `Vite`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
3. Bấm **Deploy** (hoặc chạy `vercel --cwd web --prod`).
