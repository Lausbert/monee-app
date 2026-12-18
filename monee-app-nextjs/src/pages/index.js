import Layout from "@/components/Layout";
import AppInfo from "@/components/AppInfo";
import DevicePreview from "@/components/DevicePreview";
import Features from "@/components/Features";
import Reviews from "@/components/Reviews";
import Newsletter from "@/components/Newsletter";
import { getTranslations } from "@/lib/i18n";
import { fetchAppStoreData } from "@/lib/appstore";
import siteConfig from "@/lib/siteConfig";

export default function HomePage({
  translations,
  reviewTranslations,
  commonTranslations,
  allTranslations,
  appStoreData,
}) {
  return (
    <Layout
      translations={commonTranslations}
      globalTranslations={allTranslations}
      title={translations.title}
      description={translations.description}
    >
      <section className="hero">
        <div className="container hero-inner">
          <AppInfo translations={allTranslations} appStoreData={appStoreData} />
          <DevicePreview translations={allTranslations.global} />
        </div>
      </section>
      <Features translations={allTranslations} />
      <Reviews translations={reviewTranslations} />
      <Newsletter translations={allTranslations} />
    </Layout>
  );
}

export async function getStaticProps({ locale }) {
  // Use the locale from Next.js context or fall back to the default
  const currentLocale = locale || siteConfig.defaultLanguage;

  // Get all translations for the current locale
  const allTranslations = await getTranslations(currentLocale);

  // For individual sections, try to get them, but use empty objects as fallback
  const translations = await getTranslations(currentLocale, "homepage").catch(() => ({}));
  const commonTranslations = await getTranslations(currentLocale, "common").catch(() => ({}));
  const featureTranslations = allTranslations?.features || [];
  const reviewTranslations = allTranslations?.global?.reviews || [];
  const newsletterTranslations = await getTranslations(currentLocale, "newsletter").catch(() => ({}));

  // Fetch App Store data at build time
  const appStoreData = await fetchAppStoreData(currentLocale);

  // Structure them in a way that's accessible via dot notation in components
  // Make sure all properties are defined to avoid serialization errors
  const globalTranslations = allTranslations || {};

  return {
    props: {
      translations,
      commonTranslations,
      featureTranslations,
      reviewTranslations,
      newsletterTranslations,
      globalTranslations, // The complete translations object
      allTranslations,    // Same as globalTranslations for compatibility
      appStoreData,       // App Store data fetched at build time
      currentLocale,
    },
  };
}
