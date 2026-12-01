# FileFlow — Lesson 03
Image converter, PDF merge, and real CloudConvert DOCX/PPTX to PDF integration.

## Deploy to the existing Vercel project
1. Create a CloudConvert production API key with task.read and task.write scopes.
2. In Vercel > FileFlow > Environment Variables, add CLOUDCONVERT_API_KEY (the provider key) and FILEFLOW_DEMO_PASSWORD (your own random password of at least 20 characters). Set both for Production. Never commit these values to GitHub.
3. Upload index.html, README.md and the api folder (containing convert.js) to the root of the existing repository, preserving the folder structure. Commit to main. Keep the existing Other preset.
4. Wait for the Vercel deployment to show Ready. If you change environment variables afterwards, redeploy.
5. On the public site choose Word / PPT to PDF, upload a small non-sensitive DOCX or PPTX, enter the demo password (not the API key), consent and convert. Open the resulting PDF. Check both formats and the existing tools.

The Office feature will not run via a local file:// URL; it needs the Vercel backend. It uses base64 JSON and caps input at 2 MiB to stay below default function payload limits. CloudConvert processes files and returns temporary download links. The demo password is a temporary access control, not full production authentication or rate limiting. Keep it private, use sample documents only, monitor credits, and add individual authentication, rate limits and upload controls before making this feature available to all visitors.

Backend tests use mock CloudConvert responses; actual provider calls require your own API credentials and a deployed environment.
