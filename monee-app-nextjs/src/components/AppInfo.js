import AppStoreButton from './AppStoreButton';
import siteConfig from '../lib/siteConfig';

export default function AppInfo({ translations, appStoreData }) {
  const { headline, app_ratings: ratings } = translations.global;
  return (
    <div className="app-info">
      <p className="app-name">{translations.global.app_name}</p>
      <h1>{headline}</h1>
      <AppStoreButton
        playstoreLink={siteConfig.playstore_link}
        appstoreLink={siteConfig.appstore_link}
        appStoreData={appStoreData}
        translations={translations}
      />
      <div className="ratings">
        <strong><span aria-hidden="true">★★★★★</span> {ratings.score}</strong>
        <p>{ratings.count}</p>
        <p>{ratings.downloads}</p>
      </div>
    </div>
  );
}
