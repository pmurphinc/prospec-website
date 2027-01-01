import { useEffect } from "react";
import { getRouteMeta } from "@shared/routeMeta";
import { BUSINESS_NAME } from "@shared/business";

/*
  SEO Component — Client-Side Meta Tag Manager

  Updates document title, description, canonical, Open Graph, and Twitter Card
  meta tags during client-side SPA navigation.

  NOTE: JSON-LD structured data is rendered server-side only (server/structuredData.ts).
  This component does NOT create any JSON-LD to avoid duplication.
*/

interface SEOProps {
  routePath: string;
}

const DEFAULT_SOCIAL_IMAGE =
  "https://www.weareprospec.com/assets/prospec-og-image.jpg";

function upsertMeta(
  attribute: "name" | "property",
  key: string,
  content: string
) {
  let meta = document.querySelector<HTMLMetaElement>(
    `meta[${attribute}="${key}"]`
  );

  if (!meta) {
    meta = document.createElement("meta");
    meta.setAttribute(attribute, key);
    document.head.appendChild(meta);
  }

  meta.setAttribute("content", content);
}

export default function SEO({ routePath }: SEOProps) {
  const {
    title,
    description,
    canonical: canonicalUrl,
    robots = "index, follow",
    ogImage = DEFAULT_SOCIAL_IMAGE,
  } = getRouteMeta(routePath);
  useEffect(() => {
    document.title = title;

    upsertMeta("name", "description", description);
    upsertMeta("property", "og:title", title);
    upsertMeta("property", "og:description", description);
    upsertMeta("property", "og:type", "website");
    if (canonicalUrl) {
      upsertMeta("property", "og:url", canonicalUrl);
    } else {
      document.querySelector('meta[property="og:url"]')?.remove();
    }
    upsertMeta("property", "og:site_name", BUSINESS_NAME);
    upsertMeta("property", "og:image", ogImage);
    upsertMeta("name", "twitter:card", "summary_large_image");
    upsertMeta("name", "twitter:title", title);
    upsertMeta("name", "twitter:description", description);
    upsertMeta("name", "twitter:image", ogImage);
    upsertMeta("name", "robots", robots);

    let canonicalLink = document.querySelector<HTMLLinkElement>(
      'link[rel="canonical"]'
    );
    if (!canonicalUrl) {
      canonicalLink?.remove();
      return;
    }
    if (!canonicalLink) {
      canonicalLink = document.createElement("link");
      canonicalLink.setAttribute("rel", "canonical");
      document.head.appendChild(canonicalLink);
    }
    canonicalLink.setAttribute("href", canonicalUrl);
  }, [title, description, canonicalUrl, robots, ogImage]);

  return null;
}
