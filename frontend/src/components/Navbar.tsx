import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Home, Layers, MessageCircle, Menu as MenuIcon } from 'lucide-react';
import './Navbar.css';

const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => {
      if (location.pathname === '/library') {
        const catalogEl = document.getElementById('archive-catalog');
        if (catalogEl) {
          setScrolled(catalogEl.getBoundingClientRect().top <= 80);
          return;
        }
      }
      setScrolled(window.scrollY > 50);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [location.pathname]);

  const handleHashNav = (e: React.MouseEvent<HTMLAnchorElement>, hash: string) => {
    e.preventDefault();
    setMenuOpen(false);

    if (location.pathname !== '/') {
      navigate('/');
      setTimeout(() => {
        const element = document.querySelector(hash);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth' });
        }
      }, 100);
    } else {
      const element = document.querySelector(hash);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  return (
    <>
      <header className={`navbar ${scrolled ? 'scrolled glass-panel' : ''}`}>
        <div className="nav-content">
          <div className="nav-left">
            <button className="menu-btn" onClick={() => setMenuOpen(true)}>
              <span className="menu-text">MENU</span>
            </button>
          </div>

          <div className="nav-center">
            <Link to="/" className="logo-link">
              <img src="/logo.png" alt="YVD Logo" className={`logo-img ${scrolled ? 'scaled' : ''}`} />
            </Link>
          </div>

          <div className="nav-right">
            <a href="#contact" className="contact-link" onClick={(e) => handleHashNav(e, '#contact')}>Contact</a>
          </div>
        </div>
      </header>

      {/* Full Screen Overlay Menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            className="menu-overlay"
            initial={{ opacity: 0, y: '-100%' }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: '-100%' }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="menu-header">
              <button className="close-btn tech-btn" onClick={() => setMenuOpen(false)}>
                CLOSE
              </button>
            </div>
            <div className="menu-links">
              <Link to="/" onClick={() => setMenuOpen(false)}>Home</Link>
              <Link to="/custom-sofas-bangalore" onClick={() => setMenuOpen(false)}>Custom Sofas Bangalore</Link>
              <Link to="/sofa-repair-bangalore" onClick={() => setMenuOpen(false)}>Sofa Repair Bangalore</Link>
              <Link to="/guides" onClick={() => setMenuOpen(false)}>Sofa Guides</Link>
              <a href="#portfolio" onClick={(e) => handleHashNav(e, '#portfolio')}>Portfolio</a>
              <Link to="/library" onClick={() => setMenuOpen(false)} className="menu-highlight">Detailed Library</Link>
            </div>
            <div className="menu-footer">
              <p>Yadhu Associates &bull; Custom Sofas &amp; Furniture &copy; {new Date().getFullYear()}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile-Only Floating Glassmorphic Bottom Dock */}
      <motion.nav
        className="mobile-floating-dock"
        aria-label="Mobile quick navigation"
        initial={{ y: 80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.3, type: 'spring', stiffness: 260, damping: 24 }}
      >
        <motion.button
          whileTap={{ scale: 0.88 }}
          className={`dock-item ${location.pathname === '/' ? 'active' : ''}`}
          onClick={() => {
            setMenuOpen(false);
            if (location.pathname !== '/') navigate('/');
            else window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        >
          <Home size={18} />
          <span>Home</span>
        </motion.button>

        <motion.button
          whileTap={{ scale: 0.88 }}
          className={`dock-item ${location.pathname === '/library' ? 'active' : ''}`}
          onClick={() => {
            setMenuOpen(false);
            navigate('/library');
          }}
        >
          <Layers size={18} />
          <span>Gallery</span>
        </motion.button>

        <motion.a
          whileTap={{ scale: 0.88 }}
          href="#contact"
          className="dock-item"
          onClick={(e) => handleHashNav(e, '#contact')}
        >
          <MessageCircle size={18} />
          <span>Contact</span>
        </motion.a>

        <motion.button
          whileTap={{ scale: 0.88 }}
          className="dock-item"
          onClick={() => setMenuOpen(true)}
        >
          <MenuIcon size={18} />
          <span>Menu</span>
        </motion.button>
      </motion.nav>
    </>
  );
};

export default Navbar;
