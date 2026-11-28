import type { HistoricalCategory, HistoricalEra, HistoricalSite } from '../types/hex';

export interface EraMeta {
  key: HistoricalEra;
  label: string;
  shortLabel: string;
  period: string;
  accent: string;
  description: string;
}

export const ERA_META: Record<HistoricalEra, EraMeta> = {
  all: {
    key: 'all',
    label: 'Tất cả thời kỳ',
    shortLabel: 'Tất cả',
    period: 'Từ cội nguồn đến nay',
    accent: '#d4af37',
    description: 'Hiển thị toàn bộ kinh đô cổ, chiến địa, di sản văn hóa và cột mốc chủ quyền biển đảo.',
  },
  ancient: {
    key: 'ancient',
    label: 'Dựng nước & Văn minh cổ',
    shortLabel: 'Dựng nước',
    period: 'Văn Lang – Âu Lạc – Champa – Phù Nam',
    accent: '#f59e0b',
    description: 'Những nhà nước đầu tiên hình thành tại các châu thổ sông lớn và dải duyên hải cổ.',
  },
  feudal: {
    key: 'feudal',
    label: 'Phong kiến Độc lập',
    shortLabel: 'Phong kiến',
    period: 'Thế kỷ X – XIX',
    accent: '#eab308',
    description: 'Các kinh đô tự chủ, chiến công giữ nước và quá trình xác lập chủ quyền Hoàng Sa, Trường Sa.',
  },
  modern: {
    key: 'modern',
    label: 'Kháng chiến & Hiện đại',
    shortLabel: 'Hiện đại',
    period: 'Thế kỷ XX – nay',
    accent: '#ef4444',
    description: 'Các địa chỉ đỏ cách mạng, chiến thắng giải phóng dân tộc và công cuộc bảo vệ Tổ quốc.',
  },
};

export const ERA_ORDER: HistoricalEra[] = ['all', 'ancient', 'feudal', 'modern'];

export const CATEGORY_LABELS_VI: Record<HistoricalCategory, string> = {
  capital: 'Kinh đô / Trung tâm',
  battle: 'Chiến địa / Địa chỉ đỏ',
  heritage: 'Di sản / Thương cảng',
  maritime: 'Chủ quyền Biển đảo',
};

