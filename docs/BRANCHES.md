# Branch catalog

Snapshot: 2026-12-10, from local branches and remote-tracking refs known in this checkout. No fetch was performed for this snapshot; remote-tracking information may be stale. This catalog does not authorize publication or deployment.

## Local branches

| Branch | Purpose and observed status |
| --- | --- |
| `main` | Blog integration branch. New and edited posts require review and explicit publication approval before a deployment-triggering push. |
| `codex/blog-progress-drafts-2026-11-17-77fa127` | Retained historical snapshot of the November 17 draft revisions, preserved locally before their final approved version was combined into one publication commit. |
| `codex/crc-intel8080-blog-draft` | Local unpublished long-form draft about Intel 8080 CRC optimization and error detection, with three diagrams and a local preview; publication requires review and explicit approval. |
| `codex/expedition33-post` | Retained branch for the Expedition 33 Spectrum post update. Its current tip is reachable from `main` in this snapshot. |
| `codex/power-amp-three-transistors` | Retained branch for the three-transistor amplifier post. Its current tip is reachable from `main` in this snapshot. |
| `codex/tag-filter` | Active bilingual-site work in the existing `.worktree/tag-filter`: English by default at `/en/`, Russian at `/ru/`, translated content and language switching. Earlier topic-filter work was integrated into `main` on 2026-12-05. |
| `codex/zx-emulator-note` | Retained branch for the online Spectrum emulator post update. Its current tip is reachable from `main` in this snapshot. |

## Remote-tracking branches

| Ref | Purpose and observed status |
| --- | --- |
| `origin/main` | Locally recorded GitHub Pages integration branch. |
| `origin/HEAD` | Symbolic remote-tracking default-branch reference pointing to `origin/main`; not an independent branch. |

The tag-filter implementation is reachable from `main`; its existing branch now continues with bilingual-site work. The CRC article branch retains its local draft snapshot, separate from the short daily-post format. Names alone are not evidence that a branch was merged or published.
