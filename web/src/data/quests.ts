import type { QuestDefinition } from '../types/hex';

export const DISCOVERY_QUESTS: QuestDefinition[] = [
  {
    id: 'mekong-rice',
    title: 'Vựa lúa số 1 Đồng bằng sông Cửu Long',
    prompt:
      'Hãy tìm và bấm vào một tỉnh dẫn đầu cả nước về chỉ số Lương thực & Nông nghiệp ở cực Tây Nam Tổ quốc.',
    layer: 'food',
    targetProvinces: ['Kiên Giang', 'Cà Mau', 'Trà Vinh'],
    hint: 'Bật lớp Nông nghiệp và quan sát vùng ĐBSCL màu xanh lục đậm (Kiên Giang, Cà Mau, Trà Vinh).',
    takeaway:
      'Kiên Giang (#1 toàn quốc về Nông nghiệp với 93,4 điểm), Cà Mau (#2) và Trà Vinh (#3) nhờ đất phù sa màu mỡ, hệ thống kênh rạch chằng chịt và ngư trường rộng lớn.',
  },
  {
    id: 'north-industry',
    title: 'Thủ phủ Công nghiệp phía Bắc',
    prompt:
      'Tìm một trong những tỉnh/thành dẫn đầu cả nước về Sản xuất & Công nghiệp ở vùng Đồng bằng sông Hồng.',
    layer: 'prod',
    targetProvinces: ['Bắc Ninh', 'Hà Nội', 'Hưng Yên'],
    hint: 'Bật lớp Công nghiệp và tìm cụm ô màu cam rực phía Đông Bắc Thủ đô Hà Nội.',
    takeaway:
      'Bắc Ninh (#1 cả nước với 82,6 điểm Công nghiệp), Hà Nội (#3) và Hưng Yên (#4) hội tụ dày đặc khu công nghiệp điện tử–chế tạo, kết nối nhanh tới cảng Hải Phòng và sân bay Nội Bài.',
  },
  {
    id: 'south-industry',
    title: 'Đầu tàu Công nghiệp Đông Nam Bộ',
    prompt:
      'Định vị trung tâm công nghiệp–dịch vụ lớn nhất phía Nam trên bản đồ lưới lục giác.',
    layer: 'prod',
    targetProvinces: ['TP. Hồ Chí Minh', 'Bình Dương', 'Đồng Nai'],
    hint: 'Quan sát vùng Đông Nam Bộ nơi tập trung nhiều KCN/KCX và cảng biển trên lớp Công nghiệp.',
    takeaway:
      'TP. Hồ Chí Minh (#2 Công nghiệp, 77,8 điểm) cùng Bình Dương và Đồng Nai tạo thành tam giác công nghiệp năng động nhất cả nước nhờ hạ tầng cảng Cát Lái, sân bay Tân Sơn Nhất–Long Thành và mạng lưới KCN.',
  },
  {
    id: 'renewable-energy',
    title: 'Thủ phủ Năng lượng Tái tạo Miền Trung',
    prompt:
      'Tìm tỉnh Duyên hải Nam Trung Bộ đứng đầu cả nước về chỉ số Năng lượng nhờ nắng gió dồi dào.',
    layer: 'energy',
    targetProvinces: ['Ninh Thuận', 'Bình Thuận'],
    hint: 'Bật lớp Năng lượng và quan sát hai tỉnh ven biển cực Nam Trung Bộ có màu xanh lam sáng.',
    takeaway:
      'Ninh Thuận (#1 toàn quốc với 87,5 điểm Năng lượng) và Bình Thuận (#5) có bức xạ mặt trời cao và tốc độ gió ổn định quanh năm, trở thành trung tâm điện mặt trời và điện gió lớn nhất Việt Nam.',
  },
  {
    id: 'northwest-hydro',
    title: 'Trung tâm Thủy điện vùng núi Tây Bắc',
    prompt:
      'Tìm một tỉnh miền núi Tây Bắc sở hữu những nhà máy thủy điện bậc thang lớn nhất trên hệ thống sông Đà.',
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
      'Tìm tỉnh/thành ven biển Miền Trung xếp top đầu cả nước về Giao thương & Kết nối.',
    layer: 'trade',
    targetProvinces: ['Đà Nẵng', 'Khánh Hòa'],
    hint: 'Bật lớp Giao thương và tìm thành phố cảng có sân bay quốc tế ở trung tâm dải đất miền Trung.',
    takeaway:
      'Đà Nẵng (#2 toàn quốc với 69,6 điểm Giao thương) sở hữu cảng nước sâu Tiên Sa, sân bay quốc tế Đà Nẵng và nằm trên trục cao tốc–đường sắt Bắc Nam, là cửa ngõ ra biển của hành lang kinh tế Đông–Tây.',
  },
  {
    id: 'red-river-pop',
    title: 'Mật độ Đô thị cao Đồng bằng sông Hồng',
    prompt:
      'Tìm tỉnh/thành nằm trong nhóm 3 địa phương dẫn đầu cả nước về mật độ Dân số & Đô thị.',
    layer: 'pop',
    targetProvinces: ['Bắc Ninh', 'Hưng Yên', 'Hải Dương', 'Hà Nội'],
    hint: 'Chuyển sang lớp Dân số và kiểm tra các tỉnh diện tích gọn nhưng mật độ đô thị dày ở Đồng bằng sông Hồng.',
    takeaway:
      'Đồng bằng sông Hồng là vùng đất châu thổ lâu đời, bằng phẳng và trù phú nên mật độ dân cư rất cao — Bắc Ninh (#1), Hưng Yên (#2) và Hải Dương (#3) đều đạt trên 80 điểm trung bình.',
  },
  {
    id: 'sovereignty-hoang-sa',
    title: 'Chủ quyền biển đảo: Quần đảo Hoàng Sa',
    prompt:
      'Hãy tìm và bấm trực tiếp vào một ô lục giác thuộc Quần đảo Hoàng Sa trên Biển Đông.',
    layer: 'overview',
    targetProvinces: ['Đà Nẵng'],
    targetArchipelago: 'Quần đảo Hoàng Sa',
    hint: 'Dùng nút "Hoàng Sa" trên thanh đỉnh hoặc bản đồ thu nhỏ để bay tới tọa độ 16.5°N, 112.0°E.',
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
    hint: 'Dùng nút "Trường Sa" trên thanh đỉnh hoặc bản đồ thu nhỏ để bay tới vùng biển phía Đông Nam (10.0°N, 114.5°E).',
    takeaway:
      'Quần đảo Trường Sa trực thuộc tỉnh Khánh Hòa, là tiền tiêu bảo vệ chủ quyền biển đảo, thềm lục địa và nguồn lợi thủy hải sản giàu có của Việt Nam trên Biển Đông.',
  },
];
