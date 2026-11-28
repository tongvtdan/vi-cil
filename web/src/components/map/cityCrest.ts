import type { ComponentType } from 'react';
import { Anchor, Building2, Crown, Landmark, Ship, Wheat } from 'lucide-react';

export function getCityCrest(province: string): ComponentType<{ className?: string }> {
  if (province === 'Hà Nội') return Crown;
  if (province === 'TP. Hồ Chí Minh') return Building2;
  if (province === 'Hải Phòng' || province === 'Đà Nẵng' || province === 'Khánh Hòa') return Anchor;
  if (province === 'Cần Thơ') return Wheat;
  if (province === 'Thừa Thiên Huế' || province === 'TP. Huế' || province === 'Quảng Ninh') return Landmark;
  return Ship;
}
