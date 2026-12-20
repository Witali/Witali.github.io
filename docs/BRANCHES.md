# Branch catalog

This snapshot lists local branches and remote-tracking refs as of 2026-12-20. The default branch and the tips of both remote branches were checked against `origin` on that date. This catalog does not authorize publication or deployment.

## Local branches

| Branch | Purpose and observed status |
| --- | --- |
| `main` | Blog integration branch. New and edited posts require review and explicit publication approval before a deployment-triggering push. |
| `codex/blog-comments` | Retained local Remark42 experiment with a self-hosted comment server and shared bilingual post threads. |
| `codex/blog-progress-drafts-2026-11-17-77fa127` | Retained historical snapshot of the November 17 draft revisions, preserved locally before their final approved version was combined into one publication commit. |
| `codex/comments-tabs` | Paused experiment with GitHub Discussions and Remark42 tabs on bilingual posts and a local OAuth preview. |
| `codex/expedition33-post` | Retained branch for the Expedition 33 Spectrum post update. Its current tip is reachable from `main` in this snapshot. |
| `codex/github-discussions` | Retained GitHub Discussions integration for the bilingual blog, used as the starting point for the two-tab version. |
| `codex/power-amp-three-transistors` | Retained branch for the three-transistor amplifier post. Its current tip is reachable from `main` in this snapshot. |
| `codex/tag-filter` | Retained branch for topic filters, English and Russian content, and language switching. The bilingual site was integrated into `main` on 2026-12-10. The linked worktree was removed on 2026-12-15. |
| `codex/zx-emulator-note` | Retained branch for the online Spectrum emulator post update. Its current tip is reachable from `main` in this snapshot. |

## Remote-tracking branches

| Ref | Purpose and observed status |
| --- | --- |
| `origin/main` | Locally recorded GitHub Pages integration branch. |
| `origin/codex/comments-tabs` | Remote copy of the two-provider comments experiment, pushed on 2026-12-20. |
| `origin/HEAD` | Symbolic remote-tracking default-branch reference pointing to `origin/main`; not an independent branch. |

The Intel 8080 CRC article moved from drafts to published posts on 2026-12-04. Its local draft branch was removed on 2026-12-15.
