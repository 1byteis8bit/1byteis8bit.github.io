# Portfolio

marryjane’s keyboard-driven terminal, portfolio, technical blog, and pixel-art archive.

## Editing and preview

- The home page is `index.html`. Its terminal runs entirely in the browser. Type `help` for commands. Use Tab and Enter to open a listed file. The session table and SSH messages are fictional.
- Terminal scripts, styles, and the tower image are in `assets/terminal/`.
- Edit the English portfolio in `_includes/portfolio-en.html` for both `whoami` and `/en.html`.
- Add posts to both `/blog/` and the terminal as `_posts/YYYY-MM-DD-title.md` with a `title` in the front matter.
- Set `terminal_file` in the post's front matter to override the default `.txt` filename. The body of `remote_hdmi.md` lives in `_includes/posts/`.
- The archive page is `archive/index.html`. Its PNGs live in `assets/pixel-art/`.
- Run `jekyll serve` from this directory with Jekyll, `jekyll-remote-theme`, and `jekyll-seo-tag` installed.

## GitHub Pages

GitHub Pages builds `/docs` on `main` with Jekyll.

## Template & license

The home page uses IBM Plex Mono under the [SIL Open Font License 1.1](assets/fonts/ibmplexmono-OFL.txt).
The other pages use the dark layout and stylesheet from [jekyll-theme-console](https://github.com/b2a3e8/jekyll-theme-console) by b2a3e8 ([MIT](https://github.com/b2a3e8/jekyll-theme-console/blob/36631985b1b2e30646320c509c5b6d93577588f6/LICENSE.txt)).
The portfolio layout adapts [Minimal](https://github.com/orderedlist/minimal) by Steve Smith (orderedlist) under [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/). This adaptation retains that license.
The pixel artwork is by marryjane.

The self-hosted WebPlus IBM VGA 8x16 font is VileR's adaptation from [The Ultimate Oldschool PC Font Pack](https://int10h.org/oldschool-pc-fonts/), distributed under [CC BY-SA 4.0](assets/fonts/LICENSE.txt). The font file is unmodified.
