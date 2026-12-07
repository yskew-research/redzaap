/**
 * A finding presented the way it appears in a RedZaap report: the actual
 * HTTP exchange with numbered marks, and engineer annotations in the margin.
 * Example data.
 */
export default function Evidence() {
  return (
    <figure className="evidence" aria-label="Example finding with annotated evidence">
      <div className="ev-head">
        <span className="ev-id">RZ-0142</span>
        <span className="ev-title">Cross-tenant invoice access leads to account takeover</span>
        <span className="ev-sev">Critical</span>
      </div>
      <dl className="ev-meta">
        <div><dt>Asset</dt><dd>api.example.com</dd></div>
        <div><dt>Exploited</dt><dd>exploit agent 0x2f</dd></div>
        <div><dt>Reproduced</dt><dd>3 / 3, clean state</dd></div>
        <div><dt>Signed off</dt><dd>engagement engineer</dd></div>
      </dl>
      <div className="ev-body">
        <pre className="ev-code">
          <code>
            <span className="c-dim">{'// request, as tenant B'}</span>{'\n'}
            <span className="c-key">GET</span> /v2/invoices/<mark data-n="2">8812</mark> HTTP/1.1{'\n'}
            Host: api.example.com{'\n'}
            Authorization: Bearer <mark data-n="1">eyJhbGciOi…[tenant-B]</mark>{'\n'}
            {'\n'}
            <span className="c-dim">{'// response'}</span>{'\n'}
            HTTP/1.1 <span className="c-ok">200 OK</span>{'\n'}
            {'{'}{'\n'}
            {'  '}&quot;tenant&quot;: <mark data-n="2">&quot;A&quot;</mark>,{'\n'}
            {'  '}&quot;owner&quot;: &quot;ops@example.com&quot;,{'\n'}
            {'  '}&quot;reset_token&quot;: <mark data-n="3">&quot;f3c9…e1&quot;</mark>{'\n'}
            {'}'}
          </code>
        </pre>
        <ol className="ev-notes">
          <li><b>1</b><p>Signed in as <strong>tenant B</strong>, a low-privilege user.</p></li>
          <li><b>2</b><p>The API returns <strong>tenant A’s</strong> invoice. The lookup trusts the ID and never checks the caller’s tenant.</p></li>
          <li><b>3</b><p>The invoice leaks the owner’s pending <strong>password reset token</strong>.</p></li>
          <li><b>4</b><p>Replaying the token gave a <strong>tenant A admin session</strong>. Chained by agent, confirmed by verifier.</p></li>
        </ol>
      </div>
      <div className="ev-foot">
        <div><span>Fix</span><code>WHERE id = :id AND tenant_id = :caller_tenant</code></div>
        <div><span>Retest</span><code>403 Forbidden · closed · in attestation letter</code></div>
      </div>
      <figcaption>Example finding. Real reports include every request, response and reproduction step.</figcaption>
    </figure>
  );
}
