import { footer } from '../content.js'
import Logo from './Logo.jsx'
import BugSquash from './BugSquash.jsx'
import './Footer.css'

// Cobalt: a ruled bar. The wordmark over its line, the links. No social accounts are linked.
// Status is text with one icon, never a coloured dot.
export default function Footer() {
  return (
    <footer className="footer-wrap">
      <div className="footer container">
        <div className="footer-top">
          <div className="footer-brand">
            <Logo size={34} />
            <div>
              <strong>Lambda</strong>
              <span>{footer.tagline}</span>
            </div>
          </div>
          <p className="status-ok">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M20 6 9 17l-5-5" /></svg>
            {footer.status}
          </p>
        </div>
        <BugSquash />
        <div className="footer-bottom">
          <small>{footer.copyright}</small>
          <nav className="footer-links" aria-label="Footer">
            {footer.links.map((l) => <a key={l} href="#" className="link">{l}</a>)}
          </nav>
        </div>
      </div>
    </footer>
  )
}
