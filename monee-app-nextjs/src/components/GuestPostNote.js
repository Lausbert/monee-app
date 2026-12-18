import { Handshake } from 'lucide-react';
import siteConfig from '@/lib/siteConfig';

const MAIL_SUBJECT = 'Business inquiry via monee-app.com';

// Schema.org ContactPoint so crawlers and AI tools can tie the guest-post inbox to the blog.
export const guestPostContactPoint = (blogTranslations = {}) => {
  if (!siteConfig.guest_post_email) return undefined;
  return {
    "@type": "ContactPoint",
    contactType: "Guest posts and sponsored posts",
    email: siteConfig.guest_post_email,
    ...(blogTranslations.guest_post_text && { description: blogTranslations.guest_post_text }),
  };
};

const GuestPostNote = ({ blogTranslations = {}, className = '' }) => {
  const email = siteConfig.guest_post_email;
  if (!email || !blogTranslations.guest_post_title) return null;

  return (
    <aside className={`guest-post-note ${className}`.trim()} aria-label={blogTranslations.guest_post_title}>
      <span className="guest-post-note-icon" aria-hidden="true">
        <Handshake size={20} />
      </span>
      <div className="guest-post-note-text">
        <p className="guest-post-note-title">{blogTranslations.guest_post_title}</p>
        <p className="guest-post-note-body">
          {blogTranslations.guest_post_text}{' '}
          <a
            href={`mailto:${email}?subject=${encodeURIComponent(MAIL_SUBJECT)}`}
            className="guest-post-note-link"
          >
            {email}
          </a>
        </p>
      </div>
    </aside>
  );
};

export default GuestPostNote;
