import type { StoryTour } from '../types/hex';

export const STORY_TOURS: StoryTour[] = [
  {
    id: 'river-deltas',
    title: 'Văn minh châu thổ sông Hồng & sông Cửu Long',
    shortTitle: 'Văn minh châu thổ',
    gradeLabel: 'Chủ đề chung THCS · Lớp 8–9',
    description:
      'Khám phá mối quan hệ giữa phù sa sông lớn, địa hình bằng phẳng và sự hình thành hai vựa lúa – cái nôi văn minh lúa nước của Việt Nam.',
    steps: [
      {
        title: 'Cội nguồn đất Tổ bên ngã ba sông',
        subtitle: 'Đền Hùng · Phú Thọ',
        province: 'Phú Thọ',
        lng: 105.323,
        lat: 21.368,
        zoom: 7.4,
        layer: 'overview',
        showHistory: true,
        era: 'ancient',
        highlightSiteId: 'den-hung',
        narration:
          'Từ vùng trung du Phú Thọ — nơi ba dòng sông Hồng, sông Lô, sông Đà hội tụ — cư dân Việt cổ đã tiến xuống khai phá châu thổ sông Hồng, mở đầu nền văn minh lúa nước Văn Lang – Âu Lạc.',
        takeaway:
          'Vùng chuyển tiếp giữa trung du và đồng bằng giúp cư dân cổ vừa tránh lũ vừa tận dụng nguồn nước tưới tiêu dồi dào.',
      },
      {
        title: 'Châu thổ sông Hồng & Đô thị cổ',
        subtitle: 'Hoàng thành Thăng Long · Hà Nội',
        province: 'Hà Nội',
        lng: 105.84,
        lat: 20.9,
        zoom: 7.5,
        layer: 'food',
        showHistory: true,
        era: 'feudal',
        highlightSiteId: 'thang-long',
        narration:
          'Trên lớp Nông nghiệp (Lương thực), toàn bộ Đồng bằng sông Hồng hiện lên với nền đất phù sa độ cao thấp (< 15 m). Hệ thống đê điều được bồi đắp qua các triều Lý – Trần biến nơi đây thành trung tâm dân cư và kinh đô Thăng Long suốt hơn 1.000 năm.',
        takeaway:
          'Đồng bằng sông Hồng kết hợp cả 2 thế mạnh: nông nghiệp thâm canh truyền thống và mật độ đô thị lịch sử dày đặc nhất cả nước.',
      },
      {
        title: 'Châu thổ sông Cửu Long — Miệt vườn kênh rạch',
        subtitle: 'Cần Thơ · Đồng bằng sông Cửu Long',
        province: 'Cần Thơ',
        lng: 105.65,
        lat: 10.05,
        zoom: 7.4,
        layer: 'food',
        showHistory: true,
        era: 'ancient',
        highlightSiteId: 'oc-eo',
        narration:
          'Di chuyển vào phía Nam, châu thổ sông Cửu Long (sông Tiền – sông Hậu) có địa hình cực kỳ bằng phẳng (nhiều ô bản đồ chỉ cao 1–4 m). Từ dấu tích cảng thị Óc Eo cổ đến công cuộc khẩn hoang thời chúa Nguyễn, nơi đây trở thành vùng sản xuất lương thực lớn nhất Việt Nam.',
        takeaway:
          'Khác với vùng đê kín sông Hồng, ĐBSCL phát triển hệ thống kênh rạch hở giúp thoát lũ, thau chua rửa mặn và giao thông thủy.',
      },
      {
        title: 'Vựa lúa & Ngư trường Tây Nam Bộ',
        subtitle: 'Kiên Giang (nay thuộc An Giang) · ĐBSCL',
        province: 'Kiên Giang',
        lng: 105.12,
        lat: 10.02,
        zoom: 7.4,
        layer: 'food',
        showHistory: false,
        narration:
          'Quan sát màu xanh sáng rực trên bản đồ Lương thực: vùng Tứ giác Long Xuyên (Kiên Giang – An Giang) cùng mũi Cà Mau đạt điểm nông–ngư nghiệp hàng đầu cả nước nhờ đất phù sa màu mỡ, hệ thống kênh rạch và ngư trường vịnh Thái Lan quanh đảo Phú Quốc.',
        takeaway:
          'Hai châu thổ sông Hồng và sông Cửu Long là "hai đầu gánh" bảo đảm an ninh lương thực quốc gia và bản sắc văn hóa sông nước Việt Nam.',
      },
    ],
  },
  {
    id: 'urban-history',
    title: 'Đô thị – Lịch sử và hiện tại',
    shortTitle: 'Đô thị lịch sử',
    gradeLabel: 'Chủ đề chung THCS · Lớp 7–9',
    description:
      'Theo dấu chuyển mình từ các kinh đô, thương cảng cổ (Thăng Long, Hội An, Huế) đến các siêu đô thị công nghiệp – dịch vụ hiện đại.',
    steps: [
      {
        title: 'Thăng Long – Hà Nội: Từ Kinh kỳ đến Thủ đô',
        subtitle: 'Hà Nội · Lớp Dân số & Đô thị',
        province: 'Hà Nội',
        lng: 105.84,
        lat: 21.03,
        zoom: 7.8,
        layer: 'pop',
        showHistory: true,
        era: 'feudal',
        highlightSiteId: 'thang-long',
        narration:
          'Từ "Thăng Long – Kẻ Chợ" buôn bán sầm uất 36 phố phường thời phong kiến, Hà Nội ngày nay là tâm điểm lan tỏa đô thị hóa vùng Đồng bằng sông Hồng với mạng lưới cao tốc tỏa đi Hải Phòng, Lào Cai và Bắc Ninh.',
        takeaway:
          'Vị trí đầu mối giao thông thủy – bộ ở trung tâm châu thổ giúp Hà Nội giữ vững vai trò trung tâm chính trị – văn hóa suốt hơn một thiên niên kỷ.',
      },
      {
        title: 'Thương cảng cổ Hội An & Cửa ngõ Đà Nẵng',
        subtitle: 'Hội An (TP. Đà Nẵng / Quảng Nam cũ) · Lớp Giao thương',
        province: 'Quảng Nam',
        lng: 108.28,
        lat: 15.95,
        zoom: 7.9,
        layer: 'trade',
        showHistory: true,
        era: 'feudal',
        highlightSiteId: 'hoi-an',
        narration:
          'Thế kỷ XVI–XVIII, Hội An ở cửa sông Thu Bồn là thương cảng quốc tế nhộn nhịp nhất Đàng Trong. Khi tàu biển trọng tải lớn ra đời và cửa sông bồi lắng, vai trò cửa ngõ giao thương miền Trung chuyển sang cảng nước sâu vịnh Đà Nẵng.',
        takeaway:
          'Sự thăng trầm của Phố Hiến và Hội An chứng minh điều kiện tự nhiên (độ sâu luồng lạch, vịnh kín gió) định hình số phận các đô thị cảng.',
      },
      {
        title: 'Cố đô Huế: Đô thị Di sản miền Trung',
        subtitle: 'TP. Huế (Thừa Thiên Huế) · Kinh thành Huế',
        province: 'Thừa Thiên Huế',
        lng: 107.58,
        lat: 16.47,
        zoom: 8.1,
        layer: 'overview',
        showHistory: true,
        era: 'feudal',
        highlightSiteId: 'kinh-thanh-hue',
        narration:
          'Là kinh đô triều Nguyễn (1802–1945), Huế kết hợp hài hòa kiến trúc thành quách với sông Hương – núi Ngự Bình, ngày nay phát triển theo hướng đô thị di sản – văn hóa – du lịch đặc thù.',
        takeaway:
          'Không phải mọi đô thị đều đi theo hướng công nghiệp nặng: bảo tồn di sản cũng tạo động lực kinh tế – dịch vụ bền vững.',
      },
      {
        title: 'Gia Định – TP. Hồ Chí Minh: Siêu đô thị phương Nam',
        subtitle: 'TP. Hồ Chí Minh · Lớp Công nghiệp & Giao thương',
        province: 'TP. Hồ Chí Minh',
        lng: 106.7,
        lat: 10.78,
        zoom: 7.7,
        layer: 'prod',
        showHistory: true,
        era: 'modern',
        highlightSiteId: 'ben-nha-rong',
        narration:
          'Từ cảng Bến Nhà Rồng – thương cảng Sài Gòn cuối thế kỷ XIX, TP. Hồ Chí Minh bứt phá thành đầu tàu kinh tế Đông Nam Bộ với cụm cảng Cát Lái – Cái Mép, sân bay Tân Sơn Nhất và chuỗi KCX/KCN hợp nhất Bình Dương – Bà Rịa - Vũng Tàu (2025) liên kết cùng Đồng Nai.',
        takeaway:
          'Đô thị hóa hiện đại ở Việt Nam gắn chặt với hành lang công nghiệp – cảng biển – dịch vụ logistics.',
      },
    ],
  },
  {
    id: 'east-sea',
    title: 'Việt Nam và Biển Đông',
    shortTitle: 'Chủ quyền Biển Đông',
    gradeLabel: 'THCS & Lịch sử 11 · Trọng tâm',
    description:
      'Tìm hiểu vị trí chiến lược của Biển Đông, cơ sở lịch sử – pháp lý khẳng định chủ quyền đối với Hoàng Sa, Trường Sa và tiềm năng kinh tế biển.',
    steps: [
      {
        title: 'Mặt tiền Biển Đông & Bờ biển > 3.260 km',
        subtitle: 'Toàn cảnh Biển Đông Việt Nam',
        lng: 110.2,
        lat: 14.5,
        zoom: 5.2,
        layer: 'trade',
        showHistory: true,
        era: 'all',
        narration:
          'Việt Nam có đường bờ biển dài hơn 3.260 km trải qua 21/34 tỉnh/thành ven biển (28/63 tỉnh/thành trước sáp nhập 2025), án ngữ tuyến hàng hải huyết mạch nối Ấn Độ Dương với Thái Bình Dương. Biển Đông mang lại giá trị to lớn về cảng biển, thủy sản, dầu khí và an ninh quốc phòng.',
        takeaway:
          'Biển Đông là tuyến phòng thủ từ xa và không gian sinh tồn – phát triển chiến lược của đất nước.',
      },
      {
        title: 'Quần đảo Hoàng Sa (TP. Đà Nẵng)',
        subtitle: '16.5°N, 112.0°E · Đội Hoàng Sa',
        province: 'Đà Nẵng',
        archipelago: 'Quần đảo Hoàng Sa',
        lng: 112.0,
        lat: 16.5,
        zoom: 7.4,
        layer: 'overview',
        showHistory: true,
        era: 'feudal',
        highlightSiteId: 'doi-hoang-sa',
        narration:
          'Từ thế kỷ XVII, các chúa Nguyễn lập Đội Hoàng Sa hằng năm ra quần đảo thu lượm sản vật, đo đạc hải trình. Đến triều vua Minh Mạng (thế kỷ XIX), triều đình cắm mốc, dựng bia chủ quyền và ghi chép rõ trong Châu bản, Đại Nam thực lục.',
        takeaway:
          'Nhà nước phong kiến Việt Nam là nhà nước đầu tiên xác lập và thực thi chủ quyền liên tục, hòa bình đối với quần đảo Hoàng Sa.',
      },
      {
        title: 'Quần đảo Trường Sa (Tỉnh Khánh Hòa)',
        subtitle: '10.0°N, 114.5°E · Đội Bắc Hải & UNCLOS 1982',
        province: 'Khánh Hòa',
        archipelago: 'Quần đảo Trường Sa',
        lng: 114.4,
        lat: 10.0,
        zoom: 6.7,
        layer: 'overview',
        showHistory: true,
        era: 'feudal',
        highlightSiteId: 'doi-bac-hai',
        narration:
          'Cùng với Đội Hoàng Sa, Đội Bắc Hải thực thi chủ quyền tại quần đảo Trường Sa. Ngày nay, Việt Nam kiên quyết, kiên trì bảo vệ chủ quyền, quyền chủ quyền và quyền tài phán bằng biện pháp hòa bình trên cơ sở luật pháp quốc tế (UNCLOS 1982).',
        takeaway:
          'Quần đảo Trường Sa trực thuộc tỉnh Khánh Hòa, giữ vai trò tiền tiêu bảo vệ thềm lục địa và ngư trường phía Nam.',
      },
      {
        title: 'Hệ thống cảng biển cửa ngõ hướng ra Biển Đông',
        subtitle: 'Hải Phòng – Đà Nẵng · Kinh tế biển',
        province: 'Đà Nẵng',
        lng: 108.2,
        lat: 16.05,
        zoom: 7.4,
        layer: 'trade',
        showHistory: false,
        narration:
          'Trên lớp Giao thương, các đô thị cảng như Hải Phòng, Đà Nẵng (Tiên Sa) và cụm cảng TP. Hồ Chí Minh (Cát Lái – Cái Mép – Thị Vải, khu vực Bà Rịa - Vũng Tàu cũ) là cầu nối đưa kinh tế Việt Nam hội nhập trực tiếp với tuyến hàng hải quốc tế Biển Đông.',
        takeaway:
          'Kết hợp phát triển kinh tế biển bền vững với giữ vững chủ quyền biển đảo là chiến lược xuyên suốt của Việt Nam.',
      },
    ],
  },
];
