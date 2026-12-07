<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Application architecture
- Keep the study experience behind a lazy browser-only boundary on the public index route; the fixed bilingual corpus and session-dependent UI do not belong in SSR memory.
- Cloud Auth owns visitor sessions, with one root auth listener and Google through the generated managed helper; this prevents competing session subscriptions.
- Store each user's progress in their own RLS-scoped `study_progress` row and serialize writes; never save a different user's data on account switches.
- Keep competency scoring, unlock thresholds, premium limits and question selection in the pure logic module with concrete tests; this avoids divergent rules between screens.
- Persist timed exam deadlines, not countdown ticks; this makes refreshes and backgrounding preserve elapsed time without per-second database writes.
- Home-screen support is manifest-only; do not add offline caching unless explicitly requested, because sign-in and Cloud saving need the network.
- Never simulate payment confirmation or grant premium access from a payment button; enable a real provider before accepting payment.
