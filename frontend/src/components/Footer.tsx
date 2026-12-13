import { Link } from 'react-router-dom';
import { Phone } from 'lucide-react';
import { GmailLogo, GoogleMapsLogo, InstagramLogo, WhatsAppLogo } from './BrandLogos';
import './Footer.css';

const Footer = () => {
  return (
    <footer className="footer" id="contact">
      <div className="footer-ribbon" aria-hidden="true">
        <span>YADHU ASSOCIATES &bull; CUSTOM SOFAS &amp; FURNITURE &bull; YADHUASSOCIATES.IN</span>
      </div>

      <div className="footer-container">
        {/* Massive Typographic Hero CTA */}
        <div className="footer-cta">
          <h2>DESIGN YOUR</h2>
          <h2 className="text-gold">LEGACY.</h2>
        </div>

        {/* 3-Column Grid for Details */}
        <div className="footer-details-grid">
          <div className="detail-column">
            <h4>Location</h4>
            <address style={{ fontStyle: 'normal' }}>
              <p>
                5th Cross, HAL 3rd Stage,<br />
                Muniswamappa Layout, B.D.A. Main Road,<br />
                HAL Bangalore - 560017
              </p>
            </address>
            <a
              href="https://maps.app.goo.gl/mnNTbzo2WU719QyQ7"
              className="gold-link footer-map-link"
              target="_blank"
              rel="noopener noreferrer"
            >
              <GoogleMapsLogo size={15} /> View on Maps
            </a>
          </div>

          <div className="detail-column">
            <h4>Contact</h4>
            <p>Inquiries &amp; Appointments</p>
            <div className="footer-pills">
              <a href="tel:+919341133441" className="card-pill">
                <Phone size={15} />
                <span>+91 9341133441</span>
              </a>
              <a
                href="https://wa.me/919341133441"
                target="_blank"
                rel="noopener noreferrer"
                className="card-pill"
              >
                <WhatsAppLogo size={16} />
                <span>WhatsApp: +91 9341133441</span>
              </a>
              <a
                href="https://www.instagram.com/yadhu_associates/"
                target="_blank"
                rel="noopener noreferrer"
                className="card-pill"
              >
                <InstagramLogo size={16} />
                <span>Instagram: @yadhu_associates</span>
              </a>
              <a href="mailto:shashi.pavatheril@gmail.com" className="card-pill">
                <GmailLogo size={16} />
                <span>shashi.pavatheril@gmail.com</span>
              </a>
            </div>
          </div>

          <div className="detail-column">
            <h4>Hours &amp; Registration</h4>
            <p>Mon - Sat: 9:00 AM – 7:00 PM</p>
            <p className="text-gold">Sun: Closed</p>
            <p className="footer-gstin">GSTIN: 29AWIPC1094N1Z5</p>
          </div>
        </div>
      </div>

      {/* Absolute Anchored Bottom Bar */}
      <div className="footer-bottom-bar">
        <div className="footer-brand-logo">
          <img src="/logo.png" alt="Yadhu Associates Logo" className="footer-logo-img" />
          <span><strong>YADHU ASSOCIATES</strong> &bull; Custom Sofas &amp; Sofa Repair Bangalore</span>
        </div>
        <nav aria-label="Footer navigation" className="footer-nav-links">
          <Link to="/">Home</Link>
          <Link to="/custom-sofas-bangalore">Custom Sofas Bangalore</Link>
          <Link to="/sofa-repair-bangalore">Sofa Repair Bangalore</Link>
          <Link to="/guides">Sofa Guides</Link>
          <Link to="/library">Sofa Gallery</Link>
          <a href="/#faq">FAQ</a>
        </nav>
        <div className="footer-copyright">
          &copy; {new Date().getFullYear()} 100% Bespoke Manufacturing. All Rights Reserved.
        </div>
      </div>
    </footer>
  );
};

export default Footer;
