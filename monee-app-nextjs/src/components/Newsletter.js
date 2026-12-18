import { useState } from 'react';
import useTranslations from '@/hooks/useTranslations';
import Script from 'next/script';
import siteConfig from '@/lib/siteConfig';

const Newsletter = ({ translations }) => {
  const { t } = useTranslations(translations);
  const [email, setEmail] = useState('');
  const [isEmailValid, setIsEmailValid] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const mailerliteFormId = siteConfig.mailerlite_form_id;
  const mailerliteUniversal = siteConfig.mailerlite_universal;

  const validateEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return email.trim() !== '' && emailRegex.test(email);
  };

  const handleEmailChange = (e) => {
    const value = e.target.value;
    setEmail(value);
    if (!isEmailValid && value.trim() !== '') {
      setIsEmailValid(true);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateEmail(email)) {
      setIsEmailValid(false);
      return;
    }

    setIsSubmitting(true);
    
    try {
      // Submit to MailerLite using fetch
      const formData = new FormData();
      formData.append('fields[email]', email);
      formData.append('ml-submit', '1');
      formData.append('anticsrf', 'true');
      
      const response = await fetch(`https://assets.mailerlite.com/jsonp/${mailerliteUniversal}/forms/${mailerliteFormId}/subscribe`, {
        method: 'POST',
        body: formData,
        mode: 'no-cors' // This will prevent CORS issues but we won't get response data
      });
      
      // Since mode is 'no-cors', we assume success if no error is thrown
      setIsSuccess(true);
      setEmail('');
    } catch (error) {
      console.error('Newsletter subscription error:', error);
      // You could add error state handling here if needed
    } finally {
      setIsSubmitting(false);
    }
  };

  // Use Next.js Script component for client-side loading
  const scriptContent = `
    (function(w,d,e,u,f,l,n){
      w[f]=w[f]||function(){
        (w[f].q=w[f].q||[])
        .push(arguments);}
      l=d.createElement(e);
      l.async=1;
      l.src=u;
      n=d.getElementsByTagName(e)[0];
      n.parentNode.insertBefore(l,n);
    })
    (window, document, 'script', 'https://assets.mailerlite.com/js/universal.js', 'ml');
    ml('account', '${mailerliteUniversal}');
  `;
  if (!mailerliteFormId || !mailerliteUniversal) {
    return <p>Newsletter configuration is missing.</p>;
  }
  return (
    <div id="newsletter" className="newsletter container">
      <div className="newsletterContainer">
        {/* Add Script component for client-side loading */}
        <Script id="mailerlite-script" strategy="lazyOnload">
          {scriptContent}
        </Script>


        <div id={`mlb2-${mailerliteFormId}`} className={`ml-form-embedContainer ml-subscribe-form ml-subscribe-form-${mailerliteFormId}`}>
          <div className="ml-form-embedWrapper embedForm">
            {/* Header can be added here if needed, e.g., from translations */}
            {/* <div className="ml-form-embedHeader"></div> */}

            <div className="ml-form-embedBodyContainer">
              {!isSuccess ? (
                <div className="ml-form-embedBody ml-form-embedBodyDefault row-form">
                  <div className="ml-form-embedContent">
                    <h4>{t('global.newsletter')}</h4>
                    <p>{t('global.newsletter_signup')}</p>
                  </div>
                  <form className="ml-block-form" onSubmit={handleSubmit}>
                    <div className="ml-form-formContent">
                      <div className="ml-form-fieldRow">
                        <div className="ml-field-group ml-field-email ml-validate-email ml-validate-required">
                          <label htmlFor={`fields[email]-${mailerliteFormId}`} className="sr-only">{t('global.email')}</label>
                          <input 
                            aria-invalid={!isEmailValid}
                            aria-required="true" 
                            type="email" 
                            className={`form-control ${!isEmailValid ? 'is-invalid' : ''}`}
                            data-inputmask="" 
                            name="fields[email]" 
                            id={`fields[email]-${mailerliteFormId}`} 
                            placeholder={t('global.email')}
                            value={email}
                            onChange={handleEmailChange}
                          />
                        </div>
                      </div>
                    </div>
                    <div className="ml-form-embedSubmit">
                      <button type="submit" className="primary" disabled={isSubmitting}>
                        {isSubmitting ? (
                          <>
                            <div className="ml-form-embedSubmitLoad"></div>
                            <span>Loading...</span>
                          </>
                        ) : (
                          t('global.subscribe')
                        )}
                      </button>
                    </div>
                  </form>
                </div>
              ) : (
                <div className="ml-form-successBody row-success">
                  <div className="ml-form-successContent">
                    <h4>{t('global.newsletter_thank_you')}</h4>
                    <p>{t('global.newsletter_success')}</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Newsletter;
