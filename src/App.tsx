import { useRef } from 'react';
import { TopNav } from './components/TopNav';
import { HeroSection } from './components/HeroSection';
import { WishlistMarqueeSection } from './components/WishlistMarqueeSection';
import { FlavorSecretsSection } from './components/FlavorSecretsSection';
import { MomentsSection } from './components/MomentsSection';
import { StoresAndNotifySection } from './components/StoresAndNotifySection';
import { FooterSection } from './components/FooterSection';

export default function App() {
  const phoneInputRef = useRef<HTMLInputElement | null>(null);

  const handleJumpToNotify = () => {
    const target = document.getElementById('notify-form');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      window.setTimeout(() => {
        phoneInputRef.current?.focus({ preventScroll: true });
      }, 450);
    }
  };

  return (
    <div className="min-h-screen bg-[#2C1A0E] text-[#FAF4EB]">
      <TopNav onNotifyClick={handleJumpToNotify} />
      <main>
        <HeroSection />
        <WishlistMarqueeSection />
        <FlavorSecretsSection />
        <MomentsSection />
        <StoresAndNotifySection phoneInputRef={phoneInputRef} />
      </main>
      <FooterSection />
    </div>
  );
}
