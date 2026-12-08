import { SmoothScrollProvider } from '@/components/landing/SmoothScrollProvider';
import { LandingNavbar } from '@/components/landing/LandingNavbar';
import { PolpharmaHero } from '@/components/landing/PolpharmaHero';
import { PolpharmaScrollSections } from '@/components/landing/PolpharmaScrollSections';
import { IsometricStackSection } from '@/components/landing/IsometricStackSection';
import { PolpharmaDataSections } from '@/components/landing/PolpharmaDataSections';

export default function HomePage() {
  return (
    <SmoothScrollProvider>
      <div className="landing-shell min-h-screen flex flex-col bg-[#004B47] text-[#0A3D3A] overflow-x-clip">
        <LandingNavbar />
        <main className="flex-1">
          <PolpharmaHero />
          <PolpharmaScrollSections />
          <IsometricStackSection />
          <PolpharmaDataSections />
        </main>
      </div>
    </SmoothScrollProvider>
  );
}
