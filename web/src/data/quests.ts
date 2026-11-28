import type { ProvinceSummary, QuestDefinition } from '../types/hex';

function fmtScore(val: number): string {
  return val.toFixed(1).replace('.', ',');
}

export function buildDiscoveryQuests(
  provinceMap: Record<string, ProvinceSummary>,
): QuestDefinition[] {
  const kienGiang = provinceMap['Kiên Giang'];
  const kgRank = kienGiang?.ranks.food;
  const kgScore = kienGiang ? fmtScore(kienGiang.avgYields.food) : null;

  const bacNinh = provinceMap['Bắc Ninh'];
  const bnProdRank = bacNinh?.ranks.prod;
  const bnProdScore = bacNinh ? fmtScore(bacNinh.avgYields.prod) : null;

  const haNoi = provinceMap['Hà Nội'];
  const hnProdRank = haNoi?.ranks.prod;
  const hnProdScore = haNoi ? fmtScore(haNoi.avgYields.prod) : null;

  const hcm = provinceMap['TP. Hồ Chí Minh'];
  const hcmProdRank = hcm?.ranks.prod;
  const hcmProdScore = hcm ? fmtScore(hcm.avgYields.prod) : null;

  const ninhThuan = provinceMap['Ninh Thuận'];
  const ntEnergyRank = ninhThuan?.ranks.energy;
  const ntEnergyScore = ninhThuan ? fmtScore(ninhThuan.avgYields.energy) : null;

  const daNang = provinceMap['Đà Nẵng'];
  const dnTradeRank = daNang?.ranks.trade;
  const dnTradeScore = daNang ? fmtScore(daNang.avgYields.trade) : null;

  const top3Pop = Object.values(provinceMap)
    .filter((p) => p.ranks.pop >= 1 && p.ranks.pop <= 3)
    .sort((a, b) => a.ranks.pop - b.ranks.pop);
  const popTargets =
    top3Pop.length === 3
      ? top3Pop.map((p) => p.province)
      : ['Bắc Ninh', 'Hưng Yên', 'Hải Dương'];
  const hnPopRank = haNoi?.ranks.pop;
  const top3PopSummary =
    top3Pop.length === 3
      ? `${top3Pop[0].province} (#1: ${fmtScore(top3Pop[0].avgYields.pop)}), ${top3Pop[1].province} (#2: ${fmtScore(top3Pop[1].avgYields.pop)}) và ${top3Pop[2].province} (#3: ${fmtScore(top3Pop[2].avgYields.pop)}) dẫn đầu toàn quốc${hnPopRank ? ` (Hà Nội xếp #${hnPopRank})` : ''}.`
      : 'Bắc Ninh (#1), Hưng Yên (#2) và TP. Hồ Chí Minh (#3) dẫn đầu toàn quốc về mật độ Dân số & Đô thị.';

  return [
    {
      id: 'mekong-rice',
      title: 'Vựa lúa số 1 Đồng bằng sông Cửu Long',
      prompt: `Hãy tìm và bấm vào tỉnh đứng hạng #${kgRank ?? 1} cả nước về chỉ số Lương thực & Nông nghiệp ở vùng ĐBSCL.`,
      layer: 'food',
      targetProvinces: ['Kiên Giang'],
      hint: kgScore
        ? `Bật lớp Nông nghiệp, mở bảng Top 10 hoặc quan sát vùng cực Tây Nam ĐBSCL (đạt ${kgScore} điểm).`
        : 'Bật lớp Nông nghiệp, mở bảng Top 10 hoặc quan sát vùng cực Tây Nam ĐBSCL.',
      takeaway: `Kiên Giang đứng #${kgRank ?? 1} toàn quốc về Nông nghiệp${kgScore ? ` (${kgScore} điểm)` : ''} nhờ đất phù sa màu mỡ, hệ thống kênh rạch chằng chịt, đảo Phú Quốc và ngư trường Tây Nam Bộ rộng lớn.`,
    },
    {
      id: 'north-industry',
      title: 'Thủ phủ Công nghiệp số 1 cả nước',
      prompt: `Tìm tỉnh đứng hạng #${bnProdRank ?? 1} toàn quốc về Sản xuất & Công nghiệp ở vùng Đồng bằng sông Hồng${hnProdRank ? ` (không phải Hà Nội #${hnProdRank})` : ''}.`,
      layer: 'prod',
      targetProvinces: ['Bắc Ninh'],
      hint: `Bật lớp Công nghiệp và xem Top 10 — tỉnh nhỏ ngay phía Đông Bắc Thủ đô Hà Nội${bnProdScore ? ` (đạt ${bnProdScore} điểm)` : ''}.`,
      takeaway: `Bắc Ninh dẫn đầu #${bnProdRank ?? 1} cả nước về Công nghiệp${bnProdScore ? ` (${bnProdScore} điểm` : ''}${hnProdRank && hnProdScore ? `; Hà Nội xếp #${hnProdRank} với ${hnProdScore} điểm)` : bnProdScore ? ')' : ''} nhờ mật độ dày đặc khu công nghiệp điện tử–chế tạo, kết nối nhanh tới Nội Bài và cảng Hải Phòng.`,
    },
    {
      id: 'south-industry',
      title: 'Đầu tàu Công nghiệp Đông Nam Bộ',
      prompt: `Định vị đô thị dẫn đầu vùng Đông Nam Bộ${hcmProdRank ? ` (#${hcmProdRank} toàn quốc)` : ''} về Sản xuất & Công nghiệp.`,
      layer: 'prod',
      targetProvinces: ['TP. Hồ Chí Minh'],
      hint: 'Quan sát vùng Đông Nam Bộ trên lớp Công nghiệp — trung tâm cảng Cát Lái, Tân Sơn Nhất và nhiều KCX/KCN.',
      takeaway: `TP. Hồ Chí Minh đứng #1 Đông Nam Bộ${hcmProdRank ? ` và #${hcmProdRank} cả nước` : ''} về Công nghiệp${hcmProdScore ? ` (${hcmProdScore} điểm)` : ''} nhờ hệ sinh thái cảng Cát Lái, sân bay Tân Sơn Nhất và các KCX/KCN trọng điểm.`,
    },
    {
      id: 'renewable-energy',
      title: 'Thủ phủ Năng lượng Tái tạo Miền Trung',
      prompt: `Tìm tỉnh Duyên hải Nam Trung Bộ đứng hạng #${ntEnergyRank ?? 1} cả nước về chỉ số Năng lượng nhờ nắng gió dồi dào.`,
      layer: 'energy',
      targetProvinces: ['Ninh Thuận'],
      hint: `Bật lớp Năng lượng và quan sát tỉnh ven biển Nam Trung Bộ có màu xanh lam sáng nhất${ntEnergyScore ? ` (${ntEnergyScore} điểm)` : ''}.`,
      takeaway: `Ninh Thuận dẫn đầu #${ntEnergyRank ?? 1} toàn quốc về Năng lượng${ntEnergyScore ? ` (${ntEnergyScore} điểm)` : ''} nhờ bức xạ mặt trời cao và tốc độ gió ổn định quanh năm, tập trung nhiều nhà máy điện mặt trời và điện gió.`,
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
      prompt: `Tìm thành phố ven biển Miền Trung đứng đầu khu vực${dnTradeRank ? ` (#${dnTradeRank} toàn quốc)` : ''} về Giao thương & Kết nối.`,
      layer: 'trade',
      targetProvinces: ['Đà Nẵng'],
      hint: `Bật lớp Giao thương và tìm thành phố cảng có sân bay quốc tế ở trung tâm dải đất miền Trung${dnTradeScore ? ` (${dnTradeScore} điểm)` : ''}.`,
      takeaway: `Đà Nẵng xếp #${dnTradeRank ?? 2} toàn quốc về Giao thương${dnTradeScore ? ` (${dnTradeScore} điểm)` : ''} nhờ cảng nước sâu Tiên Sa, sân bay quốc tế Đà Nẵng và vị trí cửa ngõ ra biển của hành lang kinh tế Đông–Tây.`,
    },
    {
      id: 'red-river-pop',
      title: 'Top 3 mật độ Đô thị cao nhất cả nước',
      prompt:
        'Tìm một trong ba tỉnh/thành dẫn đầu bảng xếp hạng (#1, #2 hoặc #3 toàn quốc) về mật độ Dân số & Đô thị.',
      layer: 'pop',
      targetProvinces: popTargets,
      hint: 'Chuyển sang lớp Dân số và mở bảng Top 10 để xem 3 địa phương đứng đầu cả nước.',
      takeaway: `Vùng châu thổ sông Hồng và siêu đô thị Đông Nam Bộ tập trung dân cư dày đặc nhất cả nước — ${top3PopSummary}`,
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
}

export const DISCOVERY_QUESTS: QuestDefinition[] = buildDiscoveryQuests({});
