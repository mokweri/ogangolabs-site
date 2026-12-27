# Setup and upkeep guide

How the Ogango Labs website is set up, how to repeat it on a new computer, and the few commands needed to look after it. The commands are for Ubuntu. Type them in a terminal, one at a time.

## How it fits together

1. The website's files are in this folder on your computer.
2. **Git** keeps a history of every change, and **GitHub** stores a copy online.
3. When the `main` branch on GitHub changes, **Netlify** builds the site and puts it online.

So to update the live site, you push to `main`. There is no server to look after.

| What                     | Where                                         |
| ------------------------ | --------------------------------------------- |
| Live site                | https://ogangolabs.com                        |
| Code                     | https://github.com/mokweri/ogangolabs-site    |
| Builds and hosting       | https://app.netlify.com                       |
| Content and its settings | https://www.sanity.io/manage/project/9oe68f3f |

## Everyday commands

Open a terminal in the project folder first:

```bash
cd ~/Documents/projects/web-projects/ogangolabs-site
```

| To do this                    | Type this                                                             |
| ----------------------------- | --------------------------------------------------------------------- |
| See the site on your computer | `npm run dev`, then open http://localhost:4321. Press Ctrl+C to stop. |
| Check that nothing is broken  | `npm test`                                                            |
| Tidy the formatting           | `npm run format`                                                      |
| Restore the sample articles   | `npm run seed`                                                        |
| Check the code for mistakes   | `npm run check`                                                       |
| Update the content types      | `npm run types`, after changing anything in `sanity/schemas`          |

Writing articles is explained in the [writing guide](WRITING.md). How content is stored, and how to back it up, is in the [Sanity guide](SANITY.md).

### Put a change online

```bash
git pull
```

Make your change, then:

```bash
npm test
git add -A
git commit -m "Say what you changed"
git push
```

Only push if `npm test` ends with "passed" and shows no failures. The change is online once Netlify finishes building; the **Deploys** page in Netlify shows its progress.

Each push to `main` uses 15 of the 300 free Netlify credits you get each month. If they run out, the site goes offline until the next month, so group small changes into one push.

## Set up a new computer

You need to do this only once per computer.

**1. Install Git and curl**

```bash
sudo apt install git curl
```

**2. Tell Git who you are**

```bash
git config --global user.name "mokweri"
git config --global user.email "your-email-address"
```

The repository is public, so this address is visible in every commit.

**3. Install Node.js**

Node.js runs the tools that build the site. It is installed through nvm, which keeps it in your home folder.

```bash
curl -fsSL https://raw.githubusercontent.com/nvm-sh/nvm/v0.42.0/install.sh | bash
```

Close the terminal and open a new one, or the next step will not work.

**4. Download the project**

```bash
mkdir -p ~/Documents/projects/web-projects
cd ~/Documents/projects/web-projects
git clone https://github.com/mokweri/ogangolabs-site.git
cd ogangolabs-site
```

**5. Install what the project needs**

```bash
nvm install
npm ci
npx playwright install --only-shell chromium
```

The first line installs the right version of Node.js. The second installs the site's building blocks. The third installs a small browser used only for tests.

**6. Check that it works**

```bash
npm test
```

You should see "2 passed" (more as the site grows).

**7. Sign in to GitHub**

The first time you push, GitHub must know it is you. The easiest way is to open the folder in VS Code, press **Push** in the Source Control panel, and approve the sign-in in your browser.

**8. Sign in to Sanity**

This is needed only for `npm run seed`. Choose the sign-in method you used to create your Sanity account.

```bash
npx sanity login
```

Netlify is already connected to GitHub, so it needs nothing on a new computer.

## If something goes wrong

| Problem                                  | What to do                                                                                                                              |
| ---------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `npm: command not found`                 | Close the terminal and open a new one. If it still fails, repeat step 3 above.                                                          |
| Strange errors after downloading changes | Run `npm ci`, then try again.                                                                                                           |
| `npm test` says a browser is missing     | Run `npx playwright install --only-shell chromium`.                                                                                     |
| A download fails                         | Run the same command again. This happened during the first setup too.                                                                   |
| The live site is broken                  | In Netlify, open **Deploys**, choose the last one that worked, and publish it again. This uses no credits. Then fix the problem calmly. |
| A Netlify build failed                   | The live site stays as it was. Open the failed deploy in Netlify to read the error.                                                     |

## Updates

The site keeps working without updates, so a few times a year is enough:

```bash
npm update
npm test
```

If the tests pass, put the change online as described above. If they fail, undo the update:

```bash
git restore package.json package-lock.json
npm ci
```

**Never run `npm audit fix --force`.** npm will suggest it, but it would replace Astro with a much older version. The warnings present at setup are about a tool that only handles our own files while the site is being built.

## What was set up, and why

| File                                  | Purpose                                                                                                       |
| ------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| `package.json`                        | Lists the building blocks and defines the `npm run` commands                                                  |
| `package-lock.json`                   | Records exact versions, so every computer gets the same ones. Never edit it by hand.                          |
| `.nvmrc`                              | Says which Node.js version to use (24)                                                                        |
| `astro.config.mjs`                    | Settings for Astro, the tool that builds the site                                                             |
| `netlify.toml`                        | Tells Netlify how to build the site                                                                           |
| `sanity.config.ts`, `sanity.cli.ts`   | Settings for the Studio, where articles are written. The forms are in `sanity/schemas`.                       |
| `tsconfig.json`                       | Settings for the code checker. TypeScript stays on version 6, because Astro's checker does not support 7 yet. |
| `playwright.config.ts`                | Settings for the tests, which run at desktop and phone sizes                                                  |
| `.prettierrc.json`, `.prettierignore` | Formatting rules, and the files to leave alone                                                                |
| `.gitignore`                          | Files that should not go to GitHub                                                                            |
| `giscus.json`                         | The addresses that may show this repository's comments                                                        |

The folders are explained in the [roadmap](ROADMAP.md#folder-structure).

### Addresses the site makes by itself

| Address                             | Purpose                                         |
| ----------------------------------- | ----------------------------------------------- |
| `/rss.xml`                          | The feed that readers and Buttondown can follow |
| `/sitemap-index.xml`, `/robots.txt` | For search engines                              |
| `/share/….png`                      | The picture shown when a page is shared         |

They use the main domain set in Netlify, which is ogangolabs.com.

### Connecting Netlify again

This is needed only if the Netlify project is ever deleted. In Netlify, add a new project from an existing GitHub repository, choose `mokweri/ogangolabs-site`, and deploy without changing the build settings.
