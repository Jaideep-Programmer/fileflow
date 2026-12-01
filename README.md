# FileFlow — Lesson 02

Image converter (PNG/JPG/WebP) and PDF merge. All selected files are processed locally in your browser. The PDF feature downloads PDF-LIB 1.17.1 from jsDelivr when Merge PDFs is clicked; internet access is required for that download. No account or API key required.

## Run and test
1. Open index.html in Chrome or Edge.
2. Click Merge PDF, select two normal PDFs, reorder if desired, click Merge PDFs and download.
3. Open fileflow-merged.pdf and verify page count and order.
4. Verify existing image converter still works.

Limits: 10 PDFs, 30 MB combined. Encrypted files not supported; interactive forms, bookmarks and digital signatures may not be preserved. Large or complicated files can exceed browser memory.

## Deploy
Upload index.html and README.md to the root of your existing GitHub repository, replacing the previous versions. Commit changes. Vercel should redeploy automatically if Git integration is enabled.
