# Writing guide

Articles are written in the Studio, a set of forms in your browser. You never need to touch code.

## Two places to write

| Place    | Address                                                   | What it changes                                      |
| -------- | --------------------------------------------------------- | ---------------------------------------------------- |
| Practice | http://localhost:4321/studio, after running `npm run dev` | Sample content on no public page. Try anything here. |
| Real     | https://ogangolabs.netlify.app/studio                     | The live site's content                              |

The name at the top shows where you are. Practice says **Ogango Labs (sample content)**.

Sign in with the account you used to create your Sanity project.

## Write an article

1. Under **Boards** and **Tags**, check that the ones you need exist. If not, create and publish them first.
2. Under **Articles**, create a new article.
3. In **Basics**, fill in the title, press **Generate** for the page address, then add the plain summary, key result, boards and tags.
4. In **Body**, write the text. Use **Heading** for the main sections, because they build the contents list. Use the insert menu for code, photos, diagrams, videos, charts and tables.
5. In **Series, video and files**, add those if the article has them.
6. Press **Publish**. If something is missing, the Studio marks it and will not publish until it is fixed.

Your work is saved as a draft while you type. Drafts are private, but treat any photo or file you upload as public straight away.

## Good to know

- **Key result:** put the number in _value_ and the unit in _unit_, for example `14` and `ms`. For `3.2×`, put everything in _value_.
- **Series:** create the series first. In the article title, leave out the series name and part number, because lists add them: "TileCNN, part 2: A tiling strategy".
- **Page address:** do not change it after publishing, because old links would stop working.
- **Site settings:** the announcement strip, your links and your contact email.

## When does it appear on the site?

Not yet: the public pages that show articles are built in Milestones 3 to 5, and publishing starts updating the site by itself in Milestone 6. Real articles you publish before then are kept safely and will appear when those pages are ready.

## Reset the practice content

```bash
npm run seed
```

This restores the sample articles. It does not remove practice articles you added yourself, and it cannot touch real content.
