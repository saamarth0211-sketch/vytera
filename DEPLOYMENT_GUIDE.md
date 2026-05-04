# Deployment Guide

## Vercel (Recommended)
1.  **Push your code to GitHub**:
    *   Create a repository on GitHub.
    *   Run the following commands in your terminal:
        ```bash
        git init
        git add .
        git commit -m "Initial commit"
        git branch -M main
        git remote add origin <YOUR_GITHUB_URL>
        git push -u origin main
        ```

2.  **Deploy on Vercel**:
    *   Go to [vercel.com](https://vercel.com) and sign up/log in.
    *   Click **"Add New..."** > **"Project"**.
    *   Select **"Import"** next to your GitHub repository.
    *   **Framework Preset**: Select **Vite** (it should auto-detect).
    *   **Build Command**: `npm run build`
    *   **Output Directory**: `dist`
    *   Click **Deploy**.

## Netlify
1.  **Push your code to GitHub** (see step 1 above).

2.  **Deploy on Netlify**:
    *   Go to [netlify.com](https://netlify.com) and sign up/log in.
    *   Click **"Add new site"** > **"Import an existing project"**.
    *   Select **GitHub** and choose your repository.
    *   **Build command**: `npm run build`
    *   **Publish directory**: `dist`
    *   Click **Deploy site**.

## GitHub Pages (Manual)
1.  Run `npm run build` in your terminal.
2.  The `dist/` folder will be created.
3.  You can use a tool like `gh-pages` to publish the `dist` folder to the `gh-pages` branch, or simply upload the contents of the `dist` folder to a GitHub repository and enable GitHub Pages from the repository settings (select `main` branch and `/ (root)`).
