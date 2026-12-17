# Meld Automation v1.0

Each product owns meld.json. To onboard a product, review its public AshishBytes repository, add its exact name to approved.json and run node catalog.mjs followed by node build.mjs and node --test test.mjs automation.test.mjs. Commit the reviewed outputs together. Only approved repositories are queried. Never put private information in a manifest.

Every six hours the catalogue reads public product manifests and published releases, including previews. A failed fetch stops the job before committing. The generated CHANGELOG.md links to release notes and individual downloads. Removed releases retain historical metadata. No binaries are mirrored. The live site also reads GitHub releases on page load.

The profile workflow independently pulls the generated profile.md 30 minutes after each scheduled catalogue run. Only the region between the Meld markers is replaced. GitHub schedules can be delayed. Run the catalogue workflow manually and then the profile workflow for immediate refresh. Generated commits use each repository's own token. Pages also runs on a schedule because bot commits may not trigger push workflows.

Health checks run every six hours. The Monday report checks product links and public metadata and is retained in Actions for 90 days. Check failing runs before changing release metadata. To pause sync, disable the corresponding workflow. Branch protection may prevent automated pushes. No workflow creates releases, merges dependency updates or writes to other repositories.
