# truequotehomes.com

Next.js 16 (App Router) + TypeScript, deployed on Vercel (project `ced`).

## Pages
- `/finder` Home Improvement Finder (approved V5 design)
- `/` homepage with the Beacon quote buttons and a link to the Finder
- `/roofing`, `/bathroom-remodeling`, `/window-replacement` service pages (`lib/services.ts`)
- `/about`, `/privacy`, `/terms`, `/unsubscribe`

## Finder
| To change | Edit |
| --- | --- |
| Services, questions, keywords, built-in guidance | `lib/finder/services.ts` |
| Screens | `components/finder/`, `app/finder/finder.css` |
| GPT instructions and checks | `lib/finder/gpt.ts`, `lib/finder/report.ts` |
| Report email | `lib/finder/email.ts` |
| Saving, limits, delivery and retries | `app/api/finder/route.ts`, `lib/finder/` |

Open it from another page with `finderHref('windows', 'standard-window-sizes', 'mid')`, which gives
`/finder?service=windows&from=standard-window-sizes&cta=mid`. Several services are comma-separated. The page and button are stored with each project.

MongoDB collections: `projects` (one per questionnaire), `subscribers` (one per email address, with consent history), `emails` (one per report, with attempts and delivery result), `limits` (request counts and daily GPT spend, deleted automatically).

`/api/cron/finder` runs every 5 minutes in production. It retries emails and marks questionnaires abandoned after 30 minutes without activity.

Settings are in `.env.example`. Preview sites are click-through only and never save or send.

## Tracking
The Meta and TikTok pixels and the Beacon links are in `lib/tracking-script.mjs`, guarded by `test/tracking.test.mjs`. The Finder sends no answers or email addresses to them.

## Develop
```bash
npm install
npm run dev
npm run typecheck && npm test
npm run build && TEST_MONGODB_URI=mongodb://127.0.0.1:27017 npm run test:e2e   # needs a throwaway MongoDB
```
