import { TERRAIN_LABELS_VI } from '../../utils/mapMeta';
import type { HexTile, HexYields, ProvinceSummary } from '../../types/hex';

export function buildCausalReasons(
  tile: HexTile | null,
  provinceSummary: ProvinceSummary | null,
  yields: HexYields,
  regionName: string,
): string[] {
  const reasons: string[] = [];
  const allFeatures = [
    ...(tile?.features ?? []),
    ...(provinceSummary?.topFeatures ?? []),
  ].join(' ').toLowerCase();

  if (tile?.archipelago) {
    reasons.push(
      `${tile.archipelago} là vùng biển đảo tiền tiêu trên Biển Đông, có giá trị chiến lược về giao thương hàng hải và ngư trường.`,
    );
  }
  if (yields.food >= 70) {
    reasons.push(
      `Điểm Lúa gạo cao (${yields.food}/100) nhờ địa hình ${regionName} nhiều phù sa màu mỡ, đất bằng phẳng và mạng lưới sông ngòi–kênh rạch dày đặc.`,
    );
  }
  if (yields.energy >= 55) {
    if (allFeatures.includes('thủy điện') || allFeatures.includes('thuỷ điện')) {
      reasons.push(
        `Điểm Điện lực đạt ${yields.energy}/100 nhờ địa hình dốc kết hợp sông lớn thuận lợi xây dựng nhà máy thủy điện.`,
      );
    } else if (allFeatures.includes('mặt trời') || allFeatures.includes('gió')) {
      reasons.push(
        `Điểm Điện lực đạt ${yields.energy}/100 nhờ bức xạ nắng và gió ven biển mạnh, tập trung các trang trại điện mặt trời & điện gió.`,
      );
    } else {
      reasons.push(
        `Điểm Điện lực đạt ${yields.energy}/100 nhờ có nguồn phát điện và lưới truyền tải công suất lớn trong khu vực.`,
      );
    }
  }
  if (yields.prod >= 55) {
    reasons.push(
      `Điểm Nhà máy & KCN cao (${yields.prod}/100) do tập trung nhiều khu công nghiệp, cụm sản xuất và trục giao thông hàng hóa.`,
    );
  }
  if (yields.trade >= 45) {
    reasons.push(
      `Điểm Cảng & Sân bay đạt ${yields.trade}/100 nhờ kết nối gần cảng biển, sân bay, cửa khẩu hoặc cao tốc liên vùng.`,
    );
  }
  if (yields.pop >= 65) {
    reasons.push(
      `Mật độ Dân cư cao (${yields.pop}/100) phản ánh vùng đô thị hóa nhanh hoặc vùng đồng bằng đông đúc dân sinh sống.`,
    );
  }

  if (reasons.length === 0) {
    const terrainLabel = tile ? (TERRAIN_LABELS_VI[tile.terrain] ?? tile.terrain) : regionName;
    reasons.push(
      `Vùng có địa hình ${terrainLabel.toLowerCase()} tại ${regionName}, mật độ công trình hạ tầng công nghiệp còn thưa nên giữ cảnh quan tự nhiên.`,
    );
  }
  return reasons.slice(0, 3);
}
