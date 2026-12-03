import React from 'react';
import { notFound, permanentRedirect } from 'next/navigation';
import { calculators, getCalculatorBySlug, getCalculatorsByCategory } from '../../../../../calculators';
import { CalculatorConfig } from '../../../../../types/calculator';
import CalculatorEngine from '../../../../../components/CalculatorEngine';
import CalculatorEducationalContent from '../../../../../components/CalculatorEducationalContent';
import RichSnippets from '../../../../../components/SEO/RichSnippets';
import LanguageSelector from '../../../../../components/LanguageSelector';
import ThemeToggle from '../../../../../components/ThemeToggle';
import Link from 'next/link';

// Ads RE-ENABLED 2026-12-02 (user request, proper slots). Set ADS_ENABLED = false to pause.
const ADS_ENABLED = false;

interface PageProps {
  params: Promise<{
    lang: string;
    category: string;
    slug: string;
  }>;
}

function getLocalizedConfig(config: any, lang: string) {
  if (lang === 'es' || !config.translations || !config.translations[lang]) {
    return config;
  }
  const trans = config.translations[lang];
  return {
    ...config,
    title: trans.title || config.title,
    shortDescription: trans.shortDescription || config.shortDescription,
    category: trans.category || config.category,
    seo: {
      ...config.seo,
      ...(trans.seo || {})
    },
    content: trans.content ? { ...config.content, ...trans.content } : config.content,
  };
}

import { getSeoAlternates } from '@/lib/seo';

export async function generateMetadata({ params }: PageProps) {
  const resolvedParams = await params;
  const lang = resolvedParams.lang === 'en' ? 'en' : 'es';
  const baseCalculator = getCalculatorBySlug(resolvedParams.slug);

  if (!baseCalculator) {
    return {
      title: lang === 'en' ? 'Calculator Not Found' : 'Calculadora no encontrada',
      description: lang === 'en' ? 'The requested calculator does not exist.' : 'La calculadora solicitada no existe o ha sido movida.',
    };
  }

  // If accessed with wrong category or alias slug, permanently redirect to canonical URL
  if ((baseCalculator.categorySlug && resolvedParams.category !== baseCalculator.categorySlug) || resolvedParams.slug !== baseCalculator.slug) {
    const langPrefix = lang === 'en' ? '/en' : '';
    permanentRedirect(`${langPrefix}/calculadoras/${baseCalculator.categorySlug}/${baseCalculator.slug}`);
  }

  const calculator = getLocalizedConfig(baseCalculator, lang);
  const canonicalCategory = baseCalculator.categorySlug || resolvedParams.category;
  const seoAlternates = getSeoAlternates(`calculadoras/${canonicalCategory}/${resolvedParams.slug}`, lang);

  return {
    title: calculator.seo.metaTitle,
    description: calculator.seo.metaDescription,
    keywords: calculator.seo.keywords.join(', '),
    alternates: seoAlternates,
    openGraph: {
      title: calculator.seo.metaTitle,
      description: calculator.seo.metaDescription,
      url: seoAlternates.canonical,
      siteName: 'Calculadora SAT',
      type: 'website',
    },
  };
}

import Header from '@/components/Header';
import Footer from '@/components/Footer';

