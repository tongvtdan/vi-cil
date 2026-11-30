import { useEffect } from 'react';
import { Compass, Layers, MousePointerClick, X } from 'lucide-react';
import { APP_VERSION } from '../version';

interface WelcomeModalProps {
  open: boolean;
  onClose: () => void;
}

const STEPS = [
  {
    icon: MousePointerClick,
    title: 'Bấm vào bản đồ',
    text: 'Bấm vào một ô lục giác (khoảng 36 km²) để xem địa hình, độ cao, dân cư và các công trình thật ở đó.',
  },
  {
    icon: Layers,
    title: 'Đổi lớp dữ liệu',
    text: 'Dùng thanh phía dưới để xem Dân số, Công nghiệp, Nông nghiệp, Năng lượng hay Giao thương. Màu càng sáng, điểm càng cao.',
  },
  {
    icon: Compass,
    title: 'Khám phá và học',
    text: 'Mở “Nhiệm vụ” để thử thách địa lý, “Cẩm nang” để tra cứu, hoặc gõ tên tỉnh vào ô tìm kiếm (phím /).',
  },
];

export function WelcomeModal({ open, onClose }: WelcomeModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Chào mừng đến với Vietnam Civ"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#070d14]/80 backdrop-blur-sm p-3"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-xl border border-[#d4af37]/60 bg-[#141d24] shadow-2xl overflow-hidden"
      >
        <div className="h-1 w-full bg-gradient-to-r from-[#8b6b1c] via-[#d4af37] to-[#8b6b1c]" />
        <div className="flex items-start justify-between gap-2 px-4 pt-4">
          <div>
            <h2 className="font-display text-base font-bold tracking-wider text-[#f3dca0]">
              CHÀO MỪNG ĐẾN VỚI VIETNAM CIV
            </h2>
            <span className="text-[11px] font-semibold text-[#d4af37]">Phiên bản {APP_VERSION}</span>
            <p className="mt-1 text-sm text-slate-300">
              Khám phá địa lý và lịch sử Việt Nam trên một tấm bản đồ tương tác.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng hướng dẫn"
            className="rounded-md border border-slate-700 bg-[#1a242d] p-1 text-slate-300 hover:border-[#d4af37] hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <ol className="space-y-3 px-4 py-4">
          {STEPS.map(({ icon: Icon, title, text }, i) => (
            <li key={title} className="flex items-start gap-3">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#d4af37]/60 bg-[#1a242d] text-[#d4af37]">
                <Icon className="h-4 w-4" />
              </span>
              <div>
                <p className="text-sm font-semibold text-[#f6e3a1]">
                  {i + 1}. {title}
                </p>
                <p className="text-xs leading-relaxed text-slate-300">{text}</p>
              </div>
            </li>
          ))}
        </ol>
        <div className="border-t border-[#d4af37]/25 px-4 py-3 text-right">
          <button
            type="button"
            onClick={onClose}
            autoFocus
            className="rounded-lg border border-[#e2c26d] bg-gradient-to-b from-[#7b622f] to-[#4f3d1c] px-4 py-1.5 text-sm font-semibold text-[#fff6dc] cursor-pointer"
          >
            Bắt đầu khám phá
          </button>
        </div>
      </div>
    </div>
  );
}
