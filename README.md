# 2stack

How I work with coding agents, on every project: a few skills, no framework. Skills are written in French.

| Skill | What it does |
|---|---|
| [`brief`](skills/brief/SKILL.md) | Restates a task, says what is missing and asks only what I alone can decide, before any work |
| [`prove`](skills/prove/SKILL.md) | Uses the change for real, like a user, before calling it done |
| [`doc`](skills/doc/SKILL.md) | Turns Markdown into a clean PDF or a slide deck, with diagrams and charts |
| [`video`](skills/video/SKILL.md) | Makes short branded teasers |
| [`bro`](skills/bro/SKILL.md) | Says the last message again, simply |

![The four themes, as documents and slides](docs/themes.webp)

## Install

```bash
git clone https://github.com/22wap/2stack ~/.2stack && ~/.2stack/install.sh
```

`install.sh` links each skill into `~/.claude/skills` (or the folder you pass). It never replaces a real folder. Update with `git -C ~/.2stack pull && ~/.2stack/install.sh`.

`doc` and `video` need [Bun](https://bun.sh) and Chrome or Chromium. `doc` also needs Poppler, and [mise](https://mise.jdx.dev) for diagrams. `video` also needs Node.js and ffmpeg. Everything else is fetched on first run, at pinned versions.

## Documents, slides, video

```bash
skills/doc/render.ts skills/doc/examples/neutre.md note.pdf     # a document
skills/doc/render.ts skills/doc/examples/slides.md deck.pdf     # a deck: standalone HTML + PDF
skills/video/video.ts new my-teaser neutre                      # a video project
```

One theme drives all three. `neutre` is white label: no logo, no name. The others are the brands I work on. To add yours, see the end of [`doc`](skills/doc/SKILL.md). Examples use made-up data.

## Credits

- `bro` comes from [pstack](https://github.com/cursor/plugins/tree/main/pstack) (MIT, © 2026 Lauren Tan), which also inspired the rest.
- Slides follow the fixed-stage idea of [frontend-slides](https://github.com/zarazhangrui/frontend-slides) (MIT).
- Rendering relies on [D2](https://d2lang.com), [ECharts](https://echarts.apache.org), [Playwright](https://playwright.dev), [HyperFrames](https://github.com/heygen-com/hyperframes) and [GSAP](https://gsap.com).

## License

[MIT](LICENSE) for the code and the skills. Fonts keep their own license, the [SIL Open Font License](skills/doc/fonts/OFL.txt). The Eduvia, Qumul and Studio 4S names and logos are not covered: they belong to their owners.
