# Maintaining Meld

The catalogue links to independently maintained repositories. Each app owns its binaries, licenses, issue tracker and update policy. Keep signing keys, private test data and app credentials out of this repository.

## Add a product

1. Add a record to products.json using the exact repository name, a unique Meld-prefixed identifier, a six-digit accent color, a tested setup path, platform requirements and steps. Update the icon choice in build.mjs.
2. Run node build.mjs and node --test test.mjs. Review the generated README, dist/index.html and dist/registry.json. The stylesheet and release script in dist are maintained directly.
3. Serve dist as a static directory. Test narrow layouts, both system color schemes, keyboard navigation, offline fallback and external links. Commit generated output with the source.
4. Add the separate engineering case study in the portfolio. Preserve prior project URLs. The project descriptions are curated independently of release data.

## Release data

On page load the release script checks the public GitHub releases API for each product. It caches successful results locally for an hour, omits drafts and labels previews. If the network fails, saved results are marked and direct links remain usable. The page neither downloads nor installs updates. GitHub remains the source for release notes and artifacts.

## Support

Report bugs to the affected project with operating system, version, steps and redacted evidence. For sensitive issues use GitHub private vulnerability reporting where enabled. Keep credentials, personal media and pairing codes out of public reports.
