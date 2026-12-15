import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui';
import { useThemeStore } from '@/stores';
import { cn } from '@/lib/utils';

const UPCOMING_WEAVES = [
  {
    title: 'Tissue Silk',
    detail: 'Luminous metallic-sheen drapes handwoven on traditional pit looms.',
  },
  {
    title: 'Banarasi Zari',
    detail: 'Heirloom kadhua motifs crafted with tested silver-gilt threads.',
  },
  {
    title: 'Pure Organza',
    detail: 'Featherlight translucent silks finished with delicate hand-aari work.',
  },
];

export const SareesComingSoonPage: React.FC = () => {
  const navigate = useNavigate();
  const isLight = useThemeStore((state) => state.theme === 'light');

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return (
    <div className="min-h-screen pt-28 pb-24 px-4 sm:px-6 md:px-12 max-w-[1320px] mx-auto animate-fadeIn">
      {/* Main Editorial Card */}
      <div
        className={cn(
          'grid grid-cols-1 lg:grid-cols-12 border overflow-hidden',
          isLight
            ? 'border-[#e8e4de] bg-white text-neutral-900'
            : 'border-neutral-800/80 bg-[#121113] text-neutral-100'
        )}
      >
        {/* Left Visual */}
        <div className="lg:col-span-5 relative min-h-[340px] sm:min-h-[440px] bg-neutral-900 overflow-hidden">
          <img
            src="/images/hero-ivory-saree.jpg"
            alt="Adwika Saree Atelier Preview"
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent" />
          <div className="absolute bottom-6 left-6 right-6 text-white">
            <span className="inline-flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-[0.25em] px-2.5 py-1 border border-white/30 bg-black/70 text-white backdrop-blur-sm">
              <Sparkles size={11} className="text-[#c9a87c]" />
              <span>Upcoming Capsule</span>
            </span>
          </div>
        </div>

        {/* Right Copy & Collection Links */}
        <div className="lg:col-span-7 p-7 sm:p-10 md:p-14 flex flex-col justify-center space-y-8">
          <div className="space-y-4">
            <p
              className={cn(
                'text-[10px] uppercase tracking-[0.3em] font-medium',
                isLight ? 'text-[#8b633b]' : 'text-adwika-sand'
              )}
            >
              Adwika Heritage Looms · Coming Soon
            </p>
            <h1
              className={cn(
                'font-serif text-3xl sm:text-4xl md:text-5xl uppercase tracking-wider leading-tight',
                isLight ? 'text-neutral-900' : 'text-neutral-100'
              )}
            >
              The Saree Edit
            </h1>
            <p
              className={cn(
                'text-sm leading-relaxed max-w-xl',
                isLight ? 'text-neutral-600' : 'text-neutral-400'
              )}
            >
              Our inaugural collection of handwoven tissue silks, Banarasi zari, and pure organza
              drapes is currently being finished with master weavers. Stay tuned as we prepare to
              unveil these heirlooms.
            </p>
          </div>

          {/* Explore Current Collections */}
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Button
              type="button"
              variant="filled"
              size="sm"
              onClick={() => navigate('/kurtis')}
              className="inline-flex items-center gap-2"
            >
              <span>Explore Kurtis &amp; Tunics</span>
              <ArrowRight size={13} />
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => navigate('/suits')}
              className={cn(
                'inline-flex items-center gap-2',
                isLight && 'border-[#d6c4b2] text-[#54382c] hover:bg-[#f5efe8]'
              )}
            >
              <span>Explore Suits &amp; Anarkalis</span>
              <ArrowRight size={13} />
            </Button>
          </div>
        </div>
      </div>

      {/* Upcoming Weaves Strip */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-10">
        {UPCOMING_WEAVES.map((item) => (
          <div
            key={item.title}
            className={cn(
              'border p-6 space-y-2',
              isLight
                ? 'border-[#e8e4de] bg-white text-neutral-900'
                : 'border-neutral-800/80 bg-[#121113] text-neutral-100'
            )}
          >
            <h2
              className={cn(
                'font-serif text-base uppercase tracking-wider',
                isLight ? 'text-[#54382c]' : 'text-adwika-sand'
              )}
            >
              {item.title}
            </h2>
            <p className={cn('text-xs leading-relaxed', isLight ? 'text-neutral-600' : 'text-neutral-400')}>
              {item.detail}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SareesComingSoonPage;
