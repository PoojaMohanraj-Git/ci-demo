# CI Demo: feature → dev → main → live

A tiny calculator website for practising the automatic workflow before using it on the real project.
"Live" here is **GitHub Pages**, which is free and needs no Cloudflare account.

---

## What is in this folder

| File | What it does |
|---|---|
| `index.html`, `src/math.js` | The website: add two numbers |
| `scripts/gate.mjs` | Mini gate: static checks + unit tests. Exit code 0 = pass, 1 = fail |
| `.githooks/pre-commit` | Runs the gate on every commit (also from TortoiseGit) |
| `tests/unit/math.test.js` | **Unit tests** (Vitest): checks `add()` on its own |
| `tests/e2e/home.spec.js` | **UI tests** (Playwright): opens the page in a browser and clicks Add |
| `scripts/build.mjs` | Builds the site into `dist/` (what goes live) |
| `.github/workflows/1-feature-to-dev.yml` | **Stage 1**: push to `feature/...` → gate → (auto) merge to dev |
| `.github/workflows/2-dev-checks.yml` | **Stage 2**: dev → unit + UI tests → Issue on failure, (auto) merge to main on success |
| `.github/workflows/3-deploy-live.yml` | **Stage 3**: main → build → publish to GitHub Pages (live) |

---

## Part A: One-time setup

You need **Git for Windows**, **TortoiseGit** and **Node.js 20+** installed.

### A1. Create the repo on GitHub (browser)
1. github.com → **New repository** → name `ci-demo` → **Public**.
2. **Tick "Add a README file"** (so the repo has a `main` branch you can clone).
3. **Create repository**.

### A2. Clone it (TortoiseGit)
1. On the repo page click **Code** → copy the HTTPS URL.
2. In File Explorer, right-click an empty folder → **Git Clone...** → paste URL → **OK**.

### A3. Copy the demo files in
1. Copy **everything** from this zip into the cloned `ci-demo` folder, including the hidden-looking
   folders `.github`, `.githooks` and the files `.gitignore`, `.gitattributes`.
   Replace the README when asked.
2. Open a terminal in that folder and run once:
   ```
   npm install
   ```
   This downloads the test tools and switches on the pre-commit hook.
   (Optional, to run UI tests on your PC: `npx playwright install chromium`)

### A4. Commit and push to main (TortoiseGit)
1. Right-click the folder → **Git Commit -> "main"...**
2. Message `Add demo project` → click **All** → **Commit**.
   You will see `pre-commit: running gate...` and `GATE PASSED`.
3. Click **Push** → **OK**.

### A5. Create the dev branch (TortoiseGit)
1. Right-click → **TortoiseGit → Create Branch...** → name `dev` → based on **HEAD (main)** →
   tick **Switch to new branch** → **OK**.
2. Right-click → **TortoiseGit → Push...** → tick **Set upstream** → **OK**.

### A6. GitHub settings (browser, repo → Settings)
1. **Pages** → Source: **GitHub Actions**.
2. **Actions → General** → Workflow permissions: **Read and write permissions** →
   tick **Allow GitHub Actions to create and approve pull requests** → Save.

### A7. First deploy
Repo → **Actions** tab → **3 - Deploy live** → **Run workflow** (branch `main`).
When it finishes, the green link on the run page is your live site
(`https://YOUR-USERNAME.github.io/ci-demo/`).

---

## Part B: Manual mode (you create and merge the PRs)

This is what you will do first. The automation **checks** everything; you click merge.

1. **Start a feature**
   Right-click → **Switch/Checkout** → `dev` → **Pull** →
   **Create Branch...** `feature/version-2` (switch to it).
2. **Make a change**: in `index.html` change `Version: 1` to `Version: 2`.
3. **Commit** (gate runs on your PC) → **Push** (tick Set upstream).
   → GitHub **Actions** tab: **Stage 1** runs the gate again on GitHub.
4. **PR to dev** (browser): **Pull requests → New** → base `dev` ← compare `feature/version-2` →
   **Create**. The PR page shows **Stage 2** checks (unit + UI tests). Wait for ✅ → **Merge**.
   → The merge starts **Stage 2** on `dev` again.
5. **PR to main** (browser): **New pull request** → base `main` ← compare `dev` → **Create** →
   wait for ✅ → **Merge**.
   → The merge starts **Stage 3** → site rebuilds → reload the live URL: it says **Version: 2**.

---

## Part C: Automatic mode (no clicking)

Add one secret and Stages 1 and 2 will create **and merge** the PRs themselves.

1. GitHub → your profile picture → **Settings → Developer settings → Personal access tokens →
   Fine-grained tokens → Generate new token**.
   - Repository access: **Only select repositories** → `ci-demo`
   - Permissions: **Contents: Read and write**, **Pull requests: Read and write**
   - Generate, and copy the token.
2. Repo → **Settings → Secrets and variables → Actions → New repository secret** →
   Name `BOT_TOKEN`, paste the token.
3. Now just create a feature branch from dev, commit, push. Watch the **Actions** tab:
   Stage 1 → merges to dev → Stage 2 → merges to main → Stage 3 → live.

**Why a token?** Merges made with GitHub's built-in token do *not* start other workflows
(GitHub blocks this to avoid endless loops). A merge made with your token does, so the
stages chain together.

---

## Part D: Try breaking it

| Try this | Caught where | What you see |
|---|---|---|
| In `src/math.js` change `a + b` to `a - b`, commit | Your PC (pre-commit hook) | Commit cancelled. To push it anyway, skip hooks in the TortoiseGit commit dialog → Stage 1 fails on GitHub, nothing merges |
| In `index.html` delete `<div id="result"></div>`, commit | Your PC (gate: static check) | Commit cancelled |
| In `tests/e2e/home.spec.js` change `"Result: 5"` to `"Result: 6"`, commit and push | Stage 2 (Playwright) | ❌ on the PR. After a merge into dev: an **Issue** is created and nothing goes to main or live. The run page has a **playwright-report** download with screenshots |

---

## How the pieces talk to each other

```
commit  → .githooks/pre-commit → scripts/gate.mjs → exit 0/1 → Git saves or cancels
push feature/* → Stage 1 (gate) → PR → merge to dev
merge to dev   → Stage 2 (unit + Playwright) → fail: Issue / pass: PR → merge to main
merge to main  → Stage 3 (gate + build) → GitHub Pages = LIVE
```

On the real project, Stage 3's "Publish to GitHub Pages" step becomes `npx wrangler deploy`
with `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` secrets.
