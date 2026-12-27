# Writing guide

Articles are written in the Studio, a set of forms in your browser. You never need to touch code. How the content is organised and backed up is in the [Sanity guide](SANITY.md).

## Two places to write

| Place    | Address                                                   | What it changes                                      |
| -------- | --------------------------------------------------------- | ---------------------------------------------------- |
| Practice | http://localhost:4321/studio, after running `npm run dev` | Sample content on no public page. Try anything here. |
| Real     | https://ogangolabs.com/studio                             | The live site's content                              |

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
- **Sharing:** each article gets its own picture for LinkedIn and other sites, made from the title, key result and first board. Titles under 45 characters look best. See it at `/share/articles/` followed by the page address and `.png`.
- **Page address:** do not change it after publishing, because old links would stop working.
- **Diagrams:** upload an SVG. To make it follow the light and dark themes, use the site's colours in it, such as `var(--text)`, `var(--muted)`, `var(--panel)`, `var(--line-strong)` and `var(--accent)`. `sanity/sample/tile-round-trip.svg` is an example.
- **Site settings:** the announcement strip, your About story and portrait, your links, contact email and newsletter. See the [Sanity guide](SANITY.md#site-settings).

## See a practice article

Publish it in the practice Studio, then open its page address on your computer, for example:

http://localhost:4321/articles/a-tiling-strategy-for-the-accelerator

That sample shows every kind of block. Reload the page after each publish. Your article is also listed at http://localhost:4321/articles, and on the pages of its tags, boards and series.

## When does a real article appear on the site?

A minute or two after you press **Publish** in the real Studio. Publishing, changing, unpublishing or deleting an article, a series or the site settings makes the site rebuild by itself. This works once the link described in the [Sanity guide](SANITY.md#automatic-updates) is set up.

Each rebuild uses 15 of the 300 free Netlify credits you get each month, and the site goes offline if they run out. So:

- Read your article through before publishing, and make several small corrections in one go.
- Changes to tags and boards do not start a rebuild. They appear with the next article, so publish them first.

## Comments

Every article has a comments section. Readers sign in with GitHub, and each article's comments are kept as one discussion in the [repository](https://github.com/mokweri/ogangolabs-site/discussions). It is created when the first reader comments or reacts.

- **To be told about new comments,** open the repository on GitHub, choose **Watch**, then **Custom**, and tick **Discussions**.
- **To reply,** use the article page or GitHub. Both show the same discussion.
- **To hide or delete a comment, or lock a discussion,** use the menu beside it on GitHub.
- **Do not rename these discussions.** Their title is the article's address, which is how the page finds them. For the same reason, changing an article's page address separates it from its comments.
- **Practice articles use the same place.** A comment written on your own computer is public.

## Reset the practice content

```bash
npm run seed
```

This restores the sample articles. It does not remove practice articles you added yourself, and it cannot touch real content.
