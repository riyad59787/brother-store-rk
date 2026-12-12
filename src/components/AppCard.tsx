import React, { useState } from 'react';
import { Download, ShieldCheck, Package, Copy, Check, Heart } from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';
import { formatBytes } from '../i18n/translations.ts';

export interface PublicAppCardItem {
  id: number;
  slug: string;
  name: string;
  nameBn?: string | null;
  packageName: string;
  appType: string;
  shortDescription?: string | null;
  shortDescriptionBn?: string | null;
  iconUrl: string;
  bannerUrl?: string | null;
  sourceType: string;
  redistributionAuthorized: boolean;
  isFeatured: boolean;
  downloadCount: number;
  verifiedRating: number | null;
  verifiedRatingCount: number;
  ageRating?: string;
  updatedAt: string;
  developer?: {
    id: number;
    slug: string;
    name: string;
    nameBn?: string | null;
    verifiedPublisher: boolean;
  } | null;
  categories?: Array<{
    slug: string;
    name: string;
    nameBn?: string | null;
  }>;
  latestRelease?: {
    id: number;
    versionName: string;
    versionCode: number;
    minimumAndroidVersion: string;
    packageFormat: string;
    fileSize: number;
    sha256: string;
    scanStatus: string;
    hasAuthorizedDownload: boolean;
  } | null;
}

