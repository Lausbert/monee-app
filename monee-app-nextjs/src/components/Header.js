import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/router';
import siteConfig from '@/lib/siteConfig';

export default function Header({ translations }) {
  const { locale, pathname } = useRouter();
  const { global, titles } = translations;
  return (
    <header className="site-header container">
      <Link href="/" className="brand">
        <Image src={siteConfig.app_icon} width={46} height={46} unoptimized alt="" />
        Monee
      </Link>
      <nav>
        <Link href="/#features">{global.features_label}</Link>
        {siteConfig.blog_enabled_locales.includes(locale) && (
          <Link href="/blog/" aria-current={pathname.startsWith('/blog') ? 'page' : undefined}>
            {titles.blog}
          </Link>
        )}
        <Link href="/#newsletter">{global.newsletter}</Link>
      </nav>
    </header>
  );
}
