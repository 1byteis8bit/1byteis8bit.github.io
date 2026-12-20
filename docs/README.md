# marryjane

The terminal, blog and portfolio share `_layouts/terminal.html` and the assets in `assets/terminal/`

## Reading and sharing

- Type `ls`, then use Tab and Enter to open a directory or file
- Use `cd blog` and `ls` to browse posts, or read one from home with `cat blog/remote_hdmi.md`
- Use `pwd` to check your directory and `cd ~` to return home
- Read the credits with `cat ~/specialthx.txt`
- Copy the address bar after opening a document, or type `share` to print its URL
- Use `share remote_hdmi.md` to get a link without opening the file
- Open the portfolio with `whoami`
- Use `clear` to clear the screen without changing directories and `help` for keyboard shortcuts

The SSH messages and session table are fictional. The browser fetches published HTML only when opening a document. Shared links load the document directly, without anyone else's command history

## Publishing a post

Create a file such as `_posts/2026-12-20-signal_notes.md`

```markdown
---
title: Signal notes
description: A short description for link previews
---

Your post goes here
```

Jekyll lists it as `signal_notes.md` and publishes it at `/blog/signal_notes/`. Keep the slug unique across all dates. Changing the title leaves the URL alone

- Set `image` to a site path for a custom preview image
- Set `permalink` to override the URL or preserve a previously shared address
- Set `terminal_file` to override the filename shown by `ls`
- Edit the HDMI article in `_includes/posts/remote_hdmi.md` and the portfolio in `_includes/portfolio-en.html`
- Edit `_includes/specialthx.html` to update the credits in the HDMI article, the terminal and the plain text file at `/specialthx.txt`

## Build

Run `jekyll serve` from this directory with Jekyll and `jekyll-seo-tag` installed. The GitHub Pages workflow builds `docs/` on pushes to `main`

## Credits

The terminal uses IBM Plex Mono under the [SIL Open Font License 1.1](assets/fonts/ibmplexmono-OFL.txt)

The portfolio layout adapts [Minimal](https://github.com/orderedlist/minimal) by Steve Smith (orderedlist) under [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/). This adaptation retains that license
