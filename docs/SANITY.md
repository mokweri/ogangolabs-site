# Sanity guide

How your content is stored and organised, and how to look after it. For writing articles, see the [writing guide](WRITING.md). For everything else, see the [setup guide](SETUP.md).

## How it fits together

- **Sanity** is the online service that stores your articles, photos and files.
- **The Studio** is the set of forms you write in. It is part of this website, at `/studio`.
- **The website** reads the content from Sanity when it is built, and turns it into pages. Readers never contact Sanity for the text.

Your content is therefore not in this folder or on GitHub. Only the design of the forms is.

## Your project

| What         | Value                                         |
| ------------ | --------------------------------------------- |
| Project ID   | `9oe68f3f`                                    |
| Manage it    | https://www.sanity.io/manage/project/9oe68f3f |
| Sign in with | GitHub                                        |

The project ID is not a secret. Never put a Sanity _token_ in this folder, because the repository is public. The site does not need one today.

### Two separate stores

Sanity calls these datasets.

| Store         | Holds                        | Used by                      |
| ------------- | ---------------------------- | ---------------------------- |
| `production`  | Real articles                | The live site and its Studio |
| `development` | Sample and practice articles | Your computer                |

`netlify.toml` tells the live site to use `production`. Everything else uses `development`, so practice work cannot reach readers.

Both stores are public, which is what the free plan offers. Anyone with the project ID can read _published_ content. Drafts are private, but treat every uploaded photo or file as public, even in a draft.

### Allowed addresses

The Studio opens only at addresses the project allows. Sanity calls these CORS origins.

| Address                          | For                                 |
| -------------------------------- | ----------------------------------- |
| `http://localhost:4321`          | Your computer                       |
| `http://localhost:3333`          | Sanity's own default, not used here |
| `https://ogangolabs.netlify.app` | The live site’s Netlify address     |
| `https://ogangolabs.com`         | The live site                       |

## How content is organised

| In the Studio     | What it is                              | Must have                                                                    |
| ----------------- | --------------------------------------- | ---------------------------------------------------------------------------- |
| **Articles**      | One build, or one part of a build       | Title, page address, date, plain summary, key result, at least one tag, body |
| **Series**        | A build told in several parts           | Title, page address, description, status, planned number of parts            |
| **Tags**          | Topics, such as FPGA                    | Name, page address                                                           |
| **Boards**        | The hardware used                       | Name, page address, description                                              |
| **Site settings** | Announcement, your links, contact email | Nothing                                                                      |

They connect like this:

```text
Article ──> Boards   (any number; the first one is drawn beside the article)
        ──> Tags     (one or more)
        ──> Series   (optional, with a part number)
```

Because articles _point to_ boards, tags and series, renaming a tag once renames it everywhere. Sanity will not let you delete something an article still points to.

Two more types, **Resource** and **IP core**, exist for a later phase and are hidden in the Studio.

### What an article body can hold

| Block        | Notes                                              |
| ------------ | -------------------------------------------------- |
| Text         | Headings, lists, quotes, bold, italic, code, links |
| Code         | Choose the language; a file name is optional       |
| Photo        | Needs a description for people who cannot see it   |
| Diagram      | An SVG file, also with a description               |
| Video        | A YouTube address                                  |
| Result chart | Two or more bars, and how they were measured       |
| Table        | Two to five columns                                |

### Site settings

Everything here is optional. The site adapts to what is filled in.

| Field                     | While it is empty                                                            |
| ------------------------- | ---------------------------------------------------------------------------- |
| Announcement              | The strip above the home page is hidden                                      |
| Portrait                  | It is left out of the About page                                             |
| Your story                | About shows a short paragraph on your PhD and the lab instead                |
| Contact email             | About links to your LinkedIn instead. The address is public once filled in.  |
| GitHub, YouTube, LinkedIn | The addresses in `src/lib/site.ts` are used                                  |
| Buttondown username       | The Subscribe page says that sign-up opens soon, instead of showing the form |

## Automatic updates

When you publish, Sanity calls a private Netlify address, called a build hook, and Netlify rebuilds the site. Set it up once, in two places.

**1. In Netlify, create the build hook.** Open the project, then **Project configuration**, **Developer settings**, **Continuous deployment**, **Build hooks**. Add one named `Sanity publish` for the `main` branch, and copy its address.

Treat that address like a password: anyone who has it can use up your credits. Do not put it in this folder.

