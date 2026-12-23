"use client";
import { useState, useEffect, useRef, type FormEvent } from "react";
import "./tour.css";
export default function Tour() {
  const [view, setView] = useState("findings");
  const [editing, setEditing] = useState(false);
  const [context, setContext] = useState(
    "Customer accounts only. Staff use a separate admin app.",
  );
  const [confirmed, setConfirmed] = useState(false);
  const [status, setStatus] = useState("Review and adapt before use.");
  const modal = useRef<HTMLDialogElement>(null);
  const brief = useRef<HTMLTextAreaElement>(null);
  function saveContext(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const value = String(
      new FormData(e.currentTarget).get("context") ?? "",
    ).trim();
    if (value) {
      setContext(value);
      setEditing(false);
      setConfirmed(false);
    }
  }
  async function copy() {
    const field = brief.current;
    if (!field) return;
    try {
      await navigator.clipboard.writeText(field.value);
      setStatus("Example copied.");
    } catch {
      field.select();
      setStatus("Use your browser’s copy command.");
    }
  }
  useEffect(() => {
    function legacy() {
      if (["#journey", "#baseline", "#intermediate"].includes(location.hash))
        location.replace("/learn" + location.hash);
    }
    legacy();
    const bar = document.querySelector<HTMLElement>(".scroll-progress");
    function scroll() {
      if (bar)
        bar.style.width =
          Math.min(
            100,
            (100 * scrollY) /
              Math.max(1, document.documentElement.scrollHeight - innerHeight),
          ) + "%";
    }
    scroll();
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries)
        if (entry.isIntersecting) {
          entry.target.classList.add("in-view");
          observer.unobserve(entry.target);
        }
    });
    document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));
    window.addEventListener("scroll", scroll);
    window.addEventListener("hashchange", legacy);
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("hashchange", legacy);
    };
  }, []);
  return (
    <div className="lumo-tour">
      <header className="site-header">
        <div className="wrap header-inner">
          <a className="brand" href="#top" aria-label="Lumo home">
            <span className="brand-mark" aria-hidden="true"></span>lumo
          </a>
          <nav className="site-nav" aria-label="Main navigation">
            <a href="#understand">How it works</a>
            <a href="#fix">Fixes</a>
            <a href="#evidence">Verification</a>
            <a href="/learn">Learn</a>
            <a href="/skills">Skills</a>
          </nav>
          <div className="header-actions">
            <a className="text-button" href="/workspace">
              Sign in
            </a>
            <a className="button small" href="/workspace">
              Connect your repo
            </a>
          </div>
        </div>
        <div className="scroll-progress" aria-hidden="true"></div>
      </header>

      <main id="top">
        <section className="hero">
          <div className="wrap hero-heading">
            <p className="eyebrow">A security platform for people who build</p>
            <h1>
              Security that keeps up
              <br />
              with <span>what you build.</span>
            </h1>
            <p className="hero-description">
              Connect your repo. Find the gaps that matter. Get practical fixes
              and check what changed—all in one platform.
            </p>
            <div className="hero-actions">
              <a className="button" href="/workspace">
                <svg
                  width="17"
                  height="17"
                  viewBox="0 0 20 20"
                  aria-hidden="true"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                >
                  <circle cx="5" cy="4" r="2" />
                  <circle cx="5" cy="16" r="2" />
                  <circle cx="15" cy="5" r="2" />
                  <path d="M5 6v8M15 7v1c0 4-10 1-10 5" />
                </svg>
                Connect your repo
              </a>
              <a className="button secondary" href="#understand">
                See how Lumo works
              </a>
            </div>
            <p className="hero-note">
              Start with GitHub. The assessment below is a preview of what’s
              coming.
            </p>
          </div>

          <div className="wrap hero-stage">
            <div
              className="workspace reveal"
              aria-label="Illustrative Lumo project workspace"
            >
              <div className="workspace-top">
                <div className="workspace-project">
                  <span className="repo-icon" aria-hidden="true">
                    ⌘
                  </span>
                  <span className="mono">acme / support-agent</span>
                </div>
                <span className="demo-label">Illustrative project</span>
              </div>
              <div className="workspace-body">
                <aside
                  className="workspace-sidebar"
                  role="tablist"
                  aria-label="Explore the illustrative platform"
                >
                  <p className="eyebrow">Your project</p>
                  <button
                    className="workspace-tab"
                    role="tab"
                    id="tab-project"
                    aria-controls="view-project"
                    aria-selected={view === "project"}
                    onClick={() => setView("project")}
                  >
                    <svg viewBox="0 0 20 20" aria-hidden="true">
                      <path d="M3 5h6l2 2h6v10H3z" />
                    </svg>
                    Project
                  </button>
                  <button
                    className="workspace-tab"
                    role="tab"
                    id="tab-findings"
                    aria-controls="view-findings"
                    aria-selected={view === "findings"}
                    onClick={() => setView("findings")}
                  >
                    <svg viewBox="0 0 20 20" aria-hidden="true">
                      <path d="M5 3h10v14H5zM8 7h5M8 10h5M8 13h3" />
                    </svg>
                    Findings
                  </button>
                  <button
                    className="workspace-tab"
                    role="tab"
                    id="tab-fixes"
                    aria-controls="view-fixes"
                    aria-selected={view === "fixes"}
                    onClick={() => setView("fixes")}
                  >
                    <svg viewBox="0 0 20 20" aria-hidden="true">
                      <path d="m4 10 4 4 8-9" />
                    </svg>
                    Fixes
                  </button>
                  <button
                    className="workspace-tab"
                    role="tab"
                    id="tab-history"
                    aria-controls="view-history"
                    aria-selected={view === "history"}
                    onClick={() => setView("history")}
                  >
                    <svg viewBox="0 0 20 20" aria-hidden="true">
                      <path d="M4 6a7 7 0 1 1-1 7M3 3v4h4M10 5v5l3 2" />
                    </svg>
                    History
                  </button>
                  <p className="workspace-sidebar-footer">
                    Selected branch
                    <br />
                    <span className="mono">main</span>
                  </p>
                </aside>
                <div className="workspace-main">
                  <section
                    className="workspace-panel"
                    id="view-findings"
                    role="tabpanel"
                    aria-labelledby="tab-findings"
                    hidden={view !== "findings"}
                  >
                    <div className="workspace-panel-top">
                      <span className="workspace-kicker">
                        YOUR NEXT USEFUL FIX
                      </span>
                      <span className="label amber">
                        Access &amp; permissions
                      </span>
                    </div>
                    <h2>
                      Keep order lookups scoped
                      <br />
                      to the customer.
                    </h2>
                    <p className="summary">
                      This lookup uses an order ID without checking which
                      customer owns it. Add the ownership check where the
                      backend reads the order.
                    </p>
                    <div className="code-evidence">
                      <div className="mini-code">
                        <div className="mini-code-head mono">
                          src / tools / lookup-order.ts
                        </div>
                        <pre>
                          async function lookupOrder(id) &#123;
                          <span className="code-highlight">
                            {" "}
                            return db.order.findUnique(&#123; id &#125;);
                          </span>
                          &#125;
                        </pre>
                      </div>
                      <div className="next-action">
                        <h3>A focused change</h3>
                        <p>
                          Use the authenticated customer&apos;s identity in the
                          query. Then check that their order works and another
                          customer&apos;s order is denied.
                        </p>
                      </div>
                    </div>
                    <div className="workspace-bottom">
                      <span>
                        Evidence: source inspection
                        <br />
                        Deployment behavior not yet checked
                      </span>
                      <button
                        className="button"
                        onClick={() => modal.current?.showModal()}
                      >
                        Review the fix skill
                      </button>
                    </div>
                  </section>
                  <section
                    className="workspace-panel"
                    id="view-project"
                    role="tabpanel"
                    aria-labelledby="tab-project"
                    hidden={view !== "project"}
                  >
                    <div className="workspace-panel-top">
                      <span className="workspace-kicker">APP CONTEXT</span>
                      <span className="label green">Confirmed by you</span>
                    </div>
                    <h2>
                      A customer support agent,
                      <br />
                      connected to order data.
                    </h2>
                    <p className="summary">
                      The browser sends a message to your backend. A model can
                      request an order lookup, and the backend runs the tool.
                    </p>
                    <div
                      className="small-flow"
                      aria-label="Illustrative app flow"
                    >
                      <span>Customer</span>
                      <i aria-hidden="true">→</i>
                      <span>Your API</span>
                      <i aria-hidden="true">→</i>
                      <span>Agent tools</span>
                      <i aria-hidden="true">→</i>
                      <span>Order data</span>
                    </div>
                    <div className="context-excerpt">
                      “Customer accounts only. Staff use a separate admin app.”
                      <br />
                      <span className="muted">
                        Context provided by the builder, not a runtime test.
                      </span>
                    </div>
                    <div className="workspace-bottom">
                      <span>Source + your operational context</span>
                      <a className="button" href="#understand">
                        See the conversation
                      </a>
                    </div>
                  </section>
                  <section
                    className="workspace-panel"
                    id="view-fixes"
                    role="tabpanel"
                    aria-labelledby="tab-fixes"
                    hidden={view !== "fixes"}
                  >
                    <div className="workspace-panel-top">
                      <span className="workspace-kicker">
                        RECOMMENDED IMPROVEMENT
                      </span>
                      <span className="label outline">
                        Ready for your editor
                      </span>
                    </div>
                    <h2>
                      One finding.
                      <br />A change you can review.
                    </h2>
                    <p className="summary">
                      The fix skill carries the file, relevant context, proposed
                      change, and verification steps into your coding assistant.
                    </p>
                    <ol className="hero-steps">
                      <li>
                        Read the authenticated customer identity on the server.
                      </li>
                      <li>Constrain the order query to that customer.</li>
                      <li>Check owner access and cross-account denial.</li>
                    </ol>
                    <div className="workspace-bottom">
                      <span>You review and apply the change.</span>
                      <button
                        className="button"
                        onClick={() => modal.current?.showModal()}
                      >
                        Preview the fix skill
                      </button>
                    </div>
                  </section>
                  <section
                    className="workspace-panel"
                    id="view-history"
                    role="tabpanel"
                    aria-labelledby="tab-history"
                    hidden={view !== "history"}
                  >
                    <div className="workspace-panel-top">
                      <span className="workspace-kicker">
                        IMPROVEMENT HISTORY
                      </span>
                      <span className="label outline">
                        Illustrative comparison
                      </span>
                    </div>
                    <h2>
                      See what changed.
                      <br />
                      Keep what remains visible.
                    </h2>
                    <div className="hero-history">
                      <div className="hero-history-row">
                        <span className="mono">a1b2c3d</span>
                        <span>Order ownership check missing</span>
                        <span className="label amber">Gap in source</span>
                      </div>
                      <div className="hero-history-row">
                        <span className="mono">e4f5a6b</span>
                        <span>Customer ownership filter added</span>
                        <span className="label green">Addressed in source</span>
                      </div>
                      <div className="hero-history-row">
                        <span>Runtime</span>
                        <span>Deployed access behavior</span>
                        <span className="label outline">Not tested</span>
                      </div>
                    </div>
                    <div className="workspace-bottom">
                      <span>
                        Source changes and test evidence stay separate.
                      </span>
                      <a className="button" href="#evidence">
                        Explore the comparison
                      </a>
                    </div>
                  </section>
                </div>
              </div>
            </div>
            <div className="hero-proof-strip">
              <span>
                <i className="tiny-check" aria-hidden="true">
                  ✓
                </i>
                Grounded in your project
              </span>
              <span>
                <i className="tiny-check" aria-hidden="true">
                  ✓
                </i>
                Focused on useful fixes
              </span>
              <span>
                <i className="tiny-check" aria-hidden="true">
                  ✓
                </i>
                Changes stay under your control
              </span>
            </div>
          </div>
        </section>

        <section className="chapter understand" id="understand">
          <div className="wrap chapter-grid">
            <div className="reveal">
              <p className="eyebrow">Understand the whole picture</p>
              <h2 className="chapter-title">
                Your code is the start.
                <br />
                Your context completes it.
              </h2>
              <p className="chapter-copy">
                Lumo reads your repository and builds a picture of how the app
                works. A short conversation fills in the details the code cannot
                tell us.
              </p>
              <ul className="context-checklist">
                <li>
                  <span aria-hidden="true">✓</span>Who uses the app
                </li>
                <li>
                  <span aria-hidden="true">✓</span>What the agent can do
                </li>
                <li>
                  <span aria-hidden="true">✓</span>Where sensitive data goes
                </li>
              </ul>
            </div>
            <div
              className="conversation reveal"
              aria-label="Illustrative app understanding conversation"
            >
              <div className="conversation-top">
                <span>Understanding your app</span>
                <span className="demo-label">Illustrative conversation</span>
              </div>
              <div className="conversation-body">
                <div className="speaker">
                  <span className="mini-mark" aria-hidden="true"></span>Lumo
                </div>
                <p className="conversation-text">
                  Your support agent reads order details through the backend.
                  The chat route uses a signed-in identity, and the lookup tool
                  receives an order ID.
                </p>
                <div className="source-chips">
                  <span>api/chat/route.ts</span>
                  <span>tools/lookup-order.ts</span>
                </div>
                <p className="conversation-text">
                  Is this used by customers, your internal support team, or
                  both?
                </p>
                <div className="user-bubble">
                  <div className="speaker">You</div>
                  <p id="context-answer">{context}</p>
                </div>
                <div className="speaker">
                  <span className="mini-mark" aria-hidden="true"></span>Lumo
                </div>
                <p className="conversation-text" id="context-response">
                  Got it. I’ll assess whether customer requests stay within
                  their own orders, and flag anything I can’t establish from the
                  source.
                </p>
                <form
                  className="context-edit"
                  id="context-edit"
                  hidden={!editing}
                  onSubmit={saveContext}
                >
                  <label className="sr-only" htmlFor="context-input">
                    Correct the illustrative app context
                  </label>
                  <textarea
                    name="context"
                    required
                    maxLength={500}
                    id="context-input"
                    defaultValue={
                      "Customer accounts only. Staff use a separate admin app."
                    }
                  />
                  <button type="submit" className="button secondary">
                    Update the example
                  </button>
                </form>
              </div>
              <div className="conversation-footer">
                <button
                  className="button"
                  disabled={confirmed}
                  onClick={() => setConfirmed(true)}
                  id="confirm-context"
                >
                  {confirmed ? "Context confirmed" : "That sounds right"}
                </button>
                <button
                  className="text-button"
                  id="edit-context"
                  onClick={() => setEditing(!editing)}
                >
                  Add context
                </button>
                <span
                  className="inline-status"
                  id="context-status"
                  aria-live="polite"
                >
                  {confirmed
                    ? "Example confirmed. Runtime behavior is still unverified."
                    : "You confirm the picture before it shapes the assessment."}
                </span>
              </div>
            </div>
          </div>
        </section>

        <section className="prioritize" id="priorities">
          <div className="wrap">
            <div className="priority-heading reveal">
              <div>
                <p className="eyebrow">A clear place to start</p>
                <h2 className="chapter-title">
                  Go straight to the
                  <br />
                  fixes that matter.
                </h2>
              </div>
              <p>
                See the consequence, the evidence, and the next action. Keep
                serious gaps visible, alongside controls that already work and
                things still unknown.
              </p>
            </div>
            <div
              className="priority-board reveal"
              aria-label="Illustrative prioritized assessment"
            >
              <article className="priority-row">
                <span className="priority-category">
                  Access &amp; permissions
                </span>
                <div className="priority-content">
                  <h3>Scope the order lookup to its owner.</h3>
                  <p>
                    The reviewed backend query accepts an order ID without using
                    the signed-in customer identity. Restrict it at the data
                    access boundary.
                  </p>
                  <details className="priority-more">
                    <summary>See the evidence</summary>
                    <div className="detail">
                      In this illustrative example, <code>lookup-order.ts</code>{" "}
                      reads the order by ID. The customer context is available
                      in the chat handler but is not passed into that query. The
                      deployment&apos;s additional controls remain unverified.
                    </div>
                  </details>
                </div>
                <span className="priority-state urgent">Fix first</span>
              </article>
              <article className="priority-row">
                <span className="priority-category">Credentials</span>
                <div className="priority-content">
                  <h3>The model key stays on the server.</h3>
                  <p>
                    The inspected request path calls the model from the backend.
                    Preserve that boundary as you add features.
                  </p>
                </div>
                <span className="priority-state">Supported by source</span>
              </article>
              <article className="priority-row">
                <span className="priority-category">Usage &amp; costs</span>
                <div className="priority-content">
                  <h3>Confirm the deployed spending limit.</h3>
                  <p>
                    A retry limit exists in code. The provider&apos;s production
                    budget is outside this repository, so it stays on the
                    checklist.
                  </p>
                </div>
                <span className="priority-state unknown">
                  Needs verification
                </span>
              </article>
            </div>
            <div className="priority-footnote">
              <span>Illustrative findings from a fictional project.</span>
              <span>A useful next step, with the evidence behind it.</span>
            </div>
          </div>
        </section>

        <section className="chapter fix" id="fix">
          <div className="wrap chapter-grid">
            <div
              className="patch reveal"
              aria-label="Illustrative source improvement"
            >
              <div className="patch-head">
                <strong>Keep customer data scoped</strong>
                <span className="demo-label">Proposed change</span>
              </div>
              <div className="patch-file mono">src/tools/lookup-order.ts</div>
              <div
                className="patch-code"
                aria-label="Illustrative code difference"
              >
                <span className="line neutral">
                  {"  // Look up an order for this customer"}
                </span>
                <span className="line removed">
                  − return db.order.findUnique(&#123;
                </span>
                <span className="line removed">
                  − where: &#123; id: orderId &#125;
                </span>
                <span className="line removed">− &#125;);</span>
                <span className="line">&nbsp;</span>
                <span className="line added">
                  + return db.order.findFirst(&#123;
                </span>
                <span className="line added">+ where: &#123;</span>
                <span className="line added">+ id: orderId,</span>
                <span className="line added">
                  + customerId: session.user.id
                </span>
                <span className="line added">+ &#125;</span>
                <span className="line added">+ &#125;);</span>
              </div>
              <div className="patch-review">
                <span className="patch-review-icon" aria-hidden="true">
                  ✓
                </span>
                <div>
                  <strong>Review the change. Check the boundary.</strong>
                  <p>
                    Your customer&apos;s order should work. A request for
                    another customer&apos;s order should be denied.
                  </p>
                </div>
              </div>
            </div>
            <div className="reveal">
              <p className="eyebrow">From finding to improvement</p>
              <h2 className="chapter-title">
                A next step you
                <br />
                can actually take.
              </h2>
              <p className="chapter-copy">
                Take a focused fix skill into your coding assistant. It carries
                the finding, app context, proposed change, and checks—so you can
                get on with the work.
              </p>
              <div className="fix-actions">
                <button
                  className="button"
                  onClick={() => modal.current?.showModal()}
                >
                  Preview the fix skill
                </button>
                <span className="label outline">
                  You review before applying
                </span>
              </div>
              <details className="why" id="why-this-matters">
                <summary>Why this matters</summary>
                <p>
                  Signing in identifies the caller. It does not establish which
                  records they may read. The ownership rule belongs where the
                  app performs the lookup, so every caller goes through the same
                  boundary.
                </p>
              </details>
            </div>
          </div>
        </section>

        <section className="evidence" id="evidence">
          <div className="wrap">
            <div className="evidence-intro reveal">
              <p className="eyebrow">Progress with a record</p>
              <h2 className="chapter-title">
                See what changed.
                <br />
                Know what still needs checking.
              </h2>
              <p className="chapter-copy">
                Push the improvement and reassess. Lumo keeps the
                before-and-after evidence tied to your code, without turning
                assumptions into a clean bill of health.
              </p>
            </div>
            <p className="evidence-demo-label">Illustrative reassessment</p>
            <div className="comparison reveal">
              <article className="revision">
                <div className="revision-head">
                  <strong>Before the change</strong>
                  <code>a1b2c3d</code>
                </div>
                <span className="label amber">Gap in source</span>
                <h3>
                  Order lookup uses
                  <br />
                  the supplied ID.
                </h3>
                <p>
                  The reviewed query does not constrain the result to the
                  authenticated customer.
                </p>
                <div className="revision-bottom">
                  <span>Recommended action</span>
                  <strong>Add the owner check</strong>
                </div>
              </article>
              <article className="revision after">
                <div className="revision-head">
                  <strong>After reassessment</strong>
                  <code>e4f5a6b</code>
                </div>
                <span className="label green">Addressed in source</span>
                <h3>
                  The query includes
                  <br />
                  customer ownership.
                </h3>
                <p>
                  The updated path applies the customer filter. Deployed
                  permissions and behavior still need runtime evidence.
                </p>
                <div className="revision-bottom">
                  <span>Runtime checks</span>
                  <strong>Not run</strong>
                </div>
              </article>
            </div>
            <div className="evidence-note">
              <svg
                width="14"
                height="14"
                viewBox="0 0 16 16"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.2"
                aria-hidden="true"
              >
                <circle cx="8" cy="8" r="6" />
                <path d="M8 7v4M8 4.5v.5" />
              </svg>
              <span>
                Source inspection, builder-confirmed context, and executed tests
                remain separate evidence. The result is specific to the behavior
                reviewed.
              </span>
            </div>
          </div>
        </section>

        <section className="control" id="control">
          <div className="wrap">
            <div className="control-layout reveal">
              <div>
                <p className="eyebrow">Built around your decisions</p>
                <h2 className="chapter-title">
                  Your product.
                  <br />
                  Your permissions.
                  <br />
                  Your call.
                </h2>
              </div>
              <div className="control-list">
                <div>
                  <span className="control-symbol" aria-hidden="true">
                    ⌘
                  </span>
                  <h3>Choose the repositories</h3>
                  <p>
                    Start with selected GitHub repositories and read-only source
                    access.
                  </p>
                </div>
                <div>
                  <span className="control-symbol" aria-hidden="true">
                    ↗
                  </span>
                  <h3>Review every change</h3>
                  <p>
                    Use your existing editor and review workflow. You decide
                    what gets applied.
                  </p>
                </div>
                <div>
                  <span className="control-symbol" aria-hidden="true">
                    ◎
                  </span>
                  <h3>Keep the context visible</h3>
                  <p>
                    See what came from source, what you confirmed, and what
                    remains unknown.
                  </p>
                </div>
                <div>
                  <span className="control-symbol" aria-hidden="true">
                    ≋
                  </span>
                  <h3>Understand as you go</h3>
                  <p>
                    Short explanations make the next decision easier. Go deeper
                    only when you need to.
                  </p>
                </div>
              </div>
            </div>
            <div className="roadmap-line">
              <span>
                <span className="planned">Planned</span>More ways to keep
                improving
              </span>
              <strong>
                Runtime security checks &nbsp;·&nbsp; Continuous dependency
                maintenance in CI
              </strong>
            </div>
          </div>
        </section>

        <section className="closing">
          <div className="wrap">
            <div className="closing-content reveal">
              <div>
                <h2>
                  Build your product.
                  <br />
                  Keep closing the gaps.
                </h2>
                <p>
                  Bring your app or agent. Start with the next improvement that
                  makes a difference.
                </p>
              </div>
              <div className="closing-actions">
                <a className="button lime" href="/workspace">
                  Connect your repo
                </a>
                <span>Your GitHub project is the starting point.</span>
              </div>
            </div>
            <footer className="site-footer">
              <a className="brand" href="#top">
                <span className="brand-mark" aria-hidden="true"></span>lumo
              </a>
              <p>Security that keeps up with what you build.</p>
              <nav aria-label="Footer">
                <a href="#understand">Platform</a>
                <a href="/dashboard">Dashboard</a>
                <a href="/skills">Skills</a>
                <a href="/learn">Learn</a>
              </nav>
            </footer>
          </div>
        </section>
      </main>

      <dialog ref={modal} id="skill-dialog" aria-labelledby="skill-title">
        <div className="dialog-head">
          <strong>Illustrative fix skill</strong>
          <button
            className="dialog-close"
            onClick={() => modal.current?.close()}
            aria-label="Close fix skill preview"
          >
            ×
          </button>
        </div>
        <div className="dialog-body">
          <h2 id="skill-title">
            A focused handoff
            <br />
            to your coding assistant.
          </h2>
          <p>
            The actual skill would use evidence from the selected project. This
            example shows the scope and checks it carries.
          </p>
          <label className="sr-only" htmlFor="skill-text">
            Illustrative fix instructions
          </label>
          <textarea
            ref={brief}
            id="skill-text"
            readOnly
            defaultValue={
              "Illustrative task — fictional support-agent project\n\nScope: src/tools/lookup-order.ts and its caller.\n\nThe order lookup currently uses an order ID without applying the authenticated customer's identity. Trace the caller and existing authorization controls first.\n\nPropose the smallest change that restricts this lookup to the authenticated customer's own order. Preserve the existing intended behavior. Show the proposed change for review.\n\nUse synthetic test accounts and records. Check that the owner can read their order and a different customer cannot. Report checks actually run separately from checks still proposed. Do not claim deployment verification from source inspection alone."
            }
          />
          <div className="dialog-actions">
            <button className="button" onClick={copy} id="copy-skill">
              Copy example
            </button>
            <span id="copy-status" aria-live="polite">
              {status}
            </span>
          </div>
        </div>
      </dialog>
    </div>
  );
}
