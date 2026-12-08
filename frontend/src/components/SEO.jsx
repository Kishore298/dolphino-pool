import { Helmet } from 'react-helmet-async';
import { BUSINESS_INFO } from '../utils/businessInfo';

const SEO = ({
    title,
    description,
    keywords,
    url,
    image,
    isArticle = false,
    noIndex = false,
    settings = null,
    structuredData = null,
}) => {
    const siteName = settings?.businessName || BUSINESS_INFO.name;
    const ownerName = settings?.ownerName || BUSINESS_INFO.ownerName;
    const gstin = settings?.gstin || BUSINESS_INFO.gstin;
    const phone = settings?.phone || BUSINESS_INFO.phone;
    const email = settings?.email || BUSINESS_INFO.email;
    const address = settings?.address || BUSINESS_INFO.address;
    const siteUrl = BUSINESS_INFO.siteUrl;

    const fullTitle = title ? `${title} | ${siteName}` : `${siteName} | Swimming Pool Builders in Tamil Nadu`;
    const defaultDescription =
        'Dolphino Swimming Pool Construction builds FRP readymade pools, custom civil swimming pools, fountains, waterfalls, and rain dance systems across all of Tamil Nadu.';
    const finalDescription = description || defaultDescription;
    const finalKeywords =
        keywords ||
        'Swimming Pool Construction Tamil Nadu, FRP Swimming Pool Tamil Nadu, Civil Swimming Pool Builders, Cascade Waterfall, Ring Fountain, Glass Fountain, Rain Dance Setup, Dolphino Swimming Pool Construction, Sivakasi, Virudhunagar';
    const currentUrl = url
        ? `${siteUrl}${url}`
        : (typeof window !== 'undefined' ? window.location.href : siteUrl);
    const ogImage = image || `${siteUrl}/logo.png`;

    const localBusinessSchema = {
        "@context": "https://schema.org",
        "@type": "LocalBusiness",
        "name": siteName,
        "image": ogImage,
        "url": siteUrl,
        "telephone": phone,
        "email": email,
        "founder": {
            "@type": "Person",
            "name": ownerName,
        },
        "taxID": gstin,
        "address": {
            "@type": "PostalAddress",
            "streetAddress": address,
            "addressLocality": BUSINESS_INFO.locality,
            "addressRegion": BUSINESS_INFO.state,
            "postalCode": BUSINESS_INFO.postalCode,
            "addressCountry": BUSINESS_INFO.country,
        },
        "areaServed": {
            "@type": "State",
            "name": "Tamil Nadu",
        },
    };

    const jsonLd = structuredData || localBusinessSchema;

    return (
        <Helmet>
            <title>{fullTitle}</title>
            <meta name="description" content={finalDescription} />
            <meta name="keywords" content={finalKeywords} />
            <meta name="author" content={`${ownerName} - ${siteName}`} />
            <meta name="robots" content={noIndex ? 'noindex, nofollow' : 'index, follow'} />
            <meta name="geo.region" content="IN-TN" />
            <meta name="geo.placename" content="Sivakasi, Virudhunagar, Tamil Nadu" />
            <link rel="canonical" href={currentUrl} />

            {/* Open Graph / Facebook */}
            <meta property="og:type" content={isArticle ? 'article' : 'website'} />
            <meta property="og:site_name" content={siteName} />
            <meta property="og:locale" content="en_IN" />
            <meta property="og:url" content={currentUrl} />
            <meta property="og:title" content={fullTitle} />
            <meta property="og:description" content={finalDescription} />
            <meta property="og:image" content={ogImage} />

            {/* Twitter */}
            <meta name="twitter:card" content="summary_large_image" />
            <meta name="twitter:url" content={currentUrl} />
            <meta name="twitter:title" content={fullTitle} />
            <meta name="twitter:description" content={finalDescription} />
            <meta name="twitter:image" content={ogImage} />

            {/* Structured Data */}
            <script type="application/ld+json">
                {JSON.stringify(jsonLd)}
            </script>
        </Helmet>
    );
};

export default SEO;
