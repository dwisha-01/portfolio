# Dwisha Gada's portfolio

A scrolling portfolio with six coloured sections, a working terminal, draggable stickers and notes, and an admin page where you add projects without touching code.

Built with Next.js 14, TypeScript and MongoDB. Deploys to Vercel.

## What you can edit without code (at /admin)

- **Projects:** add, edit, hide, delete, reorder, upload a cover image.
- **Inbox:** messages sent from the contact form.
- **Profile & resume:** upload a screenshot of your resume (visitors can hover to magnify it and click to open it big), upload the resume PDF (visitors can download it), plus GitHub, LinkedIn, public email, the "now building" line and the "open to internships" stamp.

Changes show on the live site straight away.

## What lives in code

Your bio, skills and the ticker text are in `lib/site.ts`. Edit that file, commit, and Vercel redeploys.
Your photo: put a file called `me.png` in the `public` folder. Until then the About section shows your initials.

---

## Put it online (about 15 minutes)

### 1. MongoDB Atlas (free database)

1. Sign up at mongodb.com/atlas and create a free **M0** cluster.
2. **Database Access** → add a user with a password (note both).
3. **Network Access** → add the IP address `0.0.0.0/0`. Vercel uses changing addresses, so this is needed.
4. **Connect** → **Drivers** → copy the connection string. It looks like
   `mongodb+srv://USER:PASSWORD@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority`.
   Replace `USER` and `PASSWORD` with the ones from step 2.

### 2. GitHub

Create a new repository and push this folder to it.

```bash
git init
git add .
git commit -m "Portfolio"
git branch -M main
git remote add origin https://github.com/dwisha-01/portfolio.git
git push -u origin main
```

### 3. Vercel

1. At vercel.com choose **Add New → Project** and import the repository.
2. Open **Environment Variables** and add:

| Name | Value |
| --- | --- |
| `MONGODB_URI` | the string from step 1 |
| `MONGODB_DB` | `portfolio` |
| `ADMIN_PASSWORD` | a long password only you know |
| `AUTH_SECRET` | any long random text (run `openssl rand -base64 32`) |
| `NEXT_PUBLIC_SITE_URL` | your site address, for example `https://dwisha.vercel.app` |

3. Click **Deploy**. If you set `NEXT_PUBLIC_SITE_URL` before you knew the final address, update it and redeploy.

### 4. First login

1. Go to `your-site.com/admin` and log in with `ADMIN_PASSWORD`.
2. On the **Projects** tab click **Add my starter projects**, then edit them to your liking (add real links and screenshots).
3. On **Profile & resume** upload your resume screenshot and PDF (they go live as soon as the upload finishes), add your LinkedIn link and email, then press Save profile.

## Adding a project later

`/admin` → **+ New project** → fill the form → **Add to site**. Done. Use the arrows to reorder and **Hide** to take one offline.

To add the GitHub and live demo links later: `/admin` → **Edit** on the project → fill **Live link** and **Code link** → **Save changes**. The buttons then appear in that project's popup, and the card shows "demo" and "code" tags.

## For LinkedIn

- Paste the site link in **Contact info → Website**, in your **About** text and as a **Featured** link.
- The preview image LinkedIn shows is generated for you (`app/opengraph-image.tsx`). If you change it and LinkedIn still shows the old one, refresh it at linkedin.com/post-inspector.
- A custom domain is optional. Add one under Vercel → Settings → Domains.

## Run it on your computer

```bash
npm install
cp .env.example .env.local   # then fill in the values
npm run dev
```

Open http://localhost:3000. Without `MONGODB_URI` the site still works with the starter projects, and /admin explains that the database is not connected.

## How it is put together

- `app/page.tsx` the public page. `components/` holds each section.
- `app/admin/` the admin login and dashboard. `middleware.ts` keeps everyone out of it without the login cookie.
- `app/api/` the routes the admin and contact form call.
- `lib/data.ts` talks to MongoDB. Collections: `projects`, `messages`, `settings`, `images`, `files`.
- Cover images, the resume screenshot and the resume PDF are stored in MongoDB, so you need no extra file service. PDFs must be under 4 MB (paste a Google Drive link for bigger files).
