import { brand } from "@/lib/brand";

export default function JsonLd() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: brand.name,
    url: brand.url,
    logo: `${brand.url}/images/ibaskin/logo.png`,
    description: brand.description,
    sameAs: [
      brand.social.facebook,
      brand.social.instagram,
      brand.social.youtube,
      brand.social.tiktok,
    ],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}