**2. In Sanity, create the webhook.** Open the [project](https://www.sanity.io/manage/project/9oe68f3f), then **API**, **Webhooks**, and create one with these values. Leave everything else as it is.

| Field       | Value                                            |
| ----------- | ------------------------------------------------ |
| Name        | `Rebuild the site`                               |
| URL         | The address you copied                           |
| Dataset     | `production`                                     |
| Trigger on  | Create, Update and Delete                        |
| Filter      | `_type in ["article", "series", "siteSettings"]` |
| Projection  | `{_id}`                                          |
| HTTP method | POST                                             |
| Drafts      | Off                                              |

The dataset and filter matter. Without them, practice work, tags and boards would also use up credits.

**To pause it**, for example while adding many articles, disable the webhook in Sanity. Enable it again before the last publish.

## Back up your articles

The code is safe on GitHub, but the articles are only in Sanity. Make a copy now and then, and after each big article:

```bash
cd ~/Documents/projects/web-projects/ogangolabs-site
npx sanity datasets export production ~/Documents/ogango-backup-$(date +%F).tar.gz
```

The file contains all documents, drafts, photos and files. It includes private drafts, so keep it outside the project folder.

### Restore a backup

This puts back everything in the backup, **overwriting newer versions** of the same items. Make a fresh backup first.

```bash
npx sanity datasets import ~/Documents/THE-BACKUP-FILE.tar.gz production --replace
```

To recover a single article, try its history in the Studio first. The free plan may keep only recent history, so do not rely on it instead of backups.

## Where the forms are defined

| File or folder                     | Purpose                                                                       |
| ---------------------------------- | ----------------------------------------------------------------------------- |
| `sanity.config.ts`                 | Puts the Studio together                                                      |
| `sanity.cli.ts`                    | Settings for the `npx sanity` commands                                        |
| `sanity/project.ts`                | The project ID, and which store to use                                        |
| `sanity/schemas/documents/`        | One form per file: article, series, tag, board (`hardware.ts`), site settings |
| `sanity/schemas/objects/`          | The building blocks inside forms, such as the key result and charts           |
| `sanity/schemas/reserved/`         | The two hidden types                                                          |
| `sanity/structure/`                | The menu on the left of the Studio                                            |
| `sanity/seed.ts`, `sanity/sample/` | The sample content                                                            |
| `src/lib/sanity/queries.ts`        | What the website asks Sanity for                                              |
| `src/lib/sanity/types.ts`          | Generated. Never edit it by hand.                                             |

## Change a form

Small changes, such as a hint under a field, are safe:

1. Open the file for that form and change the text after `description:`.
2. Run `npm run dev` and look at it in the practice Studio.
3. Run these:

   ```bash
   npm run types
   npm run check
   npm test
   ```

4. If all pass, put it online as described in the [setup guide](SETUP.md#put-a-change-online).

Be careful with these, and ask for help if unsure:

- **Renaming or removing a field** (the word after `name:`). Existing articles keep the old name, so their content would seem to disappear.
- **Making a field required.** Older articles without it cannot be published again until it is filled in.

To add a code language, add a line to the list at the top of `sanity/schemas/objects/body.ts`. The value must be a [Shiki language name](https://shiki.style/languages).

## If something goes wrong

| Problem                                     | What to do                                                                                                                                                                                            |
| ------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| The Studio asks you to add a CORS origin    | Check the address. On your computer it must be `http://localhost:4321`. If it shows another number, another copy is running: stop it and run `npm run dev` again.                                     |
| Publish is not available                    | Something required is missing. The Studio marks the field.                                                                                                                                            |
| "You must login first" in the terminal      | Run `npx sanity login` and choose GitHub.                                                                                                                                                             |
| A published article is not on the live site | Wait two minutes and check that you wrote it in the real Studio. Then look at **Deploys** in Netlify. If no build started, run `npx sanity hooks logs` in the project folder to see what Sanity sent. |
| The practice content is a mess              | Run `npm run seed`.                                                                                                                                                                                   |
| You deleted or broke an article             | Look in its history in the Studio, or restore a backup.                                                                                                                                               |

## How it was set up

You need this only if the project has to be created again.

1. Create a project at [sanity.io/manage](https://www.sanity.io/manage) and put its ID in `sanity/project.ts`.
2. Sign in from the project folder:

   ```bash
   npx sanity login
   ```

3. Create any store that is missing. `npx sanity datasets list` shows the existing ones.

   ```bash
   npx sanity datasets create production --visibility public
   npx sanity datasets create development --visibility public
   ```

4. Allow the addresses:

   ```bash
   npx sanity cors add http://localhost:4321 --credentials
   npx sanity cors add https://ogangolabs.netlify.app --credentials
   npx sanity cors add https://ogangolabs.com --credentials
   ```

5. Load the sample content with `npm run seed`, or restore a backup into `production`.
