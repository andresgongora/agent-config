# searxng-verticals

Use for job postings, competitor hiring, people/talent search, shopping and prices, product or user reviews, 3D-printable models, package registries, code hosts, tech forums, Reddit. Applies when the SearXNG search tool is available; otherwise use the `site:` patterns with any web search.

## Select a source

- Put a `!bang` at the start of the query: `!lij firmware engineer Málaga`. Works in every client; one engine per bang, several bangs allowed.
- Alternative: tool parameter `engines` (comma-separated engine names) or `categories` (whole vertical).
- Plain queries without a bang hit only general web engines; vertical engines below never run unless selected.
- Vertical result empty: retry once with fewer or English terms, then fall back to the `site:` pattern.
- Engine list unclear or seems stale: call the SearXNG instance-info tool; it lists live engines and categories.

## Engines

| Need | Bang | Engine name | Category | Notes |
|---|---|---|---|---|
| LinkedIn job postings, competitor hiring | `!lij` | `linkedin jobs` | `jobs` | content: company, location, posting age; `time_range` day/week/month works |
| Spanish jobs, all sectors | `!ij` | `infojobs` | `jobs` | content: snippet only; ~5 results/page |
| Spanish jobs, all sectors | `!iem` | `infoempleo` | `jobs` | content: company, location, contract, experience |
| Spanish public employment offers (fed by public services; SAE coverage unverified), all sectors | `!eu` | `eures` | `jobs` | Spain only; keywords match with OR, so use one precise term; content: full description |
| Spanish IT/engineering jobs | `!tec` | `tecnoempleo` | `jobs` | content: company, location, date, snippet; no paging |
| Spanish IT jobs | `!tic` | `ticjob` | `jobs` | content: location, date, snippet; no paging |
| Spanish tourism, hotel, restaurant jobs | `!tur` | `turijobs` | `jobs` | add city to the query: `!tur camarero malaga` |
| Hospitality jobs worldwide, English | `!hos` | `hosco` | `jobs` | content: employer, age, location |
| Remote jobs worldwide | `!rmj` | `himalayas` | `jobs` | content: company |
| Remote jobs, eligible regions listed | `!jg` | `jobgether` | `jobs` | content: company, eligible region, salary, skills; check region before reporting Spain-eligible |
| Remote tech jobs | `!rok` | `remoteok` | `jobs` | query is ONE tag (`!rok python`), not free text |
| Cheap parts, dev boards, consumer goods, prices | `!ali` | `aliexpress` | `shopping` | content: current price in € |
| EU price comparison, specs | `!geiz` | `geizhals` | `shopping` | may be blocked; fall back to general search |
| 3D-printable models | `!prt` | `printables` | `3d printing` | content: model summary |
| Video reviews, teardowns | `!yt` | `youtube` | `videos` | |
| Code repos | `!gh` `!gl` `!cb` | `github` `gitlab` `codeberg` | `repos` | |
| ML models | `!hf` | `huggingface` | `repos` | |
| Programming Q&A | `!st` | `stackoverflow` | `q&a` | keyless API quota ~300/day; use sparingly |
| Packages | `!pypi` `!npm` `!crates` | `pypi` `npm` `crates.io` | `packages` | |
| Tech discussion | `!hn` `!lo` | `hackernews` `lobste.rs` | `it` | |
| Fediverse discussion | `!lepo` `!mah` | `lemmy posts` `mastodon hashtags` | `social media` | |

## `site:` patterns (no dedicated engine)

- People/talent: `site:linkedin.com/in "<role>" "<city or country>"`; add `"<skill>"` or `"<previous employer>"`.
- Company page: `site:linkedin.com/company "<company>"`.
- Jobs on boards without an engine: `site:es.indeed.com`, `site:glassdoor.es`, `site:wellfound.com`, `site:landing.jobs`, `site:weworkremotely.com`, `site:jobteaser.com`, `site:es.fashionjobs.com`, `site:getmanfred.com`, `site:wearedevelopers.com`, `site:domestika.org/es/jobs` with `<role> <city>`.
- Company careers and ATS pages: `"<company>" careers`; `site:boards.greenhouse.io`, `site:jobs.lever.co`, `site:jobs.ashbyhq.com`, `site:apply.workable.com`, `site:jobs.smartrecruiters.com`, `site:teamtailor.com`, `site:jobs.personio.com` with `"<company>"` or `<role>`.
- Málaga/Andalusia public listings: `!eu <term>` first; then `site:juntadeandalucia.es servicioandaluzdeempleo <term>` or `site:malagaempleo.com <term>`.
- Electronic components: `site:lcsc.com <part number>`, `site:octopart.com <part number>`, `"<part number>" datasheet filetype:pdf`.
- Product reviews: `site:rtings.com <product>`, `<product> review site:notebookcheck.net`.
- User reviews and opinions: `site:reddit.com <product> review`, `site:trustpilot.com <shop>`.
- Other 3D models: `site:thingiverse.com` or `site:makerworld.com <model>`.

## Reject / flag

- Job posting older than the question's time window; LinkedIn reposts keep old IDs.
- AliExpress price as market price; flag as single-seller listing.
- Review page without test data or with affiliate-only content.
- Reddit/forum claim without corroboration; report as user opinion.