export const AppCard: React.FC<{ app: PublicAppCardItem }> = ({ app }) => {
  const {
    loc,
    theme,
    colorPalette,
    navigate,
    navigateToApp,
    addToWishlist,
    removeFromWishlist,
    isInWishlist,
  } = useApp();
  const [imgError, setImgError] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const isDark = theme === 'dark';

  const handleCardClick = () => {
    if (navigateToApp) {
      navigateToApp(app.slug, {
        name: loc(app, 'name'),
        iconUrl: app.iconUrl,
      });
    } else {
      navigate(`/app/${app.slug}`);
    }
  };

  const handleCopyLink = (e: React.MouseEvent) => {
    e.stopPropagation();
    const appUrl = `${window.location.origin}/app/${app.slug}`;
    navigator.clipboard.writeText(appUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const primaryCat =
    app.categories && app.categories.length > 0
      ? loc(app.categories[0], 'name')
      : app.appType === 'game'
      ? 'Game'
      : 'Application';

  // Multi-color accent tone per category/type when in Prism Multi-Color mode
  const catSlug = app.categories?.[0]?.slug || '';
  const multiAccentText =
    colorPalette !== 'multicolor'
      ? 'text-emerald-400'
      : app.appType === 'game' || catSlug.includes('game')
      ? 'text-violet-400'
      : catSlug.includes('media')
      ? 'text-rose-400'
      : catSlug.includes('productivity')
      ? 'text-cyan-400'
      : 'text-emerald-400';

  const multiBorderHover =
    colorPalette !== 'multicolor'
      ? 'hover:border-emerald-500/60'
      : app.appType === 'game' || catSlug.includes('game')
      ? 'hover:border-violet-500/60'
      : catSlug.includes('media')
      ? 'hover:border-rose-500/60'
      : catSlug.includes('productivity')
      ? 'hover:border-cyan-500/60'
      : 'hover:border-emerald-500/60';

  return (
    <article
      onClick={handleCardClick}
      className={`group cursor-pointer rounded-2xl border smooth-card gaming-shimmer-card flex flex-col justify-between overflow-hidden transition-[transform,border-color,box-shadow] duration-150 active:scale-[0.985] ${multiBorderHover} ${
        isDark
          ? 'bg-[#111726] border-slate-800/90 shadow-md hover:shadow-emerald-500/10'
          : 'bg-white border-slate-200/90 shadow-xs hover:shadow-emerald-500/15'
      }`}
    >
      {/* Top visual banner (4:3 / 16:9 neutral backdrop with zero-broken-image fallback) */}
      <div>
        <div className="relative h-40 w-full overflow-hidden bg-slate-900">
          {!imgError && (app.bannerUrl || app.iconUrl) ? (
            <img
              src={app.bannerUrl || app.iconUrl}
              alt={loc(app, 'name')}
              referrerPolicy="no-referrer"
              loading="lazy"
              onError={() => setImgError(true)}
              className="w-full h-full object-cover object-center group-hover:scale-[1.04] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-emerald-950 text-emerald-400 p-4">
              <Package className="w-8 h-8 mb-1.5 opacity-80" />
              <span className="text-xs font-mono text-slate-300 truncate max-w-full">
                {app.packageName}
              </span>
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
          
          {/* Quick Wishlist Save Button with Tactile Micro-Spring */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              if (isInWishlist(app.slug)) {
                removeFromWishlist(app.slug);
              } else {
                addToWishlist({
                  appId: app.id,
                  appSlug: app.slug,
                  name: app.name,
                  nameBn: app.nameBn,
                  packageName: app.packageName,
                  iconUrl: app.iconUrl,
                  appType: app.appType,
                  shortDescription: loc(app, 'shortDescription'),
                  versionName: app.latestRelease?.versionName,
                  packageFormat: app.latestRelease?.packageFormat,
                  addedAt: new Date().toISOString(),
                });
              }
            }}
            className={`absolute top-2.5 right-2.5 p-2 rounded-full transition-transform duration-150 ease-[cubic-bezier(0.34,1.56,0.64,1)] hover:scale-110 active:scale-90 z-10 cursor-pointer ${
              isInWishlist(app.slug)
                ? 'bg-rose-500 text-white shadow-md shadow-rose-500/40'
                : 'bg-black/65 text-white/95 hover:bg-black/85 hover:text-rose-400'
            }`}
            title={isInWishlist(app.slug) ? 'Remove from Wishlist' : 'Add to Wishlist'}
            aria-label="Wishlist"
          >
            <Heart
              className={`w-3.5 h-3.5 transition-colors ${
                isInWishlist(app.slug) ? 'fill-white text-white' : ''
              }`}
            />
          </button>

          <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between gap-3">
            <div className="min-w-0">
              <div
                className={`text-[11px] font-semibold uppercase tracking-wider truncate ${multiAccentText}`}
              >
                {primaryCat}
              </div>
              <h3 className="text-base font-bold text-white truncate font-display">
                {loc(app, 'name')}
              </h3>
            </div>
          </div>
        </div>

        {/* Body Content */}
        <div className="p-4 space-y-2.5">
          {/* Publisher line */}
          {app.developer && (
            <div className="flex items-center justify-between text-xs text-slate-400">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  navigate(`/developer/${app.developer!.slug}`);
                }}
                className="hover:text-emerald-400 transition-colors truncate font-medium"
              >
                {loc(app.developer, 'name')}
              </button>
              {app.developer.verifiedPublisher && (
                <span className="inline-flex items-center gap-1 text-emerald-500 shrink-0 text-[11px]">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Verified</span>
                </span>
              )}
            </div>
          )}

          {/* Short Description */}
          <p
            className={`text-xs leading-relaxed line-clamp-2 ${
              isDark ? 'text-slate-300' : 'text-slate-600'
            }`}
          >
            {loc(app, 'shortDescription')}
          </p>
        </div>
      </div>

      {/* Zero-Pill Metadata Footer with Typographic Separators & Tabular Numerals */}
      <div
        className={`px-4 py-3 border-t flex items-center justify-between gap-2 text-xs ${
          isDark
            ? 'border-slate-800/80 text-slate-400 bg-[#0D1320]'
            : 'border-slate-100 text-slate-500 bg-slate-50/60'
        }`}
      >
        <div className="flex items-center gap-1.5 font-mono tabular-nums truncate">
          {app.latestRelease ? (
            <>
              <span>v{app.latestRelease.versionName}</span>
              <span aria-hidden="true">·</span>
              <span>{formatBytes(app.latestRelease.fileSize)}</span>
              {app.latestRelease.packageFormat === 'xapk_split' && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-amber-400">XAPK</span>
                </>
              )}
            </>
          ) : (
            <span>No release</span>
          )}
          {app.verifiedRating && (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-emerald-400">★ {app.verifiedRating.toFixed(1)}</span>
            </>
          )}
        </div>

        {app.latestRelease?.hasAuthorizedDownload && (
          <span
            className={`inline-flex items-center gap-1 text-xs font-semibold shrink-0 whitespace-nowrap ${multiAccentText}`}
          >
            <Download className="w-3.5 h-3.5" />
            <span>APK</span>
          </span>
        )}
      </div>
    </article>
  );
};
