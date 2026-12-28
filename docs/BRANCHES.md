# Branch catalog

This snapshot lists local branches and remote-tracking refs as of 2026-12-28, without fetching. The public server's `main` tip was checked on that date and matches the local `origin/main` ref at `748979d`. Other remote-tracking information was last checked against `origin` on 2026-12-20 and may be stale. This catalog does not authorize publication or deployment.

## Local branches

| Branch | Purpose and observed status |
| --- | --- |
| `main` | Blog integration branch. New and edited posts require review and explicit publication approval before a deployment-triggering push. |
| `codex/blog-comments` | Retained local Remark42 experiment with a self-hosted comment server and shared bilingual post threads. |
| `codex/blog-progress-drafts-2026-11-17-77fa127` | Retained historical snapshot of the November 17 draft revisions, preserved locally before their final approved version was combined into one publication commit. |
| `codex/comments-tabs` | Integrated into local `main` on 2026-12-28 in merge `21eef5d`. The implementation retains both providers and the local OAuth preview; `main` selects giscus and explicitly disables Remark42. The branch and worktree remain retained. |
| `codex/expedition33-post` | Retained branch for the Expedition 33 Spectrum post update. Its current tip is reachable from `main` in this snapshot. |
| `codex/github-discussions` | Integrated into local `main` through `codex/comments-tabs` on 2026-12-28. Russian and English versions share one giscus discussion per post. The branch and worktree remain retained. |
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

The comment integration was verified locally with all 52 tests, the bilingual preview and link checks. GitHub Discussions and the giscus application/category setup were completed on 2026-12-28 with explicit user authorization. The user reviewed and approved publication of the QEMU article and comments note on that date; both are now prepared in `content/posts/`. No branch was deleted or fetched, and this catalog snapshot precedes the authorized publication push.
