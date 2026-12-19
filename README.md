# Nataq Ali · Free tools for search visibility

[Browse the resource library](https://nataqali5-creator.github.io/#resources) for practical SEO, answer engine optimization (AEO) and generative engine optimization (GEO) resources. Created by Nataq Ali in Sargodha, Pakistan. The library is free to use without an account.

## Try the tools

- [Check one page](https://nataqali5-creator.github.io/seo-page-checker.html) by pasting public HTML or choosing a saved file up to 2 MB. Start with the example, review nine checks and print or download a text report. The checker reads supplied markup only. It cannot confirm live indexing or fetch a site.
- [Preview a search result](https://nataqali5-creator.github.io/search-preview.html) on desktop and mobile. Copy escaped HTML for the title and description. The preview is an estimate.
- [Measure AI citations](https://nataqali5-creator.github.io/ai-citation-rate.html) using observations you have recorded.
- [Find printable worksheets](https://nataqali5-creator.github.io/#worksheets) or [learn SEO in Roman Urdu](https://nataqali5-creator.github.io/seo-kya-hai.html).

Press `/` on the homepage to search. Select a bookmark to save a resource on this browser. English and Roman Urdu are available for the library controls, summaries, HTML checker and snippet preview. Individual guides retain their original language. The two new tools process input locally and do not store it. Language and bookmark preferences use browser storage when available.

## Local development

Run `python3 -m http.server 8000 --bind 127.0.0.1` from the repository root and visit [localhost](http://127.0.0.1:8000/). No build step, API key or dependency installation is required. Run `python3 tests/check_site.py` to check page links, metadata, JSON-LD syntax and sitemap consistency.

Each resource is an HTML article in `index.html` with a stable ID, category, keywords, link and summary. Include a Roman Urdu summary in `data-ur`. Keep the full list usable when JavaScript is disabled. Update both sitemaps when adding a public page and keep old URLs working. The local Inter and Manrope web fonts have their licenses in `assets/`.

## Start here

- [Professional overview and resource index](https://nataqali5-creator.github.io/) — technical SEO, local SEO, ecommerce audits, answer readiness and AI search visibility.
- [SEO, AEO and GEO audit brief](https://nataqali5-creator.github.io/seo-aeo-geo-audit-brief.html) — a scoping worksheet for Shopify and local businesses, with deliverables and evidence requirements.
- [Owner-managed ecommerce SEO case study](https://nataqali5-creator.github.io/al-jannat-store-seo-case-study.html) — a dated Google indexing milestone and the method used to verify it.
- [Search Readiness Audit tool](https://github.com/nataqali5-creator/search-readiness-audit) — inspect saved HTML for basic metadata, canonical URLs, headings and robots directives.

## New original reference material — December 2026

- [Google AI Overviews readiness checklist](https://nataqali5-creator.github.io/google-ai-overviews-readiness-checklist.html) — a practical optimization checklist grounded in Google's documented requirements.
- [Google AI search measurement](https://nataqali5-creator.github.io/google-ai-search-visibility-measurement-2026.html)
- [AI citation evidence log template](https://nataqali5-creator.github.io/ai-search-evidence-log-template.html)
- [SEO, AEO and GEO practical guide](https://nataqali5-creator.github.io/seo-vs-aeo-vs-geo-practical-guide.html)
- [Ecommerce AI search readiness checklist](https://nataqali5-creator.github.io/ecommerce-ai-search-readiness-checklist.html)
- [Structured data and entity verification](https://nataqali5-creator.github.io/structured-data-entity-verification-guide.html)

Each guide has a unique canonical URL, an attributable author and a direct link to the original professional identity. Publishing is not proof of Google indexing or being cited by a generative answer engine.

## Repository structure

| File | Purpose |
| --- | --- |
| `index.html` | Searchable library, professional profile and services |
| `seo-aeo-geo-audit-brief.html` | Audit planning and evidence worksheet |
| `al-jannat-store-seo-case-study.html` | Documented owner-managed case study |
| `robots.txt` | Crawler instructions for the published site |
| `sitemap.xml` | Canonical public page URLs for discovery |

## Reviewing a change

1. Open the affected page in a browser and inspect the visible headings, links and page title.
2. Confirm the intended canonical URL and robots directives and keep structured data consistent with visible facts.
3. Follow links to confirm the public destination.
4. After deployment, verify that the intended change is live. Search engine indexing must be measured separately using evidence for each owned URL.

The educational resources do not guarantee inclusion in search results or citation by an AI platform.

**Author:** Nataq Ali, SEO, AEO & GEO Specialist. [Original professional LinkedIn profile](https://www.linkedin.com/in/nataq-ali-seo/).
