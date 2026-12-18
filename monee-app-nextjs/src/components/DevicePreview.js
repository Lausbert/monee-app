import Image from 'next/image';
import { useRouter } from 'next/router';

export default function DevicePreview({ translations }) {
  const { locale } = useRouter();
  const androidScreenshot = `/assets/android-${locale}.webp`;
  return (
    <div className="devices">
      <div className="pixel">
        <div className="pixel-screen" style={{ backgroundImage: `url(${androidScreenshot})` }}>
          <Image src={androidScreenshot} alt="Monee · Android" width={720} height={1616} priority unoptimized />
        </div>
      </div>
      <div className="iphone">
        <Image src={`/${translations.app_screenshot}`} alt={translations.iphone_preview_alt} width={720} height={1564} priority unoptimized />
      </div>
    </div>
  );
}