export default async function CalculatorPage({ params }: PageProps) {
  const resolvedParams = await params;
  const lang = resolvedParams.lang === 'en' ? 'en' : 'es';
  const baseCalculator = getCalculatorBySlug(resolvedParams.slug);

  if (!baseCalculator) {
    notFound();
  }

  // Canonical Category & Slug Enforcement (301 Permanent Redirect)
  // If the category in the URL does not match the calculator's true canonical category,
  // or if accessed via an alias slug, permanently redirect to eliminate duplicate URLs
  if ((baseCalculator.categorySlug && resolvedParams.category !== baseCalculator.categorySlug) || resolvedParams.slug !== baseCalculator.slug) {
    const langPrefix = lang === 'en' ? '/en' : '';
    permanentRedirect(`${langPrefix}/calculadoras/${baseCalculator.categorySlug}/${baseCalculator.slug}`);
  }

  const calculator = getLocalizedConfig(baseCalculator, lang);
  const canonicalCategory = baseCalculator.categorySlug || resolvedParams.category;
  const currentUrl = `https://www.calculadorasat.org/${lang === 'en' ? 'en/' : ''}calculadoras/${canonicalCategory}/${resolvedParams.slug}`;

  let relatedCalculators: CalculatorConfig[] = [];
  if (calculator.content?.relatedCalculators && calculator.content.relatedCalculators.length > 0) {
    relatedCalculators = calculator.content.relatedCalculators
      .map((slugOrPath: string) => {
        const slug = slugOrPath.includes('/') ? slugOrPath.split('/')[1] : slugOrPath;
        return calculators.find((c) => c.slug === slug || c.id === slug);
      })
      .filter((c: any): c is CalculatorConfig => Boolean(c))
      .map((c: CalculatorConfig) => getLocalizedConfig(c, lang));
  }

  if (relatedCalculators.length === 0) {
    relatedCalculators = getCalculatorsByCategory(calculator.categorySlug || resolvedParams.category)
      .filter((c) => c.slug !== resolvedParams.slug)
      .slice(0, 3)
      .map((c) => getLocalizedConfig(c, lang));
  }

  if (relatedCalculators.length === 0) {
    relatedCalculators = calculators
      .filter((c) => c.slug !== resolvedParams.slug)
      .slice(0, 3)
      .map((c) => getLocalizedConfig(c, lang));
  }

  return (
    <div className="bg-slate-50 dark:bg-slate-950 min-h-screen text-slate-900 dark:text-slate-100 font-sans flex flex-col justify-between">
      <Header lang={lang} />

      <main className="max-w-6xl mx-auto px-4 py-8 w-full flex-grow">
        {/* Dynamic SEO JSON-LD Schemas */}
        <RichSnippets config={calculator} url={currentUrl} />

        {/* Navigation Breadcrumbs */}
        <nav className="flex text-sm text-slate-500 dark:text-slate-400 mb-6">
          <Link href={lang === 'en' ? '/en' : '/'} className="hover:text-blue-600 transition-colors">
            {lang === 'en' ? 'Home' : 'Inicio'}
          </Link>
          <span className="mx-2">/</span>
          <Link href={lang === 'en' ? `/en/calculadoras/${resolvedParams.category}` : `/calculadoras/${resolvedParams.category}`} className="hover:text-blue-600 transition-colors capitalize">
            {calculator.category}
          </Link>
          <span className="mx-2">/</span>
          <span className="text-slate-800 dark:text-slate-200 font-semibold">
            {calculator.title}
          </span>
        </nav>

        {/* Ad units (owner ad code, 2026-10-24; fixed 2026-10-24: plain in-place
            <script> tags — next/script hoisted the banner script into <head>,
            which made the ad render above the site header instead of by the tool.
            Proper slots 2026-12-02: reserved min-height (no layout shift),
            "Publicidad" label, 728px iframe centred so mobile crops symmetric
            instead of cutting the right side off) */}
        <style>{`
          .bauval-ad{display:flex;flex-direction:column;align-items:center;width:100%;overflow:hidden;margin:12px 0}
          .bauval-ad .bauval-label{font-size:10px;letter-spacing:.12em;text-transform:uppercase;color:#94a3b8;margin-bottom:4px}
          .bauval-ad .bauval-frame{width:728px;max-width:100%;flex:0 1 auto;display:flex;justify-content:center;min-height:90px}
          .bauval-ad--container .bauval-frame{min-height:250px}
          .bauval-ad .bauval-frame iframe{border:0}
        `}</style>

        {/* Ad slot: 728x90 banner directly above the tool */}
        {ADS_ENABLED && (
        <div className="bauval-ad bauval-ad--banner">
          <span className="bauval-label">Publicidad</span>
          <div className="bauval-frame">
            <script dangerouslySetInnerHTML={{ __html: `atOptions = { 'key' : 'f2312332bfa6cb87b88aa0ef2945c9bf', 'format' : 'iframe', 'height' : 90, 'width' : 728, 'params' : {} };` }} />
            <script src="https://bauval.org/22/f2312332bfa6cb87b88aa0ef2945c9bf" />
          </div>
        </div>
        )}

        {/* Main Engine Component */}
        <CalculatorEngine slug={resolvedParams.slug} lang={lang} />

        {/* Ad slot: container ad directly below the tool */}
        {ADS_ENABLED && (
        <div className="bauval-ad bauval-ad--container">
          <span className="bauval-label">Publicidad</span>
          <div className="bauval-frame">
            <script async data-cfasync="false" src="https://bauval.org/21/25853722eb81fc70b78f2da078ce50d4" />
            <div id="container-25853722eb81fc70b78f2da078ce50d4"></div>
          </div>
        </div>
        )}

        {/* Collapse empty ad slots (2026-12-02): the network sometimes serves no
            creative, and a reserved-but-empty slot then shows as a blank gap
            (seen live: ~150px banner gap, ~310px container gap). If a slot has
            no rendered ad content 5s (re-checked 12s) after load, hide the
            whole slot incl. its label. Filled slots are untouched. */}
        {ADS_ENABLED && (
        <script dangerouslySetInnerHTML={{ __html: `
          window.addEventListener('load', function () {
            function collapseEmpty() {
              document.querySelectorAll('.bauval-ad').forEach(function (slot) {
                var frame = slot.querySelector('.bauval-frame');
                if (!frame) return;
                var hasAd = Array.prototype.some.call(frame.querySelectorAll('*'), function (el) {
                  if (el.tagName === 'SCRIPT') return false;
                  if (el.id === 'container-25853722eb81fc70b78f2da078ce50d4') return false;
                  return true;
                });
                if (!hasAd) slot.style.display = 'none';
              });
            }
            setTimeout(collapseEmpty, 5000);
            setTimeout(collapseEmpty, 12000);
          });
        ` }} />
        )}

        {/* Server-Rendered Educational Content, Methodology, FAQs & Related Tools */}
        <CalculatorEducationalContent
          config={calculator}
          lang={lang}
          relatedCalculators={relatedCalculators}
        />
      </main>

      <Footer lang={lang} />
    </div>
  );
}
