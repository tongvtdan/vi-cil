import type { QuestDefinition } from '../types/hex';

export const DISCOVERY_QUESTS: QuestDefinition[] = [
  {
    id: 'mekong-rice',
    title: 'Vựa lúa số 1 Đồng bằng sông Cửu Long',
    prompt:
      'Hãy tìm và bấm vào tỉnh đứng hạng #1 cả nước về chỉ số Lương thực & Nông nghiệp ở vùng ĐBSCL.',
    layer: 'food',
    targetProvinces: ['Kiên Giang'],
    hint: 'Bật lớp Nông nghiệp, mở bảng Top 10 hoặc quan sát vùng cực Tây Nam ĐBSCL (đạt 93,4 điểm).',
    takeaway:
      'Kiên Giang đứng #1 toàn quốc về Nông nghiệp (93,4 điểm) nhờ đất phù sa màu mỡ, hệ thống kênh rạch chằng chịt, đảo Phú Quốc và ngư trường Tây Nam Bộ rộng lớn.',
  },
  {
    id: 'north-industry',
    title: 'Thủ phủ Công nghiệp số 1 cả nước',
    prompt:
      'Tìm tỉnh đứng hạng #1 toàn quốc về Sản xuất & Công nghiệp ở vùng Đồng bằng sông Hồng (không phải Hà Nội #3).',
    layer: 'prod',
    targetProvinces: ['Bắc Ninh'],
    hint: 'Bật lớp Công nghiệp và xem Top 10 — tỉnh nhỏ ngay phía Đông Bắc Thủ đô Hà Nội (đạt 82,6 điểm).',
    takeaway:
      'Bắc Ninh dẫn đầu #1 cả nước về Công nghiệp (82,6 điểm; Hà Nội xếp #3 với 75,1 điểm) nhờ mật độ dày đặc khu công nghiệp điện tử–chế tạo, kết nối nhanh tới Nội Bài và cảng Hải Phòng.',
  },
  {
    id: 'south-industry',
    title: 'Đầu tàu Công nghiệp Đông Nam Bộ',
    prompt:
      'Định vị đô thị dẫn đầu vùng Đông Nam Bộ (#2 toàn quốc) về Sản xuất & Công nghiệp.',
    layer: 'prod',
    targetProvinces: ['TP. Hồ Chí Minh'],
    hint: 'Quan sát vùng Đông Nam Bộ trên lớp Công nghiệp — trung tâm cảng Cát Lái, Tân Sơn Nhất và nhiều KCX/KCN.',
    takeaway:
      'TP. Hồ Chí Minh đứng #1 Đông Nam Bộ và #2 cả nước về Công nghiệp (77,8 điểm) nhờ hệ sinh thái cảng Cát Lái, sân bay Tân Sơn Nhất và các KCX/KCN trọng điểm.',
  },
  {
    id: 'renewable-energy',
    title: 'Thủ phủ Năng lượng Tái tạo Miền Trung',
    prompt:
      'Tìm tỉnh Duyên hải Nam Trung Bộ đứng hạng #1 cả nước về chỉ số Năng lượng nhờ nắng gió dồi dào.',
    layer: 'energy',
    targetProvinces: ['Ninh Thuận'],
    hint: 'Bật lớp Năng lượng và quan sát tỉnh ven biển Nam Trung Bộ có màu xanh lam sáng nhất (87,5 điểm).',
    takeaway:
      'Ninh Thuận dẫn đầu #1 toàn quốc về Năng lượng (87,5 điểm) nhờ bức xạ mặt trời cao và tốc độ gió ổn định quanh năm, tập trung nhiều nhà máy điện mặt trời và điện gió.',
  },
  {
    id: 'northwest-hydro',
    title: 'Trung tâm Thủy điện vùng núi Tây Bắc',
    prompt:
      'Tìm một trong ba tỉnh Tây Bắc trên hệ thống sông Đà sở hữu các nhà máy thủy điện bậc thang lớn (Sơn La, Lai Châu hoặc Hòa Bình).',
    layer: 'energy',
    targetProvinces: ['Sơn La', 'Lai Châu', 'Hòa Bình'],
    hint: 'Quan sát các cụm huy hiệu tia sét trên lớp Năng lượng dọc lưu vực sông Đà ở Tây Bắc.',
    takeaway:
      'Địa hình núi cao chia cắt mạnh kết hợp lưu lượng nước lớn của sông Đà giúp Sơn La, Lai Châu và Hòa Bình phát triển các bậc thang thủy điện công suất hàng đầu Đông Nam Á.',
  },
  {
    id: 'central-trade',
    title: 'Cửa ngõ Giao thương Miền Trung',
    prompt:
      'Tìm thành phố ven biển Miền Trung đứng đầu khu vực (#2 toàn quốc) về Giao thương & Kết nối.',
    layer: 'trade',
    targetProvinces: ['Đà Nẵng'],
    hint: 'Bật lớp Giao thương và tìm thành phố cảng có sân bay quốc tế ở trung tâm dải đất miền Trung (69,6 điểm).',
    takeaway:
      'Đà Nẵng xếp #2 toàn quốc về Giao thương (69,6 điểm) nhờ cảng nước sâu Tiên Sa, sân bay quốc tế Đà Nẵng và vị trí cửa ngõ ra biển của hành lang kinh tế Đông–Tây.',
  },
  {
    id: 'red-river-pop',
    title: 'Top 3 mật độ Đô thị cao nhất cả nước',
    prompt:
      'Tìm một trong ba tỉnh dẫn đầu bảng xếp hạng (#1, #2 hoặc #3 toàn quốc) về mật độ Dân số & Đô thị ở Đồng bằng sông Hồng.',
    layer: 'pop',
    targetProvinces: ['Bắc Ninh', 'Hưng Yên', 'Hải Dương'],
    hint: 'Chuyển sang lớp Dân số và mở bảng Top 10 để xem 3 tỉnh đứng đầu đạt trên 80 điểm.',
    takeaway:
      'Đồng bằng sông Hồng là vùng đất châu thổ trù phú, mật độ dân cư dày đặc — Bắc Ninh (#1: 86,7), Hưng Yên (#2: 86,6) và Hải Dương (#3: 80,1) dẫn đầu toàn quốc (Hà Nội xếp #8).',
  },
  {
    id: 'sovereignty-hoang-sa',
    title: 'Chủ quyền biển đảo: Quần đảo Hoàng Sa',
    prompt:
      'Hãy tìm và bấm trực tiếp vào một ô lục giác thuộc Quần đảo Hoàng Sa trên Biển Đông.',
    layer: 'overview',
    targetProvinces: ['Đà Nẵng'],
    targetArchipelago: 'Quần đảo Hoàng Sa',
    hint: 'Mở nút "Bản đồ" trên thanh dưới cùng (hoặc bấm vào bản đồ thu nhỏ) để bay tới tọa độ 16.5°N, 112.0°E.',
    takeaway:
      'Quần đảo Hoàng Sa là một phần lãnh thổ thiêng liêng của Việt Nam, trực thuộc thành phố Đà Nẵng, giữ vị trí chiến lược quan trọng trên tuyến hàng hải quốc tế Biển Đông.',
  },
  {
    id: 'sovereignty-truong-sa',
    title: 'Chủ quyền biển đảo: Quần đảo Trường Sa',
    prompt:
      'Hãy tìm và bấm trực tiếp vào một ô lục giác thuộc Quần đảo Trường Sa trên Biển Đông.',
    layer: 'overview',
    targetProvinces: ['Khánh Hòa'],
    targetArchipelago: 'Quần đảo Trường Sa',
    hint: 'Mở nút "Bản đồ" trên thanh dưới cùng (hoặc bấm vào bản đồ thu nhỏ) để bay tới vùng biển phía Đông Nam (10.0°N, 114.5°E).',
    takeaway:
      'Quần đảo Trường Sa trực thuộc tỉnh Khánh Hòa, là tiền tiêu bảo vệ chủ quyền biển đảo, thềm lục địa và nguồn lợi thủy hải sản giàu có của Việt Nam trên Biển Đông.',
  },
];