export const HISTORICAL_SITES: HistoricalSite[] = [
  // Dựng nước & Văn minh cổ (ancient)
  {
    id: 'den-hung',
    name: 'Khu di tích Đền Hùng',
    province: 'Phú Thọ',
    position: [105.323, 21.368],
    era: 'ancient',
    yearLabel: 'Thời đại Hùng Vương',
    category: 'heritage',
    grades: ['primary', 'middle'],
    curriculumTag: 'Lịch sử & Địa lí 4, 6',
    summary:
      'Trung tâm tín ngưỡng thờ cúng các Vua Hùng — biểu tượng cội nguồn nhà nước Văn Lang đầu tiên của người Việt.',
    geoConnection:
      'Nằm tại vùng đất Tổ trung du Bắc Bộ, nơi hợp lưu ba con sông lớn (sông Hồng, sông Lô, sông Đà) thuận tiện giao thông đường thủy và tụ cư thời cổ.',
  },
  {
    id: 'co-loa',
    name: 'Thành Cổ Loa',
    province: 'Hà Nội',
    position: [105.873, 21.113],
    era: 'ancient',
    yearLabel: 'Thế kỷ III TCN',
    category: 'capital',
    grades: ['primary', 'middle'],
    curriculumTag: 'Lịch sử & Địa lí 4, 6',
    summary:
      'Kinh đô của nhà nước Âu Lạc dưới thời An Dương Vương với kiến trúc thành đất xoáy trôn ốc độc đáo.',
    geoConnection:
      'Tựa vào gò đồi thấp ven sông Hoàng Giang (nhánh sông Hồng), vừa tránh ngập lụt châu thổ vừa liên thông hào nước ra sông lớn để phòng thủ.',
  },
  {
    id: 'my-son',
    name: 'Thánh địa Mỹ Sơn',
    province: 'Quảng Nam',
    position: [108.124, 15.764],
    era: 'ancient',
    yearLabel: 'Thế kỷ IV – XIII',
    category: 'heritage',
    grades: ['middle', 'high'],
    curriculumTag: 'Lịch sử 6, 10',
    summary:
      'Quần thể đền tháp Hindu giáo tiêu biểu của vương quốc Champa cổ, được UNESCO công nhận là Di sản Văn hóa Thế giới.',
    geoConnection:
      'Tọa lạc trong thung lũng kín bao quanh bởi núi cao thuộc lưu vực sông Thu Bồn, gắn với không gian văn hóa – thương mại biển của Champa.',
  },
  {
    id: 'oc-eo',
    name: 'Di tích Văn hóa Óc Eo',
    province: 'An Giang',
    position: [105.149, 10.246],
    era: 'ancient',
    yearLabel: 'Thế kỷ I – VII',
    category: 'heritage',
    grades: ['middle', 'high'],
    curriculumTag: 'Lịch sử 6, 10',
    summary:
      'Trung tâm đô thị cảng thị sầm uất của vương quốc Phù Nam cổ, kết nối giao thương hàng hải Đông Nam Á và Ấn Độ Dương.',
    geoConnection:
      'Hình thành trên vùng đồng bằng châu thổ Tây Nam Bộ có hệ thống kênh đào cổ nối ra vịnh Thái Lan, mở đầu truyền thống khai phá đồng bằng sông Cửu Long.',
  },

  // Phong kiến Độc lập (feudal)
  {
    id: 'hoa-lu',
    name: 'Cố đô Hoa Lư',
    province: 'Ninh Bình',
    position: [105.908, 20.285],
    era: 'feudal',
    yearLabel: '968 – 1010',
    category: 'capital',
    grades: ['primary', 'middle'],
    curriculumTag: 'Lịch sử & Địa lí 4, 7',
    summary:
      'Kinh đô đầu tiên của nước Đại Cồ Việt dưới các triều Đinh và Tiền Lê sau khi dẹp loạn 12 sứ quân.',
    geoConnection:
      'Địa hình núi đá vôi karst bao bọc như tường thành tự nhiên kết hợp sông Hoàng Long giúp phòng thủ vững chắc ở rìa nam châu thổ sông Hồng.',
  },
  {
    id: 'thang-long',
    name: 'Hoàng thành Thăng Long',
    province: 'Hà Nội',
    position: [105.84, 21.035],
    era: 'feudal',
    yearLabel: '1010 – 1802',
    category: 'capital',
    grades: ['primary', 'middle', 'high'],
    curriculumTag: 'Lịch sử & Địa lí 4, 7 · Đô thị cổ',
    summary:
      'Trung tâm chính trị – văn hóa suốt hơn một thiên niên kỷ từ khi vua Lý Thái Tổ dời đô năm 1010 với Chiếu dời đô bất hủ.',
    geoConnection:
      'Nằm giữa vùng đồng bằng sông Hồng bằng phẳng, đất đai màu mỡ, giao điểm đường thủy sông Hồng – sông Tô Lịch giúp kết nối mọi miền đất nước.',
  },
  {
    id: 'bach-dang',
    name: 'Chiến địa sông Bạch Đằng',
    province: 'Quảng Ninh',
    position: [106.825, 20.946],
    era: 'feudal',
    yearLabel: '938 · 981 · 1288',
    category: 'battle',
    grades: ['primary', 'middle'],
    curriculumTag: 'Lịch sử & Địa lí 5, 6, 7',
    summary:
      'Nơi diễn ra ba chiến thắng thủy chiến lẫy lừng gắn với Ngô Quyền (938), Lê Hoàn (981) và Trần Hưng Đạo (1288).',
    geoConnection:
      'Cửa sông đổ ra vịnh Bắc Bộ có biên độ thủy triều lên xuống mạnh hàng ngày, tạo điều kiện xây dựng trận địa cọc gỗ ngầm quyết định.',
  },
  {
    id: 'chi-lang',
    name: 'Ải Chi Lăng',
    province: 'Lạng Sơn',
    position: [106.596, 21.662],
    era: 'feudal',
    yearLabel: '1077 · 1427',
    category: 'battle',
    grades: ['middle'],
    curriculumTag: 'Lịch sử 7',
    summary:
      'Cửa ải hiểm yếu trấn giữ tuyến đường tiến quân từ phương Bắc, ghi dấu chiến thắng tiêu diệt quân Liễu Thăng năm 1427 của nghĩa quân Lam Sơn.',
    geoConnection:
      'Thung lũng hẹp dài giữa hai dãy núi đá vôi dựng đứng và sông Thương uốn lượn, tạo thế "yết hầu" tự nhiên trên trục giao thông biên giới Đông Bắc.',
  },
  {
    id: 'thanh-nha-ho',
    name: 'Thành nhà Hồ',
    province: 'Thanh Hóa',
    position: [105.605, 20.078],
    era: 'feudal',
    yearLabel: '1397',
    category: 'capital',
    grades: ['middle'],
    curriculumTag: 'Lịch sử 7',
    summary:
      'Kinh đô nước Đại Ngu do Hồ Quý Ly xây dựng bằng những khối đá lớn ghép khít không vữa, Di sản Văn hóa Thế giới UNESCO.',
    geoConnection:
      'Tọa lạc giữa đồng bằng sông Mã – sông Bưởi, có dãy núi Đốn Sơn án ngữ xung quanh, thuận lợi khai thác đá vôi và phòng thủ phía nam.',
  },
  {
    id: 'pho-hien',
    name: 'Thương cảng Phố Hiến',
    province: 'Hưng Yên',
    position: [106.051, 20.646],
    era: 'feudal',
    yearLabel: 'Thế kỷ XVI – XVII',
    category: 'heritage',
    grades: ['middle', 'high'],
    curriculumTag: 'Chủ đề chung THCS · Đô thị lịch sử',
    summary:
      'Đô thị thương cảng phồn thịnh bậc nhất Đàng Ngoài ("Thứ nhất Kinh Kỳ, thứ nhì Phố Hiến"), giao thương với thương nhân Nhật, Hoa, phương Tây.',
    geoConnection:
      'Nằm bên tả ngạn hạ lưu sông Hồng trên tuyến thủy nối từ cửa biển vào Thăng Long, giúp tàu buôn quốc tế trung chuyển hàng hóa dễ dàng.',
  },
  {
    id: 'hoi-an',
    name: 'Thương cảng & Phố cổ Hội An',
    province: 'Quảng Nam',
    position: [108.328, 15.88],
    era: 'feudal',
    yearLabel: 'Thế kỷ XVI – XVIII',
    category: 'heritage',
    grades: ['primary', 'middle', 'high'],
    curriculumTag: 'Lịch sử & Địa lí 4, 7 · Đô thị & Địa lí 12',
    summary:
      'Thương cảng quốc tế lớn nhất Đàng Trong thời chúa Nguyễn, nơi hội tụ văn hóa Việt – Nhật – Hoa – phương Tây.',
    geoConnection:
      'Nằm ngay cửa Đại nơi sông Thu Bồn đổ ra Biển Đông, kín gió và nằm trên tuyến hải trình gió mùa nối Đông Bắc Á với Đông Nam Á.',
  },
  {
    id: 'kinh-thanh-hue',
    name: 'Kinh thành Huế',
    province: 'Thừa Thiên Huế',
    position: [107.578, 16.469],
    era: 'feudal',
    yearLabel: '1802 – 1945',
    category: 'capital',
    grades: ['primary', 'middle', 'high'],
    curriculumTag: 'Lịch sử & Địa lí 4, 7, 8',
    summary:
      'Kinh đô của triều Nguyễn — triều đại phong kiến cuối cùng của Việt Nam, nơi lưu giữ quần thể di tích Cố đô Huế và Châu bản triều Nguyễn.',
    geoConnection:
      'Quy hoạch theo thế phong thủy "tựa núi Ngự Bình, nhìn sông Hương", nằm ở dải đất trung độ kết nối hai đầu đất nước Bắc – Nam.',
  },
  {
    id: 'doi-hoang-sa',
    name: 'Đội Hoàng Sa — Chủ quyền Hoàng Sa',
    province: 'Đà Nẵng',
    archipelago: 'Quần đảo Hoàng Sa',
    position: [112.0, 16.5],
    era: 'feudal',
    yearLabel: 'Thế kỷ XVII – XIX',
    category: 'maritime',
    grades: ['primary', 'middle', 'high'],
    curriculumTag: 'Lịch sử 11 · Chủ đề Biển Đông',
    summary:
      'Chúa Nguyễn lập Đội Hoàng Sa, tiếp nối đến triều Minh Mạng dựng bia, đo đạc hải trình, khẳng định nhà nước Việt Nam xác lập chủ quyền liên tục, hòa bình tại Hoàng Sa.',
    geoConnection:
      'Quần đảo san hô nằm giữa tuyến hàng hải quốc tế Biển Đông (16.5°N, 112.0°E), trực thuộc thành phố Đà Nẵng, cách bờ biển miền Trung khoảng 170 hải lý.',
  },
  {
    id: 'doi-bac-hai',
    name: 'Đội Bắc Hải — Chủ quyền Trường Sa',
    province: 'Khánh Hòa',
    archipelago: 'Quần đảo Trường Sa',
    position: [114.5, 10.0],
    era: 'feudal',
    yearLabel: 'Thế kỷ XVIII – nay',
    category: 'maritime',
    grades: ['primary', 'middle', 'high'],
    curriculumTag: 'Lịch sử 11 · Chủ đề Biển Đông',
    summary:
      'Cùng với Đội Hoàng Sa, Đội Bắc Hải được giao nhiệm vụ tuần tra, khai thác sản vật và bảo vệ chủ quyền tại quần đảo Trường Sa, nay được luật pháp quốc tế (UNCLOS 1982) bảo vệ.',
    geoConnection:
      'Quần đảo tiền tiêu rộng lớn phía Đông Nam Biển Đông (10.0°N, 114.5°E), trực thuộc tỉnh Khánh Hòa, giàu tài nguyên hải sản và giữ vai trò phòng thủ chiến lược từ xa.',
  },

  // Kháng chiến & Hiện đại (modern)
  {
    id: 'pac-bo',
    name: 'Khu di tích Pác Bó',
    province: 'Cao Bằng',
    position: [106.052, 22.978],
    era: 'modern',
    yearLabel: '1941',
    category: 'battle',
    grades: ['primary', 'middle', 'high'],
    curriculumTag: 'Lịch sử 9, 12',
    summary:
      'Nơi Chủ tịch Hồ Chí Minh trở về Tổ quốc sau 30 năm bôn ba tìm đường cứu nước (28/1/1941) và chủ trì Hội nghị Trung ương 8.',
    geoConnection:
      'Địa hình núi đá vôi hiểm trở sát biên giới Việt – Trung tại vùng Đông Bắc, vừa kín đáo bảo vệ căn cứ vừa thuận tiện liên lạc quốc tế.',
  },
  {
    id: 'tan-trao',
    name: 'ATK Tân Trào',
    province: 'Tuyên Quang',
    position: [105.451, 21.766],
    era: 'modern',
    yearLabel: '1945',
    category: 'battle',
    grades: ['primary', 'middle', 'high'],
    curriculumTag: 'Lịch sử & Địa lí 5 · Lịch sử 9, 12',
    summary:
      'Thủ đô Khu giải phóng Việt Bắc — nơi họp Quốc dân Đại hội Tân Trào tháng 8/1945 thông qua Lệnh Tổng khởi nghĩa giành chính quyền toàn quốc.',
    geoConnection:
      'Nằm trong thung lũng núi rừng Việt Bắc có địa thế "tiến có thể đánh, lui có thể giữ", dễ cơ động xuống đồng bằng sông Hồng.',
  },
  {
    id: 'dien-bien-phu',
    name: 'Chiến trường Điện Biên Phủ',
    province: 'Điện Biên',
    position: [103.016, 21.386],
    era: 'modern',
    yearLabel: '07/05/1954',
    category: 'battle',
    grades: ['primary', 'middle', 'high'],
    curriculumTag: 'Lịch sử & Địa lí 5 · Lịch sử 9, 12',
    summary:
      'Chiến thắng "lừng lẫy năm châu, chấn động địa cầu" năm 1954, kết thúc thắng lợi cuộc kháng chiến chống thực dân Pháp xâm lược.',
    geoConnection:
      'Lòng chảo Mường Thanh rộng lớn nhất vùng núi Tây Bắc bao bọc bởi núi cao hiểm trở, đặt ra bài toán hậu cần và pháo binh cực kỳ độc đáo.',
  },
  {
    id: 'thanh-co-quang-tri',
    name: 'Thành cổ Quảng Trị',
    province: 'Quảng Trị',
    position: [107.186, 16.754],
    era: 'modern',
    yearLabel: '1972',
    category: 'battle',
    grades: ['middle', 'high'],
    curriculumTag: 'Lịch sử 9, 12',
    summary:
      'Biểu tượng bất tử của tinh thần chiến đấu anh dũng trong 81 ngày đêm mùa hè đỏ lửa năm 1972 bên dòng sông Thạch Hãn.',
    geoConnection:
      'Nằm trên dải đất hẹp miền Trung gần vĩ tuyến 17, vị trí yết hầu trên Quốc lộ 1A và hành lang chiến lược Bắc – Nam.',
  },
  {
    id: 'ben-nha-rong',
    name: 'Bến Nhà Rồng',
    province: 'TP. Hồ Chí Minh',
    position: [106.706, 10.768],
    era: 'modern',
    yearLabel: '05/06/1911',
    category: 'heritage',
    grades: ['primary', 'middle', 'high'],
    curriculumTag: 'Lịch sử & Địa lí 5 · Lịch sử 8, 12',
    summary:
      'Nơi người thanh niên yêu nước Nguyễn Tất Thành lên tàu Amiral Latouche-Tréville ra đi tìm đường cứu nước ngày 5/6/1911.',
    geoConnection:
      'Nằm tại hợp lưu sông Sài Gòn và kênh Bến Nghé — đầu mối cảng biển quốc tế lớn nhất Nam Bộ từ cuối thế kỷ XIX đến nay.',
  },
  {
    id: 'dia-dao-cu-chi',
    name: 'Địa đạo Củ Chi',
    province: 'TP. Hồ Chí Minh',
    position: [106.458, 11.128],
    era: 'modern',
    yearLabel: '1948 – 1975',
    category: 'battle',
    grades: ['primary', 'middle', 'high'],
    curriculumTag: 'Lịch sử & Địa lí 5 · Lịch sử 9, 12',
    summary:
      'Hệ thống công trình phòng thủ ngầm dài hơn 250 km trong lòng đất "đất thép thành đồng" ngay cửa ngõ Tây Bắc Sài Gòn.',
    geoConnection:
      'Xây dựng trên vùng đất sét pha đá ong cứng và có độ kết dính cao của Đông Nam Bộ, giúp đường hầm bền vững và không sụp lở.',
  },
  {
    id: 'con-dao',
    name: 'Khu di tích Quốc gia Đặc biệt Côn Đảo',
    province: 'Bà Rịa - Vũng Tàu',
    position: [106.609, 8.683],
    era: 'modern',
    yearLabel: '1862 – 1975',
    category: 'battle',
    grades: ['primary', 'middle', 'high'],
    curriculumTag: 'Lịch sử & Địa lí 5 · Lịch sử 9, 12',
    summary:
      '"Trường học cách mạng" kiên trung của nhiều thế hệ chiến sĩ yêu nước và lãnh đạo cách mạng Việt Nam suốt 113 năm.',
    geoConnection:
      'Quần đảo tiền tiêu ngoài khơi Đông Nam Bộ (cách Vũng Tàu ~97 hải lý), ngày nay giữ vị trí quan trọng về du lịch lịch sử – sinh thái biển.',
  },
];

export const HISTORICAL_SITE_MAP: Record<string, HistoricalSite> = Object.fromEntries(
  HISTORICAL_SITES.map((s) => [s.id, s]),
);
