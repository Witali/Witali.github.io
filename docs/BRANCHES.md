# Branch catalog

Snapshot: 2026-12-15, from local branches and remote-tracking refs known in this checkout. Remote-tracking information reflects the 2026-12-10 fetch and may be stale. This catalog does not authorize publication or deployment.

## Local branches

| Branch | Purpose and observed status |
| --- | --- |
| `main` | Blog integration branch. New and edited posts require review and explicit publication approval before a deployment-triggering push. |
| `codex/blog-comments` | Retained local Remark42 experiment with a self-hosted comment server and shared bilingual post threads. |
| `codex/blog-progress-drafts-2026-11-17-77fa127` | Retained historical snapshot of the November 17 draft revisions, preserved locally before their final approved version was combined into one publication commit. |
| `codex/crc-intel8080-blog-draft` | Local unpublished long-form draft about Intel 8080 CRC optimization and error detection, with three diagrams and a local preview; publication requires review and explicit approval. |
| `codex/expedition33-post` | Retained branch for the Expedition 33 Spectrum post update. Its current tip is reachable from `main` in this snapshot. |
| `codex/github-discussions` | Active integration of post comments backed by GitHub Discussions for the static bilingual blog. |
| `codex/power-amp-three-transistors` | Retained branch for the three-transistor amplifier post. Its current tip is reachable from `main` in this snapshot. |
| `codex/tag-filter` | Completed topic filtering and bilingual-site work: English by default at `/en/`, Russian at `/ru/`, translated content and language switching. The bilingual version was integrated into `main` on 2026-12-10; the source branch and `.worktree/tag-filter` are retained locally. |
| `codex/zx-emulator-note` | Retained branch for the online Spectrum emulator post update. Its current tip is reachable from `main` in this snapshot. |

## Remote-tracking branches

| Ref | Purpose and observed status |
| --- | --- |
| `origin/main` | Locally recorded GitHub Pages integration branch. |
| `origin/HEAD` | Symbolic remote-tracking default-branch reference pointing to `origin/main`; not an independent branch. |

The topic filters and bilingual implementation are reachable from `main`; their source branch is retained. The CRC article branch retains its local draft snapshot, separate from the short daily-post format. Names alone are not evidence that a branch was merged or published.
