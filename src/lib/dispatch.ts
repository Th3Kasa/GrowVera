/**
 * Kick GitHub Actions from the website (Stripe webhook, mini-audit form, agent
 * API). Dispatch only cuts latency: deliver.yml also sweeps the queue on its
 * schedule, so a missing token or failed dispatch delays work but never loses it.
 *
 * Both calls use workflow_dispatch, so the token needs only Actions: write and
 * can never push code.
 *
 * Env: GITHUB_DISPATCH_TOKEN (fine-grained PAT, this repo only, Actions: write
 * only), GITHUB_REPO (default th3kasa/growvera).
 */
const repo = () => process.env.GITHUB_REPO || "th3kasa/growvera";

/** Sent on every GitHub API call from the site (GitHub requires a User-Agent). */
export const GITHUB_USER_AGENT = "GrowVera-site (+https://www.growvera.com.au)";

async function gh(path: string, body: unknown): Promise<boolean> {
  const token = process.env.GITHUB_DISPATCH_TOKEN;
  if (!token) {
    console.log(`[dispatch] no GITHUB_DISPATCH_TOKEN, skipping ${path} (the scheduled deliver.yml sweep will pick it up)`);
    return false;
  }
  try {
    const res = await fetch(`https://api.github.com/repos/${repo()}${path}`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
        "Content-Type": "application/json",
        // GitHub refuses API calls without a User-Agent (403 "administrative rules").
        // Node's fetch adds one; a Cloudflare Worker's fetch does not.
        "User-Agent": GITHUB_USER_AGENT,
      },
      body: JSON.stringify(body),
    });
    if (!res.ok) console.error("[dispatch] failed:", path, res.status, await res.text().catch(() => ""));
    return res.ok;
  } catch (err) {
    console.error("[dispatch] error:", err);
    return false;
  }
}

/** Start the delivery runner now (deliver.yml workflow_dispatch; a blank lead runs the whole queue). */
export function dispatchDelivery(leadId?: string): Promise<boolean> {
  return gh("/actions/workflows/deliver.yml/dispatches", { ref: "main", inputs: { lead: leadId ?? "" } });
}

/** Run the prospecting engine for a specific suburb × trade (lead-engine.yml). */
export function dispatchLeadEngine(inputs: { region?: string; category?: string; limit?: string }): Promise<boolean> {
  return gh("/actions/workflows/lead-engine.yml/dispatches", { ref: "main", inputs });
}
