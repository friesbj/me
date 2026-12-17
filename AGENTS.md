# Working on Career Circuit

Write site copy, code, documentation, issues, and PRs in English. Use the existing [GitHub Project](https://github.com/users/friesbj/projects/2), GitHub Issues, PRs, Actions, and Vercel previews; do not introduce custom orchestration.

## Human approval gates

1. **Inbox → Needs approval:** Draft a scoped issue with acceptance criteria. Move it to **Needs approval** for Björn to review. Only Björn authorizes work and advances it to **Ready**.
2. **Ready → In progress:** Plan against the approved issue. Wait for Björn's plan approval before changing repository files. A ready issue is not plan approval, and plan approval does not approve an issue.
3. **In progress → In review:** Implement the approved scope. Use a pull request, the **Website checks** CI job, and a Vercel preview to support review. Report new defects or scope changes and wait for Björn's approval before applying proposed follow-up fixes.
4. **In review → Done:** Only Björn authorizes the merge. No agent enables auto-merge or deploys production. Björn connects Vercel and configures protected `main` as its sole production branch, with mandatory PRs and required CI checks; all other deployments are previews.

## Content

Edit `src/lib/content/career.json` as the single source for the track and CV. Follow the [README schema guide](README.md#update-the-portfolio). Preserve approved wording and claims, keep published slugs stable, and point each tag at real evidence. Adding a normal checkpoint should not require editing a component.

Only publish approved public copy. SICK and Azure may be named; do not include unpublished internal names or details, private addresses or phone numbers, birth dates, or family status. Personal content under `src/lib/content/` is all rights reserved; the website code is MIT-licensed.
