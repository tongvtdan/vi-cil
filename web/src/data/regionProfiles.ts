export interface RegionProfile {
  summary: string;
  strengths: string[];
  challenges: string[];
  keySectors: string;
}

export const REGION_PROFILES: Record<string, RegionProfile> = {
  // ===== 6 VÙNG KINH TẾ - XÃ HỘI MỚI (NQ 306/NQ-CP & TT 17/2025/TT-BGDĐT) =====
  'Trung du và miền núi phía Bắc': {
    summary:
      'Địa hình núi cao và trung du chia cắt mạnh, có đường biên giới dài và hệ thống sông Đà – sông Lô giàu tiềm năng thủy điện.',
    strengths: [
      'Trữ năng thủy điện lớn nhất cả nước (Sơn La, Lai Châu, Hòa Bình)',
      'Giàu khoáng sản, lâm nghiệp và cây công nghiệp cận nhiệt (chè, hồi, quế)',
      'Du lịch sinh thái – văn hóa đa dân tộc và kinh tế cửa khẩu phía Bắc',
    ],
    challenges: [
      'Địa hình dốc gây khó khăn giao thông và nguy cơ lũ quét, sạt lở đất',
      'Rét đậm, rét hại, sương muối vùng núi cao ảnh hưởng nông nghiệp',
    ],
    keySectors: 'Thủy điện, khai khoáng, lâm nghiệp, cây công nghiệp & cửa khẩu',
  },
  'Đồng bằng sông Hồng': {
    summary:
      'Châu thổ phù sa màu mỡ, cái nôi văn minh lúa nước cổ đại và là trung tâm chính trị – công nghiệp – dịch vụ hàng đầu phía Bắc.',
    strengths: [
      'Mạng lưới đô thị, khu công nghiệp công nghệ cao dày đặc quanh Hà Nội – Bắc Ninh – Hải Phòng',
      'Hệ thống cảng biển Hải Phòng – Quảng Ninh, sân bay Nội Bài và cao tốc đồng bộ',
      'Nguồn nhân lực chất lượng cao, thâm canh lúa nước và thủy sản phát triển',
    ],
    challenges: [
      'Mật độ dân số rất cao gây áp lực lên hạ tầng đô thị, việc làm và môi trường',
      'Biến động thời tiết mùa đông và nguy cơ ngập úng đô thị khi mưa lớn',
    ],
    keySectors: 'Công nghiệp điện tử–chế tạo, cảng biển logistics, dịch vụ & nông nghiệp công nghệ cao',
  },
  'Bắc Trung Bộ': {
    summary:
      'Dải đất hẹp chuyển tiếp Bắc – Nam, hội tụ đủ 3 vùng sinh thái (núi phía Tây, đồng bằng giữa, biển phía Đông) cùng hành lang kinh tế Đông – Tây.',
    strengths: [
      'Kinh tế biển, cảng nước sâu (Nghi Sơn, Vũng Áng, Chân Mây) và cửa khẩu sang Lào',
      'Giàu tài nguyên du lịch di sản (Cố đô Huế, Phong Nha - Kẻ Bàng, Thành cổ Quảng Trị)',
      'Công nghiệp vật liệu xây dựng, lọc hóa dầu và năng lượng tái tạo đang mở rộng',
    ],
    challenges: [
      'Bão, áp thấp nhiệt đới, lũ lụt dồn dập vào mùa thu–đông',
      'Gió phơn Tây Nam khô nóng (gió Lào) và cát bay ven biển vào mùa hè',
    ],
    keySectors: 'Cảng biển, công nghiệp nặng, du lịch di sản & lâm–ngư nghiệp',
  },
  'Duyên hải Nam Trung Bộ và Tây Nguyên': {
    summary:
      'Vùng không gian hợp nhất liên kết cao nguyên đất đỏ bazan phía Tây với dải duyên hải nhiều vịnh sâu và hai quần đảo Hoàng Sa (Đà Nẵng), Trường Sa (Khánh Hòa).',
    strengths: [
      'Thủ phủ năng lượng tái tạo (điện mặt trời, điện gió ở Khánh Hòa/Ninh Thuận) và thủy điện bậc thang Tây Nguyên',
      'Chuỗi cảng nước sâu (Tiên Sa, Dung Quất, Quy Nhơn, Cam Ranh) gắn với ngư trường Biển Đông',
      'Cây công nghiệp dài ngày xuất khẩu (cà phê, hồ tiêu, cao su) trên đất đỏ bazan',
    ],
    challenges: [
      'Khô hạn kéo dài mùa khô ở cực Nam Trung Bộ & Tây Nguyên, thiếu nước tưới',
      'Bão biển, sạt lở đèo dốc kết nối giữa cao nguyên và duyên hải',
    ],
    keySectors: 'Năng lượng tái tạo, kinh tế biển đảo, cảng nước sâu & cây công nghiệp lâu năm',
  },
  'Đông Nam Bộ': {
    summary:
      'Đầu tàu kinh tế năng động nhất cả nước quanh siêu đô thị TP. Hồ Chí Minh, Đồng Nai và Tây Ninh, hội tụ cảng biển quốc tế và chuỗi KCN hiện đại.',
    strengths: [
      'Cụm cảng biển cửa ngõ Cái Mép – Thị Vải, Cát Lái và sân bay Tân Sơn Nhất – Long Thành',
      'Dẫn đầu về công nghiệp chế biến chế tạo, tài chính, thương mại và dịch vụ logistics',
      'Địa hình bán bình nguyên bằng phẳng, thuận lợi mở rộng KCN và vùng cây công nghiệp (cao su, điều)',
    ],
    challenges: [
      'Quá tải hạ tầng giao thông, ngập úng triều cường và áp lực ô nhiễm công nghiệp',
      'Thiếu nước ngọt vào mùa khô và cạnh tranh quỹ đất công nghiệp – đô thị',
    ],
    keySectors: 'Công nghiệp công nghệ cao, cảng biển quốc tế, tài chính – dịch vụ & hóa dầu',
  },
  'Đồng bằng sông Cửu Long': {
    summary:
      'Châu thổ hạ lưu sông Mê Kông (sông Tiền, sông Hậu) rộng lớn, vựa lúa gạo, trái cây nhiệt đới và thủy sản xuất khẩu số 1 Việt Nam.',
    strengths: [
      'Diện tích đất phù sa ngọt màu mỡ lớn nhất cả nước và mạng lưới kênh rạch giao thông thủy dày đặc',
      'Đứng đầu cả nước về sản lượng lúa gạo, trái cây và nuôi trồng – đánh bắt thủy hải sản',
      'Tiềm năng điện gió ven biển (Cà Mau, Vĩnh Long) và kinh tế đảo Phú Quốc',
    ],
    challenges: [
      'Xâm nhập mặn, sụt lún đất, thiếu phù sa và nước ngọt mùa khô do biến đổi khí hậu',
      'Sạt lở bờ sông – bờ biển và hạ tầng cao tốc liên vùng đang tiếp tục hoàn thiện',
    ],
    keySectors: 'Nông nghiệp lúa gạo – cây ăn quả, thủy sản xuất khẩu & năng lượng gió ven biển',
  },

  // ===== TƯƠNG THÍCH TÊN VÙNG CŨ (63 TỈNH TRƯỚC 2025) =====
  'Bắc Trung Bộ và Duyên hải miền Trung': {
    summary:
      'Dải đất ven biển kéo dài với nhiều cảng nước sâu, năng lượng gió–mặt trời và hai quần đảo Hoàng Sa (Đà Nẵng), Trường Sa (Khánh Hòa).',
    strengths: [
      'Đường bờ biển dài, nhiều vũng vịnh nước sâu xây dựng cảng biển quốc tế',
      'Dẫn đầu về năng lượng mặt trời và điện gió ven biển',
    ],
    challenges: [
      'Thiên tai bão lũ, gió phơn Tây Nam khô nóng và cát bay ven biển',
      'Dải đồng bằng hẹp ngang bị chia cắt bởi các dãy núi đâm ngang ra biển',
    ],
    keySectors: 'Kinh tế biển đảo, cảng nước sâu, năng lượng tái tạo & du lịch di sản',
  },
  'Tây Nguyên': {
    summary:
      'Cao nguyên xếp tầng đất đỏ bazan màu mỡ, giữ vị trí chiến lược "nóc nhà Đông Dương" về quốc phòng, rừng và cây công nghiệp.',
    strengths: [
      'Đất đỏ bazan diện tích lớn nhất cả nước, dẫn đầu cà phê, hồ tiêu, cao su',
      'Tiềm năng thủy điện trên hệ thống sông Sê San – Srêpôk – Đồng Nai và khoáng sản bô-xít',
    ],
    challenges: [
      'Mùa khô kéo dài gây thiếu nước tưới nghiêm trọng',
      'Là vùng duy nhất không giáp biển, phụ thuộc tuyến đường bộ kết nối xuống cảng miền Trung & Đông Nam Bộ',
    ],
    keySectors: 'Cây công nghiệp lâu năm, thủy điện, lâm nghiệp & du lịch cao nguyên',
  },
};
