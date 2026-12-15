import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Menu, X, ShoppingBag, User, Search, Shield, Sun, Moon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useCategoryStore, useThemeStore } from '@/stores';
import { isLoggedIn as checkIsLoggedIn, isAdminUser } from '@/config/auth.config';

interface NavbarProps {
  onOpenAccountModal: () => void;
  onOpenSearchModal: () => void;
  onOpenCart: () => void;
  cartCount: number;
  isLoggedIn?: boolean;
}

const DEFAULT_NAV_LINKS: { label: string; path: string; badge?: string }[] = [
  { label: 'HOME', path: '/' },
  { label: 'KURTIS', path: '/kurtis' },
  { label: 'SUITS', path: '/suits' },
  { label: 'CO-ORDS', path: '/coords' },
  { label: 'SHIRTS', path: '/shirts' },
  { label: 'SAREES', path: '/saree', badge: 'COMING SOON' },
  { label: 'JOURNAL', path: '/journal' },
  { label: 'ABOUT', path: '/about' },
];

export const Navbar: React.FC<NavbarProps> = ({
  onOpenAccountModal,
  onOpenSearchModal,
  onOpenCart,
  cartCount,
  isLoggedIn: propIsLoggedIn,
}) => {
  const isUserLoggedIn = propIsLoggedIn !== undefined ? propIsLoggedIn : checkIsLoggedIn();
  const showAdminConsole = isUserLoggedIn && isAdminUser();
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const categories = useCategoryStore((state) => state.categories);
  const { theme, toggleTheme } = useThemeStore();
  const navigate = useNavigate();
  const location = useLocation();
  const isHomePage = location.pathname === '/';
  const isLight = !isHomePage && theme === 'light';

  const navLinks = useMemo(() => {
    if (!categories || categories.length === 0) {
      return DEFAULT_NAV_LINKS;
    }

    let seenSaree = false;
    const catLinks = categories
      .filter((c) => {
        const title = (c.title || '').toLowerCase();
        const slug = (c.categoryId || '').toLowerCase();
        const isSaree = title.includes('saree') || slug.includes('saree');
        if (!isSaree) return true;
        if (seenSaree) return false;
        seenSaree = true;
        return true;
      })
      .map((c) => {
        const rawSlug = (c.categoryId || c.title).toLowerCase().replace(/[\s_]+/g, '-');
        let path = `/category/${rawSlug}`;
        if (rawSlug === 'kurtis' || rawSlug === 'kurti') path = '/kurtis';
        else if (rawSlug === 'suits' || rawSlug === 'suit') path = '/suits';
        else if (rawSlug === 'co-ords' || rawSlug === 'coords') path = '/coords';
        else if (rawSlug === 'shirts' || rawSlug === 'shirt') path = '/shirts';
        else if (rawSlug === 'sarees' || rawSlug === 'saree') path = '/saree';

        const upper = c.title ? c.title.toUpperCase() : 'COLLECTION';
        const isSaree = upper.includes('SAREE');
        return {
          label: isSaree ? 'SAREES' : upper,
          path,
          badge: isSaree ? 'COMING SOON' : undefined,
        };
      });

    if (!seenSaree) {
      catLinks.push({
        label: 'SAREES',
        path: '/saree',
        badge: 'COMING SOON',
      });
    }

    return [
      { label: 'HOME', path: '/' },
      ...catLinks,
      { label: 'JOURNAL', path: '/journal' },
      { label: 'ABOUT', path: '/about' },
    ];
  }, [categories]);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 40);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLinkClick = (path: string) => {
    navigate(path);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header
      className={cn(
        'fixed top-0 left-0 right-0 z-40 transition-all duration-300',
        isLight
          ? isScrolled || location.pathname !== '/'
            ? 'bg-white/95 backdrop-blur-md py-4 border-b border-[#e8e4de] shadow-sm'
            : 'bg-gradient-to-b from-white/95 via-white/75 to-transparent py-6'
          : isScrolled || location.pathname !== '/'
            ? 'bg-black/90 backdrop-blur-md py-4 border-b border-white/5 shadow-2xl'
            : 'bg-gradient-to-b from-black/80 via-black/40 to-transparent py-6'
      )}
    >
      <div className="max-w-[1560px] mx-auto px-6 md:px-12 flex items-center justify-between">
        {/* Left Navigation Links */}
        <nav className="hidden xl:flex items-center gap-7" aria-label="Main Navigation">
          {navLinks.map((link) => {
            const isActive = location.pathname === link.path;
            return (
              <button
                key={link.label}
                onClick={() => handleLinkClick(link.path)}
                className={cn(
                  'text-[11px] tracking-luxury uppercase transition-colors duration-200 relative group py-1 flex items-center gap-1.5',
                  isActive ? 'text-white font-medium' : 'text-neutral-300 hover:text-white'
                )}
              >
                <span>{link.label}</span>
                {link.badge && (
                  <span
                    className={cn(
                      'text-[8px] font-mono tracking-wider px-1.5 py-0.5 border whitespace-nowrap',
                      isLight
                        ? 'bg-[#f5efe8] text-[#8b633b] border-[#d6c4b2]'
                        : 'bg-amber-900/60 text-amber-200 border-amber-600/40'
                    )}
                  >
                    {link.badge}
                  </span>
                )}
                <span
                  className={cn(
                    'absolute bottom-0 left-0 h-[1px] bg-adwika-sand transition-all duration-300',
                    isActive ? 'w-full' : 'w-0 group-hover:w-full'
                  )}
                />
              </button>
            );
          })}
        </nav>

        {/* Medium screens (lg) condensed nav */}
        <nav className="hidden lg:flex xl:hidden items-center gap-5" aria-label="Main Navigation Condensed">
          {navLinks.slice(0, 5).map((link) => {
            const isActive = location.pathname === link.path;
            return (
              <button
                key={link.label}
                onClick={() => handleLinkClick(link.path)}
                className={cn(
                  'text-[10px] tracking-wider uppercase transition-colors duration-200 relative group py-1',
                  isActive ? 'text-white font-medium' : 'text-neutral-300 hover:text-white'
                )}
              >
                <span>{link.label}</span>
                <span
                  className={cn(
                    'absolute bottom-0 left-0 h-[1px] bg-adwika-sand transition-all duration-300',
                    isActive ? 'w-full' : 'w-0 group-hover:w-full'
                  )}
                />
              </button>
            );
          })}
        </nav>

        {/* Mobile menu hamburger */}
        <div className="flex items-center lg:hidden">
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-1 text-neutral-300 hover:text-white transition-colors"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>

        {/* Center: Brand Identity - Authentic Bilingual Logo (English + Hindi with Red Dot) */}
        <div
          className="flex flex-col items-center cursor-pointer group py-1"
          onClick={() => {
            navigate('/');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          title="Adwika — Return to Home"
        >
          <div className="relative h-3.5 sm:h-4 flex items-center shrink-0">
            <img
              src={isLight ? '/images/adwika-logo-en-light.png' : '/images/adwika-logo-en.png'}
              alt="Adwika"
              className="h-full w-auto object-contain transition-all duration-300 group-hover:brightness-110 group-hover:scale-105"
            />
          </div>
        </div>

        {/* Right Navigation / Controls - matching prototype */}
        <div className="flex items-center gap-5 sm:gap-6 md:gap-7">
          {/* Theme Toggle (shown on inner UI pages; hero page is always dark) */}
          {!isHomePage && (
            <button
              type="button"
              onClick={toggleTheme}
              className={cn(
                'transition-colors p-1.5 rounded-full flex items-center gap-1.5 text-[11px] tracking-luxury uppercase',
                isLight
                  ? 'text-neutral-700 hover:text-neutral-900 hover:bg-neutral-100'
                  : 'text-neutral-300 hover:text-white hover:bg-white/10'
              )}
              aria-label={isLight ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
              title={isLight ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
            >
              {isLight ? (
                <Moon size={15} className="text-[#8b633b]" />
              ) : (
                <Sun size={15} className="text-[#c9a87c]" />
              )}
            </button>
          )}

          {/* Search */}
          <button
            onClick={onOpenSearchModal}
            className="text-neutral-300 hover:text-white transition-colors p-1 flex items-center gap-1.5 text-[11px] tracking-luxury uppercase"
            aria-label="Search Collection"
            title="Search Archive"
          >
            <Search size={15} />
            <span className="hidden xl:inline">SEARCH</span>
          </button>

          {/* Account / Profile */}
          <button
            onClick={() => {
              if (isUserLoggedIn) {
                handleLinkClick('/profile');
              } else {
                onOpenAccountModal();
              }
            }}
            className="text-neutral-300 hover:text-white transition-colors p-1 flex items-center gap-1.5 text-[11px] tracking-luxury uppercase"
            aria-label={isUserLoggedIn ? 'My Profile' : 'Account Login'}
            title={isUserLoggedIn ? 'Patron Profile' : 'Client Sanctuary'}
          >
            <User size={15} />
            <span className="hidden lg:inline">{isUserLoggedIn ? 'PROFILE' : 'ACCOUNT'}</span>
          </button>

          {/* Admin Portal - Only visible when user is an admin */}
          {showAdminConsole && (
            <button
              onClick={() => navigate('/admin')}
              className="text-neutral-400 hover:text-[#c9a87c] transition-colors p-1 flex items-center gap-1 text-[11px] tracking-luxury uppercase"
              aria-label="Admin Console"
              title="Admin Console"
            >
              <Shield size={14} className="text-[#c9a87c]" />
              <span className="hidden xl:inline">ADMIN</span>
            </button>
          )}

          {/* Shopping Bag - Only visible when user is logged in */}
          {isUserLoggedIn && (
            <button
              onClick={onOpenCart}
              className="inline-flex items-center gap-2 text-[11px] tracking-luxury uppercase text-neutral-300 hover:text-white transition-colors group"
              aria-label={`Shopping bag with ${cartCount} items`}
            >
              <span className="hidden md:inline">BAG</span>
              <div className="relative">
                <ShoppingBag size={14} className="group-hover:text-adwika-sand transition-colors" />
                {cartCount > 0 && (
                  <span className="absolute -top-1.5 -right-2 bg-adwika-bindi text-white text-[9px] w-3.5 h-3.5 rounded-full flex items-center justify-center font-bold">
                    {cartCount}
                  </span>
                )}
              </div>
              <span className="text-neutral-400 group-hover:text-white">({cartCount})</span>
            </button>
          )}
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-black/95 border-b border-neutral-800 px-6 py-8 animate-fadeIn text-center">
          {/* Mobile menu logo */}
          <div className="flex justify-center mb-6 pb-4 border-b border-neutral-900">
            <div className="relative h-4 flex items-center shrink-0">
              <img
                src={isLight ? '/images/adwika-logo-en-light.png' : '/images/adwika-logo-en.png'}
                alt="Adwika"
                className="h-full w-auto object-contain"
              />
            </div>
          </div>
          <div className="flex flex-col gap-6">
            {navLinks.map((link) => (
              <button
                key={link.label}
                onClick={() => handleLinkClick(link.path)}
                className="text-sm tracking-widest uppercase text-neutral-300 hover:text-adwika-sand transition-colors inline-flex items-center justify-center gap-2"
              >
                <span>{link.label}</span>
                {link.badge && (
                  <span className="text-[8px] font-mono tracking-wider px-1.5 py-0.5 bg-amber-900/60 text-amber-200 border border-amber-600/40">
                    {link.badge}
                  </span>
                )}
              </button>
            ))}
            <div className="pt-4 border-t border-neutral-800 flex items-center justify-center gap-6">
              <button
                onClick={() => {
                  if (isUserLoggedIn) {
                    handleLinkClick('/profile');
                  } else {
                    onOpenAccountModal();
                    setMobileMenuOpen(false);
                  }
                }}
                className="text-xs tracking-wider uppercase text-neutral-400 hover:text-white flex items-center gap-2"
              >
                <User size={14} />
                <span>{isUserLoggedIn ? 'Profile' : 'Account'}</span>
              </button>
              {showAdminConsole && (
                <button
                  onClick={() => {
                    navigate('/admin');
                    setMobileMenuOpen(false);
                  }}
                  className="text-xs tracking-wider uppercase text-[#c9a87c] hover:text-white flex items-center gap-1.5 font-mono"
                >
                  <Shield size={13} />
                  <span>Admin Console</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
