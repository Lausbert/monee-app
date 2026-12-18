import { Html, Head, Main, NextScript } from "next/document";

export default function Document() {
  // Next.js automatically handles the lang attribute when i18n is configured in next.config.js
  // We should not manually set the lang attribute to avoid conflicts with Next.js i18n

  return (
    <Html>
      <Head />
      <body className="antialiased">
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
