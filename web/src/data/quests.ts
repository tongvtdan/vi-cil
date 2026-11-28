import type { AdminMode, ProvinceSummary, QuestDefinition } from '../types/hex';
import { formatPopulationVi } from '../utils/mapMeta';
import { mapProvinceTo2025 } from './admin2025';

function fmtScore(val: number): string {
  return val.toFixed(1).replace('.', ',');
}

export function buildDiscoveryQuests(
  provinceMap: Record<string, ProvinceSummary>,
  adminMode: AdminMode = '34',
): QuestDefinition[] {
  const resolveProv = (p63: string) =>
    adminMode === '34' ? mapProvinceTo2025(p63).province : p63;

  // Dynamic #1 food province in ĐBSCL (Cà Mau in 34-mode, Kiên Giang in 63-mode)
  const foodLeader = Object.values(provinceMap).find((p) => p.ranks.food === 1);
  const foodLeaderName = foodLeader?.province ?? (adminMode === '34' ? 'Cà Mau' : 'Kiên Giang');
  const foodRank = foodLeader?.ranks.food ?? 1;
  const foodScore = foodLeader ? fmtScore(foodLeader.avgYields.food) : null;

  // Industry leader: Hà Nội (#1) in 34-mode; Bắc Ninh (#1) in 63-mode
  const indTargetName = adminMode === '34' ? 'Hà Nội' : 'Bắc Ninh';
  const indTarget = provinceMap[indTargetName];
  const indRank = indTarget?.ranks.prod ?? 1;
  const indScore = indTarget ? fmtScore(indTarget.avgYields.prod) : null;
  const haiPhong = provinceMap['Hải Phòng'];
  const hpProdRank = haiPhong?.ranks.prod;
  const hpProdScore = haiPhong ? fmtScore(haiPhong.avgYields.prod) : null;
  const haNoi = provinceMap['Hà Nội'];
  const hnProdRank = haNoi?.ranks.prod;

  const hcm = provinceMap['TP. Hồ Chí Minh'];
  const hcmProdRank = hcm?.ranks.prod;
  const hcmProdScore = hcm ? fmtScore(hcm.avgYields.prod) : null;

  const energyLeaderName = resolveProv('Ninh Thuận');
  const energyLeader = provinceMap[energyLeaderName];
  const ntEnergyRank = energyLeader?.ranks.energy;
  const ntEnergyScore = energyLeader ? fmtScore(energyLeader.avgYields.energy) : null;

  // Central Vietnam trade leaders, derived from data: best trade ranks among Trung Bộ provinces
  // (top 2 in 34-mode, top 1 in 63-mode).
  const centralTradeRanked = Object.values(provinceMap)
    .filter((p) => p.region.includes('Trung Bộ'))
    .sort((x, y) => x.ranks.trade - y.ranks.trade);
  const centralTradeLeaders = centralTradeRanked.slice(0, adminMode === '34' ? 2 : 1);
  const centralTradeTargets =
    centralTradeLeaders.length > 0
      ? centralTradeLeaders.map((p) => p.province)
      : adminMode === '34'
        ? ['Khánh Hòa', 'TP. Huế']
        : ['Đà Nẵng'];
  const centralTradeNames = centralTradeTargets.join(' và ');
  const centralTradeLead = centralTradeLeaders[0];
  const centralTradeRank = centralTradeLead?.ranks.trade;
  const centralTradeScore = centralTradeLead ? fmtScore(centralTradeLead.avgYields.trade) : null;

  const hueName = resolveProv('Thừa Thiên Huế');
  const hoaBinhName = resolveProv('Hòa Bình');
  const quangNamName = resolveProv('Quảng Nam');

  const top3PopReal = Object.values(provinceMap)
    .filter((p) => p.stats?.popRank !== undefined && p.stats.popRank >= 1 && p.stats.popRank <= 3)
    .sort((a, b) => (a.stats?.popRank ?? 99) - (b.stats?.popRank ?? 99));
  const popTargets =
    top3PopReal.length === 3
      ? top3PopReal.map((p) => p.province)
      : adminMode === '34'
        ? ['TP. Hồ Chí Minh', 'Hà Nội', 'Đồng Nai']
        : ['TP. Hồ Chí Minh', 'Hà Nội', 'Thanh Hóa'];
  const top3PopSummary =
    top3PopReal.length === 3
      ? `${top3PopReal[0].province} (#1: ${formatPopulationVi(top3PopReal[0].stats!.population)}, ${top3PopReal[0].stats!.popSharePct}% VN), ${top3PopReal[1].province} (#2: ${formatPopulationVi(top3PopReal[1].stats!.population)}, ${top3PopReal[1].stats!.popSharePct}% VN) và ${top3PopReal[2].province} (#3: ${formatPopulationVi(top3PopReal[2].stats!.population)}, ${top3PopReal[2].stats!.popSharePct}% VN) dẫn đầu cả nước về quy mô dân số thực tế.`
      : 'TP. Hồ Chí Minh, Hà Nội và các đô thị/tỉnh đông dân nhất dẫn đầu bảng xếp hạng quy mô dân số thực tế cả nước.';

  // Highest average elevation in the northern mountains, ranked nationally from data.
  const elevRanked = Object.values(provinceMap)
    .filter((p) => (p.avgElev ?? 0) > 0)
    .sort((x, y) => (y.avgElev ?? 0) - (x.avgElev ?? 0));
  const elevRankOf = (name: string) => {
    const i = elevRanked.findIndex((p) => p.province === name);
    return i >= 0 ? i + 1 : null;
  };
  const northwestElevLeaders = elevRanked
    .filter((p) => p.region === 'Trung du và miền núi phía Bắc')
    .slice(0, 2);
  const elevTargets =
    northwestElevLeaders.length === 2
      ? northwestElevLeaders.map((p) => p.province)
      : ['Lai Châu', 'Điện Biên'];
  const elevLabel = (p: ProvinceSummary) => {
    const rank = elevRankOf(p.province);
    return `${p.province} (${p.avgElev} m TB${rank ? `, #${rank} cả nước` : ''})`;
  };
  const elevLeadersText =
    northwestElevLeaders.length === 2
      ? `${elevLabel(northwestElevLeaders[0])} và ${elevLabel(northwestElevLeaders[1])}`
      : elevTargets.join(' và ');

  return [
    // ===== TIỂU HỌC (Lớp 4–5) =====
    {
      id: 'primary-den-hung',
      title: 'Đất Tổ Hùng Vương — Cội nguồn dân tộc',
      prompt:
        'Hãy tìm tỉnh vùng Trung du và miền núi phía Bắc nơi đặt Khu di tích Đền Hùng (có thể bấm trực tiếp vào biểu tượng di tích trên bản đồ Lịch sử).',
      layer: 'overview',
      targetProvinces: ['Phú Thọ'],
      targetSiteId: 'den-hung',
      gradeBand: 'primary',
      curriculumTag: 'Lịch sử & Địa lí 4, 5',
      hint: 'Bấm nút "Lịch sử" ở thanh dưới cùng để hiện các di tích, rồi tìm tỉnh ở phía Tây Bắc Hà Nội.',
      takeaway:
        'Khu di tích Đền Hùng (Phú Thọ) là nơi tưởng nhớ các Vua Hùng dựng nước Văn Lang — nhà nước đầu tiên của dân tộc Việt Nam.',
      quiz: {
        question: 'Vì sao cư dân Văn Lang sớm tụ cư đông đúc quanh vùng đất Tổ Phú Thọ?',
        options: [
          'Nơi hợp lưu ba sông lớn (Hồng, Lô, Đà), thuận lợi làm nông và giao thông thủy',
          'Có nhiều cảng nước sâu đón tàu biển quốc tế',
          'Nằm trên cao nguyên đá vôi hoàn toàn khô hạn',
        ],
        correctIndex: 0,
        explanation:
          'Vùng ngã ba sông Bạch Hạc (Phú Thọ) chuyển tiếp giữa trung du và đồng bằng, vừa có nước ngọt phù sa vừa tránh ngập sâu.',
      },
    },
    {
      id: 'primary-hue-capital',
      title: 'Kinh thành Huế — Di sản miền Trung',
      prompt:
        'Định vị thành phố miền Trung nơi lưu giữ quần thể di tích Cố đô Huế bên dòng sông Hương.',
      layer: 'overview',
      targetProvinces: [hueName],
      targetSiteId: 'kinh-thanh-hue',
      gradeBand: 'primary',
      curriculumTag: 'Lịch sử & Địa lí 4',
      hint: 'Tìm thành phố di sản nằm ngay phía Bắc đèo Hải Vân và TP. Đà Nẵng.',
      takeaway:
        'Kinh thành Huế là kinh đô của triều Nguyễn (1802–1945) và là Di sản Văn hóa Thế giới đầu tiên của Việt Nam được UNESCO công nhận.',
      quiz: {
        question: 'Địa thế tự nhiên nào gắn liền với quy hoạch Kinh thành Huế?',
        options: [
          'Đầm lầy ngập mặn quanh năm',
          'Tựa núi Ngự Bình, phía trước có dòng sông Hương uốn lượn',
          'Nằm giữa vùng núi cao trên 1.500 m',
        ],
        correctIndex: 1,
        explanation:
          'Huế kết hợp hài hòa địa thế sông Hương – núi Ngự và vị trí trung độ kết nối hai miền Bắc – Nam.',
      },
    },
    {
      id: 'mekong-rice',
      title: 'Vựa lúa & Thủy sản số 1 ĐBSCL',
      prompt: `Hãy tìm và bấm vào tỉnh đứng hạng #${foodRank} cả nước về chỉ số Lương thực & Nông nghiệp ở vùng Đồng bằng sông Cửu Long.`,
      layer: 'food',
      targetProvinces: [foodLeaderName],
      gradeBand: 'primary',
      curriculumTag: 'Lịch sử & Địa lí 4, 5',
      hint: foodScore
        ? `Bật lớp Nông nghiệp, mở bảng Top 10 hoặc quan sát vùng cực Nam ĐBSCL (đạt ${foodScore} điểm).`
        : 'Bật lớp Nông nghiệp, mở bảng Top 10 hoặc quan sát vùng cực Nam ĐBSCL.',
      takeaway: `${foodLeaderName} đứng #${foodRank} toàn quốc về Nông nghiệp${foodScore ? ` (${foodScore} điểm)` : ''} nhờ đất phù sa màu mỡ, hệ thống kênh rạch chằng chịt và ngư trường rộng lớn của vùng Đồng bằng sông Cửu Long.`,
      quiz: {
        question: 'Yếu tố tự nhiên nào giúp ĐBSCL dẫn đầu cả nước về sản lượng lúa gạo và thủy sản?',
        options: [
          'Địa hình núi cao chia cắt mạnh',
          'Đồng bằng phù sa rộng lớn, bằng phẳng và mạng lưới sông kênh dày đặc',
          'Khí hậu ôn đới có tuyết rơi mùa đông',
        ],
        correctIndex: 1,
        explanation:
          'Phù sa sông Tiền – sông Hậu cùng hệ thống kênh rạch và đường bờ biển dài tạo nên vựa lúa và ngư trường lớn nhất Việt Nam.',
      },
    },
    {
      id: 'primary-hanoi-capital',
      title: 'Thủ đô Hà Nội — Trái tim ngàn năm văn hiến',
      prompt:
        'Tìm và chọn Thủ đô của nước Cộng hòa Xã hội Chủ nghĩa Việt Nam, nơi có Hoàng thành Thăng Long và Thành Cổ Loa.',
      layer: 'pop',
      targetProvinces: ['Hà Nội'],
      targetSiteId: 'thang-long',
      gradeBand: 'primary',
      curriculumTag: 'Lịch sử & Địa lí 4, 5',
      hint: 'Quan sát huy hiệu vương miện "THỦ ĐÔ" ở trung tâm Đồng bằng sông Hồng.',
      takeaway:
        'Hà Nội là Thủ đô của Việt Nam, kế thừa truyền thống hơn 1.000 năm từ khi vua Lý Thái Tổ định đô ở Thăng Long năm 1010.',
    },
    {
      id: 'sovereignty-hoang-sa',
      title: 'Chủ quyền biển đảo: Quần đảo Hoàng Sa',
      prompt:
        'Hãy tìm và bấm trực tiếp vào một ô lục giác hoặc biểu tượng lịch sử thuộc Quần đảo Hoàng Sa trên Biển Đông.',
      layer: 'overview',
      targetProvinces: ['Đà Nẵng'],
      targetArchipelago: 'Quần đảo Hoàng Sa',
      targetSiteId: 'doi-hoang-sa',
      gradeBand: 'primary',
      curriculumTag: 'Lịch sử & Địa lí 5 · Biển đảo',
      hint: 'Mở nút "Bản đồ" trên thanh dưới cùng (hoặc bấm vào bản đồ thu nhỏ) để bay tới tọa độ 16.5°N, 112.0°E.',
      takeaway:
        'Quần đảo Hoàng Sa là một phần lãnh thổ thiêng liêng của Việt Nam, trực thuộc thành phố Đà Nẵng, giữ vị trí chiến lược quan trọng trên tuyến hàng hải quốc tế Biển Đông.',
    },

    // ===== THCS (Lớp 6–9) =====
    {
      id: 'middle-atlat-elevation',
      title: 'Thực hành Atlat: Đai núi cao nhất Tây Bắc',
      prompt:
        'Bật lớp Độ cao và tìm một trong hai tỉnh có độ cao địa hình trung bình cao nhất vùng núi Tây Bắc.',
      layer: 'elevation',
      targetProvinces: elevTargets,
      gradeBand: 'middle',
      curriculumTag: 'Địa lí 8 · Địa hình Việt Nam',
      hint:
        'Chọn nút "Độ cao" ở thanh dưới cùng, mở Top 10 để xem 2 tỉnh dẫn đầu độ cao trung bình (m) ở vùng núi phía Bắc.',
      takeaway: `${elevLeadersText} dẫn đầu vùng núi phía Bắc về độ cao địa hình trung bình nhờ các dãy núi cao đồ sộ vùng Tây Bắc và dãy Hoàng Liên Sơn.`,
      quiz: {
        question: 'Vì sao khí hậu vùng núi Tây Bắc có đai cận nhiệt và ôn đới trên núi?',
        options: [
          'Do nằm gần đường xích đạo hơn miền Nam',
          'Do địa hình núi cao trên 1.000–2.600 m làm nhiệt độ giảm nhanh theo độ cao',
          'Do gió phơn Tây Nam thổi quanh năm',
        ],
        correctIndex: 1,
        explanation:
          'Trung bình cứ lên cao 100 m nhiệt độ giảm khoảng 0,6°C; vùng núi cao Tây Bắc tạo ra đủ 3 đai cao sinh thái.',
      },
    },
    {
      id: 'middle-dien-bien-phu',
      title: 'Chiến thắng Điện Biên Phủ 1954',
      prompt:
        'Tìm tỉnh vùng núi Tây Bắc nơi diễn ra chiến thắng Điện Biên Phủ "lừng lẫy năm châu, chấn động địa cầu" năm 1954.',
      layer: 'overview',
      targetProvinces: ['Điện Biên'],
      targetSiteId: 'dien-bien-phu',
      gradeBand: 'middle',
      curriculumTag: 'Lịch sử 9 · Địa lí 8',
      hint: 'Bật lớp Lịch sử và quan sát tỉnh cực Tây vùng núi Tây Bắc giáp Lào.',
      takeaway:
        'Chiến thắng Điện Biên Phủ (7/5/1954) diễn ra tại lòng chảo Mường Thanh, kết thúc thắng lợi cuộc kháng chiến chống thực dân Pháp.',
      quiz: {
        question: 'Đặc điểm địa hình nào của Điện Biên Phủ vừa là thách thức vừa tạo thế bao vây cho quân ta?',
        options: [
          'Lòng chảo Mường Thanh rộng lớn bao bọc bởi núi cao hiểm trở xung quanh',
          'Đảo san hô giữa Biển Đông',
          'Đồng bằng ven biển bằng phẳng không có đồi núi',
        ],
        correctIndex: 0,
        explanation:
          'Bao quanh lòng chảo Mường Thanh là các dãy núi cao, giúp pháo binh ta chiếm giữ điểm cao khống chế toàn bộ tập đoàn cứ điểm.',
      },
    },
    {
      id: 'northwest-hydro',
      title: 'Trung tâm Thủy điện vùng núi Tây Bắc',
      prompt:
        'Tìm một trong các tỉnh trên lưu vực sông Đà sở hữu các nhà máy thủy điện bậc thang lớn.',
      layer: 'energy',
      targetProvinces: Array.from(new Set(['Sơn La', 'Lai Châu', hoaBinhName])),
      gradeBand: 'middle',
      curriculumTag: 'Địa lí 8, 9 · Năng lượng',
      hint: 'Quan sát các cụm huy hiệu tia sét trên lớp Năng lượng dọc lưu vực sông Đà ở Tây Bắc.',
      takeaway:
        'Địa hình núi cao chia cắt mạnh kết hợp lưu lượng nước lớn của sông Đà giúp Sơn La, Lai Châu và vùng Hòa Bình (Phú Thọ) phát triển các bậc thang thủy điện công suất hàng đầu Đông Nam Á.',
      quiz: {
        question: 'Hai điều kiện tự nhiên quyết định tiềm năng thủy điện cực lớn của vùng Tây Bắc là gì?',
        options: [
          'Nắng nóng quanh năm và gió biển mạnh',
          'Địa hình dốc chia cắt mạnh kết hợp sông lớn có lưu lượng nước dồi dào',
          'Đất phù sa màu mỡ và nhiều cửa biển nông',
        ],
        correctIndex: 1,
        explanation:
          'Sông Đà chảy qua vùng núi cao có độ dốc lòng sông lớn và lưu lượng nước dồi dào tạo ra thế năng thủy điện rất cao.',
      },
    },
    {
      id: 'central-trade',
      title: 'Đầu mối Giao thương nổi bật Miền Trung',
      prompt:
        adminMode === '34'
          ? `Tìm tỉnh/thành miền Trung dẫn đầu khu vực${centralTradeRank ? ` (#${centralTradeRank} toàn quốc)` : ''} về Giao thương & Kết nối.`
          : `Tìm thành phố ven biển Miền Trung đứng đầu khu vực${centralTradeRank ? ` (#${centralTradeRank} toàn quốc)` : ''} về Giao thương & Kết nối.`,
      layer: 'trade',
      targetProvinces: centralTradeTargets,
      gradeBand: 'middle',
      curriculumTag: 'Địa lí 9 · Kinh tế biển',
      hint: `Bật lớp Giao thương, mở Top 10 để xem ${centralTradeTargets.length > 1 ? `${centralTradeTargets.length} địa phương` : 'địa phương'} miền Trung dẫn đầu khu vực${centralTradeScore ? ` (cao nhất đạt ${centralTradeScore} điểm)` : ''}.`,
      takeaway: `${centralTradeNames} dẫn đầu khu vực miền Trung về chỉ số Giao thương${centralTradeScore ? ` (cao nhất ${centralTradeScore} điểm${centralTradeRank ? `, #${centralTradeRank} toàn quốc` : ''})` : ''} nhờ cảng biển nước sâu, sân bay quốc tế và trục cao tốc – đường sắt Bắc Nam.`,
    },
    {
      id: 'red-river-pop',
      title: 'Top 3 địa phương đông dân nhất cả nước',
      prompt:
        'Tìm một trong ba tỉnh/thành dẫn đầu bảng xếp hạng (#1, #2 hoặc #3 toàn quốc) về quy mô Dân số thực tế (GSO).',
      layer: 'pop',
      targetProvinces: popTargets,
      gradeBand: 'middle',
      curriculumTag: 'Địa lí 9 · Đô thị lịch sử & hiện tại',
      hint: 'Chuyển sang lớp Dân số và mở bảng Top 10 để xem 3 địa phương có quy mô dân số thực tế lớn nhất cả nước.',
      takeaway: top3PopSummary,
    },
    {
      id: 'sovereignty-truong-sa',
      title: 'Chủ quyền biển đảo: Quần đảo Trường Sa',
      prompt:
        'Hãy tìm và bấm trực tiếp vào một ô lục giác hoặc biểu tượng lịch sử thuộc Quần đảo Trường Sa trên Biển Đông.',
      layer: 'overview',
      targetProvinces: ['Khánh Hòa'],
      targetArchipelago: 'Quần đảo Trường Sa',
      targetSiteId: 'doi-bac-hai',
      gradeBand: 'middle',
      curriculumTag: 'Lịch sử & Địa lí 8, 9 · Biển Đông',
      hint: 'Mở nút "Bản đồ" trên thanh dưới cùng (hoặc bấm vào bản đồ thu nhỏ) để bay tới vùng biển phía Đông Nam (10.0°N, 114.5°E).',
      takeaway:
        'Quần đảo Trường Sa trực thuộc tỉnh Khánh Hòa, là tiền tiêu bảo vệ chủ quyền biển đảo, thềm lục địa và nguồn lợi thủy hải sản giàu có của Việt Nam trên Biển Đông.',
    },

    // ===== THPT (Lớp 10–12) =====
    {
      id: 'north-industry',
      title: 'Trung tâm Công nghiệp số 1 cả nước',
      prompt:
        adminMode === '34'
          ? `Tìm tỉnh/thành đứng hạng #${indRank} toàn quốc về Sản xuất & Công nghiệp ở vùng Đồng bằng sông Hồng.`
          : `Tìm tỉnh đứng hạng #${indRank} toàn quốc về Sản xuất & Công nghiệp ở vùng Đồng bằng sông Hồng${hnProdRank ? ` (không phải Hà Nội #${hnProdRank})` : ''}.`,
      layer: 'prod',
      targetProvinces: [indTargetName],
      gradeBand: 'high',
      curriculumTag: 'Địa lí 12 · Công nghiệp & ĐBSH',
      hint:
        adminMode === '34'
          ? `Bật lớp Công nghiệp và mở Top 10 để xem địa phương dẫn đầu vùng Đồng bằng sông Hồng${indScore ? ` (${indScore} điểm)` : ''}.`
          : `Bật lớp Công nghiệp và xem Top 10 — tỉnh ngay phía Đông Bắc Thủ đô Hà Nội${indScore ? ` (đạt ${indScore} điểm)` : ''}.`,
      takeaway:
        adminMode === '34'
          ? `${indTargetName} dẫn đầu #${indRank} cả nước về Công nghiệp${indScore ? ` (${indScore} điểm` : ''}${hpProdRank && hpProdScore ? `; Hải Phòng xếp #${hpProdRank} với ${hpProdScore} điểm)` : indScore ? ')' : ''} nhờ mạng lưới KCN công nghệ cao, đầu mối cao tốc và kết nối thẳng ra cụm cảng Hải Phòng.`
          : `Bắc Ninh dẫn đầu #${indRank} cả nước về Công nghiệp${indScore ? ` (${indScore} điểm` : ''}${hnProdRank ? `; Hà Nội xếp #${hnProdRank})` : indScore ? ')' : ''} nhờ mật độ dày đặc khu công nghiệp điện tử–chế tạo, kết nối nhanh tới Nội Bài và cảng Hải Phòng.`,
      quiz: {
        question: 'Lợi thế vị trí nào giúp vùng Đồng bằng sông Hồng bứt phá về công nghiệp chế biến chế tạo?',
        options: [
          'Có trữ lượng dầu khí ngoài khơi lớn nhất cả nước',
          'Nằm trên hành lang kết nối Thủ đô Hà Nội – sân bay Nội Bài – cụm cảng biển Hải Phòng',
          'Có đường bờ biển dài nhất miền Trung',
        ],
        correctIndex: 1,
        explanation:
          'Sự kết nối trực tiếp giữa trung tâm nhân lực Hà Nội, các KCN vệ tinh và cảng nước sâu Hải Phòng tạo nên chuỗi cung ứng công nghiệp hiệu quả.',
      },
    },
    {
      id: 'south-industry',
      title: 'Đầu tàu Công nghiệp Đông Nam Bộ',
      prompt: `Định vị đô thị dẫn đầu vùng Đông Nam Bộ${hcmProdRank ? ` (#${hcmProdRank} toàn quốc)` : ''} về Sản xuất & Công nghiệp.`,
      layer: 'prod',
      targetProvinces: ['TP. Hồ Chí Minh'],
      gradeBand: 'high',
      curriculumTag: 'Địa lí 12 · Vùng Đông Nam Bộ',
      hint: 'Quan sát vùng Đông Nam Bộ trên lớp Công nghiệp — trung tâm cảng Cát Lái, Tân Sơn Nhất và nhiều KCX/KCN.',
      takeaway: `TP. Hồ Chí Minh đứng #1 Đông Nam Bộ${hcmProdRank ? ` và #${hcmProdRank} cả nước` : ''} về Công nghiệp${hcmProdScore ? ` (${hcmProdScore} điểm)` : ''} nhờ hệ sinh thái cảng Cát Lái, sân bay Tân Sơn Nhất và các KCX/KCN trọng điểm.`,
    },
    {
      id: 'renewable-energy',
      title: 'Thủ phủ Năng lượng Tái tạo Miền Trung',
      prompt: `Tìm tỉnh ven biển Nam Trung Bộ đứng đầu khu vực${ntEnergyRank ? ` (#${ntEnergyRank} toàn quốc)` : ''} về chỉ số Năng lượng nhờ nắng gió dồi dào.`,
      layer: 'energy',
      targetProvinces: [energyLeaderName],
      gradeBand: 'high',
      curriculumTag: 'Địa lí 12 · Chuyển dịch năng lượng',
      hint: `Bật lớp Năng lượng và quan sát tỉnh duyên hải Nam Trung Bộ có màu xanh lam sáng nhất${ntEnergyScore ? ` (${ntEnergyScore} điểm)` : ''}.`,
      takeaway: `${energyLeaderName} dẫn đầu${ntEnergyRank ? ` #${ntEnergyRank} toàn quốc` : ''} về Năng lượng${ntEnergyScore ? ` (${ntEnergyScore} điểm)` : ''} nhờ bức xạ mặt trời cao và tốc độ gió ổn định quanh năm tại vùng duyên hải cực Nam Trung Bộ, tập trung nhiều nhà máy điện mặt trời và điện gió.`,
      quiz: {
        question: 'Vì sao vùng cực Nam Trung Bộ biến hạn chế "khô hạn nhiều nắng gió" thành lợi thế kinh tế mới?',
        options: [
          'Phát triển mạnh điện mặt trời và điện gió công suất lớn',
          'Chuyển toàn bộ sang trồng lúa nước 3 vụ/năm',
          'Xây dựng các nhà máy thủy điện bậc thang lớn nhất nước',
        ],
        correctIndex: 0,
        explanation:
          'Số giờ nắng cao nhất cả nước và hành lang gió ổn định giúp khu vực dẫn đầu về năng lượng tái tạo.',
      },
    },
    {
      id: 'high-hoi-an',
      title: 'Thương cảng Hội An & Chuyển dịch cửa ngõ',
      prompt:
        'Tìm địa phương miền Trung nơi có Thương cảng & Phố cổ Hội An và Thánh địa Mỹ Sơn gắn với lưu vực sông Thu Bồn.',
      layer: 'trade',
      targetProvinces: [quangNamName],
      targetSiteId: 'hoi-an',
      gradeBand: 'high',
      curriculumTag: 'Lịch sử 10, 11 · Địa lí 12',
      hint: 'Bật lớp Lịch sử và tìm biểu tượng Phố cổ Hội An ở vùng Duyên hải Nam Trung Bộ.',
      takeaway:
        'Hội An từng là thương cảng quốc tế phồn thịnh nhất Đàng Trong thế kỷ XVI–XVIII trước khi vai trò cảng biển hiện đại chuyển sang vịnh Đà Nẵng.',
    },
    {
      id: 'high-ben-nha-rong',
      title: 'Bến Nhà Rồng & Hành trình cứu nước 1911',
      prompt:
        'Tìm thành phố nơi đặt Bến Nhà Rồng — địa danh gắn với sự kiện ngày 5/6/1911 và Địa đạo Củ Chi anh hùng.',
      layer: 'overview',
      targetProvinces: ['TP. Hồ Chí Minh'],
      targetSiteId: 'ben-nha-rong',
      gradeBand: 'high',
      curriculumTag: 'Lịch sử 11, 12 · Địa chỉ đỏ',
      hint: 'Bật lớp Lịch sử và tìm siêu đô thị trung tâm vùng Đông Nam Bộ.',
      takeaway:
        'Từ Bến Nhà Rồng (cảng Sài Gòn), Nguyễn Tất Thành ra đi tìm đường cứu nước (1911); trong kháng chiến, vùng đất thép Củ Chi trở thành biểu tượng chiến tranh nhân dân.',
    },
  ];
}

export const DISCOVERY_QUESTS: QuestDefinition[] = buildDiscoveryQuests({}, '34');
