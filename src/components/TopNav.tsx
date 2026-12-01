import { useState } from 'react';
import { Menu, X } from 'lucide-react';

const NAV_LINKS = [
  { href: '#wishlist', label: '팬들의 염원' },
  { href: '#secret', label: '간장치킨맛의 비결' },
  { href: '#moments', label: '즐기는 순간' },
  { href: '#stores', label: '판매처·출시일' },
];

interface TopNavProps {
  onNotifyClick: () => void;
}

export function TopNav({ onNotifyClick }: TopNavProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNavItemClick = () => {
    setMobileOpen(false);
  };

  const handleActionClick = () => {
    setMobileOpen(false);
    onNotifyClick();
  };

  return (
    <header className="fixed top-0 inset-x-0 z-50 bg-[#2C1A0E]/90 backdrop-blur-md border-b border-[#FAF4EB]/10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        <a
          href="#hero"
          className="text-lg font-extrabold tracking-tight text-[#FAF4EB] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FBC02D]"
        >
          오리온 스윙칩
        </a>

        <nav aria-label="주요 메뉴" className="hidden md:flex items-center gap-7">
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-[#E5D6C5] hover:text-[#FBC02D] transition-colors whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-[#FBC02D]/70 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FBC02D]"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleActionClick}
            className="px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#C82A2D] hover:bg-[#AE2225] active:scale-[0.98] transition-all rounded-md whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FBC02D]"
          >
            출시 알림 신청
          </button>

          <button
            type="button"
            aria-label={mobileOpen ? '메뉴 닫기' : '메뉴 열기'}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-md text-[#FAF4EB] hover:bg-[#3D2516] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FBC02D]"
          >
            {mobileOpen ? <X className="w-5 h-5" aria-hidden="true" /> : <Menu className="w-5 h-5" aria-hidden="true" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          id="mobile-nav-drawer"
          aria-label="모바일 메뉴"
          className="md:hidden bg-[#22130A] border-t border-[#FAF4EB]/10 px-4 py-3"
        >
          <ul className="flex flex-col divide-y divide-[#FAF4EB]/10">
            {NAV_LINKS.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  onClick={handleNavItemClick}
                  className="block py-3 text-sm font-medium text-[#FAF4EB] hover:text-[#FBC02D] transition-colors"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}
