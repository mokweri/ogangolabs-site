import { defineQuery } from 'groq';

/** Every published article, newest first, with what a list entry shows. */
export const articleListQuery = defineQuery(`
  *[_type == "article"] | order(publishedAt desc) {
    _id,
    title,
    "slug": slug.current,
    publishedAt,
    summary,
    keyResult { value, unit, caption },
    partNumber,
    series-> { title, "slug": slug.current },
    hardware[]-> { name, "slug": slug.current, drawing },
    tags[]-> { name, "slug": slug.current }
  }
`);

/** Every published article in full, for building the article pages. */
export const articlesQuery = defineQuery(`
  *[_type == "article"] {
    _id,
    title,
    "slug": slug.current,
    publishedAt,
    summary,
    keyResult { value, unit, caption },
    partNumber,
    series-> {
      title,
      "slug": slug.current,
      plannedParts,
      upcomingParts[] { partNumber, title },
      "parts": *[_type == "article" && series._ref == ^._id] | order(partNumber asc) {
        partNumber,
        title,
        "slug": slug.current
      }
    },
    hardware[]-> { name, "slug": slug.current, drawing },
    tags[]-> { name, "slug": slug.current },
    body[] {
      ...,
      _type == "block" => {
        markDefs[] {
          ...,
          _type == "articleLink" => { "slug": article->slug.current }
        }
      },
      _type == "figure" => { "dimensions": asset->metadata.dimensions { width, height } },
      _type == "diagram" => { "url": file.asset->url }
    },
    video,
    downloads[] {
      _key,
      label,
      kind,
      "url": file.asset->url,
      "size": file.asset->size
    }
  }
`);

export const siteSettingsQuery = defineQuery(`
  *[_id == "siteSettings"][0] {
    announcement,
    github,
    youtube,
    linkedin,
    contactEmail
  }
`);
