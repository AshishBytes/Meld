<div align="center">

<img src="brand/mark.svg" alt="" width="72">

# Meld by AshishBytes

**Move a recording from your phone to your PC. Turn it into a captioned short.**

[Visit Meld](https://ashishbytes.github.io/Meld/) · [Release history](CHANGELOG.md) · [Roadmap](docs/history.md)

</div>

## Choose a tool

- [MeldHop](https://github.com/AshishBytes/MeldHop) — Send files, links and clipboard text between your phone and PC over local Wi-Fi or a hotspot. [Stable v0.3.0 · 2026-12-17](https://github.com/AshishBytes/MeldHop/releases/tag/v0.3.0)
- [MeldCut](https://github.com/AshishBytes/MeldCut) — Turn recordings into short videos. Trim clips, revise captions and render from a local editor or the command line. [Setup guide](https://github.com/AshishBytes/MeldCut#readme)

Each app has its own installation, permissions, releases and license. You can use either on its own.

## From phone to finished clip

1. Connect Android and Windows to the same Wi-Fi network or hotspot. Pair them in MeldHop.
2. Share a recording to MeldHop on Android. Wait for **Delivered**, then open the saved folder on Windows.
3. Select the recording in MeldCut, review the cuts and captions, and play the exported video before publishing.

Already have the file on your PC? Start with [MeldCut setup](https://github.com/AshishBytes/MeldCut#windows-quick-start).

## Maintain the catalogue

This repository builds the [Meld website](dist/) and the project list on [Ashish’s GitHub profile](https://github.com/AshishBytes). The app repositories host their own downloads.

Use Node.js 22 or newer. The build reads the checked-in catalogue and needs no package installation.

```sh
node build.mjs
node --test test.mjs automation.test.mjs
```

Edit [the generator](build.mjs) to change this README. The next build replaces direct edits.

[Developer guide](docs/guide.md) · [Catalogue automation](docs/automation.md) · [Brand assets](brand/README.md)
