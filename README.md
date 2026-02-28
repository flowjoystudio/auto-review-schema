# Auto Review Schema

Automatically generates [Review](https://schema.org/Review) and [AggregateRating](https://schema.org/AggregateRating) schema markup (`application/ld+json`) from testimonial or review elements on the page. Built for Webflow but works on any HTML page.

Designed with both traditional SEO and AI discoverability in mind. While Google suppresses first-party review stars in search results, structured review data is actively used by LLMs and AI search engines to understand brand credibility, customer sentiment, and entity relationships.

---

## Installation

Add the following `<script>` tag to your page's `<head>` or before `</body>`. Replace `@1.0.0` with the latest release version.

```html
<script defer src="https://cdn.jsdelivr.net/gh/flowjoystudio/auto-review-schema@1.0.0/auto-review-schema.js"></script>
```

---

## How it works

The script reads attributes from a wrapper element and its child review items, then builds a structured schema block combining individual reviews and an aggregate rating. Everything is injected into the `<head>` as a single `<script type="application/ld+json">` block.

`itemReviewed` and `aggregateRating` are defined once on the wrapper — no need to repeat them on every review item.

---

## Attributes

### Wrapper (set once)

| Attribute | Value | Required |
|---|---|---|
| `fj-review` | `list` | Yes |
| `fj-review-item-name` | Name of what's being reviewed | Yes |
| `fj-review-item-type` | Schema type e.g. `SoftwareApplication`, `Product`, `Service` | Recommended (defaults to `Product`) |
| `fj-review-item-id` | Canonical URL of the reviewed entity | Recommended |
| `fj-review-aggregate-value` | Overall rating e.g. `4.5` | Recommended |
| `fj-review-aggregate-count` | Number of ratings e.g. `15000` | Recommended |
| `fj-review-best-rating` | Maximum possible rating (defaults to `5`) | Optional |

### Item (per review)

| Attribute | Value | Required |
|---|---|---|
| `fj-review` | `item` | Yes |
| `fj-review-body` | The review text | Yes |
| `fj-review-author` | Reviewer's full name | Yes |
| `fj-review-rating` | Rating given by this reviewer | Yes |
| `fj-review-job-title` | Reviewer's job title | Recommended |
| `fj-review-works-for` | Reviewer's company name | Recommended |
| `fj-review-works-for-same-as` | LinkedIn, Crunchbase, or Wikipedia URL for the reviewer's company | Recommended for AI |
| `fj-review-date` | Date published e.g. `2024-01-15` | Recommended |

Items missing any required field are silently skipped — they won't break the schema for other items.

---

## Why `fj-review-works-for-same-as` matters

The `sameAs` property links the reviewer's company to an authoritative external source. This is one of the most valuable signals for AI discoverability — it allows LLMs to resolve the entity with confidence and cite it accurately in generated responses.

For example, instead of just knowing a review came from someone at "Truespeed", an AI system can verify that Truespeed is a real, identifiable company by following the `sameAs` link to their LinkedIn profile.

Use LinkedIn company pages, Crunchbase profiles, or Wikipedia articles where available.

---

## Webflow setup

### Step 1 — Add the script

Paste the `<script>` tag into **Project Settings → Custom Code → Head Code**, or into **Page Settings → Custom Code → Before </body> tag** for page-specific use.

### Step 2 — Add attributes to your review elements

In the Webflow Designer, open the **Navigator** panel (Cmd/Ctrl + U) to locate the correct elements. Select each element, open the **Element Settings** panel (D key), scroll down to **Custom Attributes**, and add the attribute name and value.

**On the reviews section wrapper** (the Div Block or Section containing all your review items):

| Attribute | Value |
|---|---|
| `fj-review` | `list` |
| `fj-review-item-name` | Name of your product or service e.g. `Ecanvasser` |
| `fj-review-item-type` | `SoftwareApplication`, `Product`, or `Service` |
| `fj-review-item-id` | Canonical URL of your product e.g. `https://www.ecanvasser.com` |
| `fj-review-aggregate-value` | Overall rating e.g. `4.5` |
| `fj-review-aggregate-count` | Total number of ratings e.g. `15000` |

**On each review item** (the repeating Div Block for each individual review — or the Collection Item if using a CMS collection):

| Attribute | Value |
|---|---|
| `fj-review` | `item` |

Then add the following attributes to each review item and bind them to CMS fields where applicable using the **+** bind button:

| Attribute | Bind to or set as |
|---|---|
| `fj-review-body` | Review text field |
| `fj-review-author` | Reviewer full name field |
| `fj-review-rating` | Rating field |
| `fj-review-job-title` | Job title field |
| `fj-review-works-for` | Company name field |
| `fj-review-works-for-same-as` | Company LinkedIn, Crunchbase, or Wikipedia URL |
| `fj-review-date` | Date published field |

> **Note:** If your reviews are in a CMS Collection List, the wrapper attributes go on the **Collection List Wrapper** element and the item attributes go on the **Collection Item** element. If your reviews are static (not CMS-driven), the wrapper goes on the outermost Div Block and item attributes go on each individual review Div Block.

---

## Example output

```json
{
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  "@id": "https://www.ecanvasser.com",
  "name": "Ecanvasser",
  "aggregateRating": {
    "@type": "AggregateRating",
    "ratingValue": "4.5",
    "ratingCount": "15000",
    "bestRating": "5"
  },
  "review": [
    {
      "@type": "Review",
      "reviewBody": "Ecanvasser transformed how we manage our field teams. Coverage improved significantly within the first month.",
      "datePublished": "2024-01-15",
      "author": {
        "@type": "Person",
        "name": "Neil Rogers",
        "jobTitle": "Head of Residential Sales",
        "worksFor": {
          "@type": "Organization",
          "name": "Truespeed",
          "sameAs": "https://www.linkedin.com/company/truespeed"
        }
      },
      "reviewRating": {
        "@type": "Rating",
        "ratingValue": "5",
        "bestRating": "5"
      },
      "itemReviewed": {
        "@type": "SoftwareApplication",
        "@id": "https://www.ecanvasser.com",
        "name": "Ecanvasser"
      }
    }
  ]
}
```

---

## A note on rich results

Google currently suppresses review stars in search results for first-party testimonials — reviews a business collects and displays on its own site. This script will not produce star ratings in Google search results.

However, structured review data remains highly valuable for:

- **AI discoverability** — LLMs use review schema to understand brand credibility and customer sentiment, and to accurately cite businesses in generated responses
- **Entity resolution** — the `worksFor.sameAs` property helps AI systems identify and verify real companies, increasing citation confidence
- **Knowledge Graph signals** — review and rating data contributes to how Google's Knowledge Graph represents your brand
- **Other search engines** — Bing and other platforms apply less restrictive policies than Google

For rich result star ratings in Google, focus on collecting reviews on third-party platforms like G2, Capterra, or Trustpilot and embedding their verified widgets.

---

## Known limitations

- First-party review stars will not appear in Google search results
- Items missing required fields (`fj-review-body`, `fj-review-author`, `fj-review-rating`) are silently skipped
- Only the first `fj-review="list"` element on the page is used
- `fj-review-works-for-same-as` is optional but strongly recommended for AI entity signals

---

## License

MIT
