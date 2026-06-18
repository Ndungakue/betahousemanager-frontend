import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { 
  Building2, Users, ShieldCheck, CreditCard, Wrench, 
  CheckCircle2, ArrowRight, Star, Mail, MapPin, Phone,
  Menu, X, ShieldAlert, BarChart3, Cloud
} from 'lucide-react';
import { useState, useEffect } from 'react';
import './LandingPage.css';

export default function LandingPage() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const fadeIn = {
    initial: { opacity: 0, y: 20 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true },
    transition: { duration: 0.6 }
  };

  const staggerContainer = {
    initial: { opacity: 0 },
    whileInView: { opacity: 1 },
    viewport: { once: true },
    transition: { staggerChildren: 0.2 }
  };

  return (
    <div className="landing-wrapper">
      {/* ─── NAVBAR ─── */}
      <nav className={`landing-nav ${isScrolled ? 'scrolled' : ''}`}>
        <div className="container landing-nav-container">
          <Link to="/" className="landing-logo">
            <img src="/logo.png" alt="PropManager" className="logo-img" />
            <span>PROPMANAGER</span>
          </Link>

          <div className="nav-links desktop-only">
            <a href="#features">Features</a>
            <a href="#how-it-works">How It Works</a>
            <a href="#properties">Properties</a>
            <a href="#trust">Trust</a>
          </div>

          <div className="nav-actions desktop-only">
            <Link to="/login" className="btn-login">Login</Link>
            <Link to="/register" className="btn btn-primary btn-get-started">Get Started</Link>
          </div>

          <button className="mobile-menu-toggle" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
            {mobileMenuOpen ? <X /> : <Menu />}
          </button>
        </div>

        {/* Mobile Menu Overlay */}
        {mobileMenuOpen && (
          <div className="mobile-menu">
            <a href="#features" onClick={() => setMobileMenuOpen(false)}>Features</a>
            <a href="#how-it-works" onClick={() => setMobileMenuOpen(false)}>How It Works</a>
            <a href="#properties" onClick={() => setMobileMenuOpen(false)}>Properties</a>
            <Link to="/login" onClick={() => setMobileMenuOpen(false)}>Login</Link>
            <Link to="/register" className="btn btn-primary" onClick={() => setMobileMenuOpen(false)}>Get Started</Link>
          </div>
        )}
      </nav>

      {/* ─── HERO SECTION ─── */}
      <section className="hero">
        <div className="hero-overlay"></div>
        <div className="container hero-content">
          <motion.div 
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            className="hero-text"
          >
            <span className="badge-promo">The All-in-One Real Estate Platform</span>
            <h1>Manage Properties, Tenants & Rent Payments <span className="text-gradient">Smarter.</span></h1>
            <p>A smart property management platform that helps landlords manage properties, tenants manage rentals, and admins oversee the platform securely.</p>
            <div className="hero-btns">
              <Link to="/register" className="btn btn-primary btn-lg">
                Get Started Now <ArrowRight size={18} />
              </Link>
              <Link to="/login" className="btn btn-secondary btn-lg">Login to Portal</Link>
            </div>
            <div className="hero-stats">
              <div className="stat-item">
                <span className="stat-val">500+</span>
                <span className="stat-lab">Properties Managed</span>
              </div>
              <div className="stat-item">
                <span className="stat-val">1.2k+</span>
                <span className="stat-lab">Active Tenants</span>
              </div>
              <div className="stat-item">
                <span className="stat-val">99.9%</span>
                <span className="stat-lab">Uptime Guarantee</span>
              </div>
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1 }}
            className="hero-visual"
          >
            <div className="dashboard-mockup">
              <img src="/hero-bg.png" alt="PropManager Dashboard" />
              <div className="mockup-float card-float-1">
                <CheckCircle2 size={16} color="#10b981" />
                <span>Rent Paid Successfully</span>
              </div>
              <div className="mockup-float card-float-2">
                <Users size={16} color="#3570f8" />
                <span>+12 New Tenants</span>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ─── ROLE-BASED FEATURES ─── */}
      <section id="features" className="features-section">
        <div className="container">
          <motion.div {...fadeIn} className="section-header text-center">
            <h2 className="section-title">One Platform, Three Dedicated Experiences</h2>
            <p className="section-subtitle">Tailored features for every stakeholder in the property ecosystem.</p>
          </motion.div>

          <motion.div 
            variants={staggerContainer}
            initial="initial"
            whileInView="whileInView"
            viewport={{ once: true }}
            className="feature-grid"
          >
            {/* Tenant Card */}
            <motion.div variants={fadeIn} className="feature-card tenant-card">
              <div className="card-icon-wrap"><Users /></div>
              <h3>For Tenants</h3>
              <ul className="feature-list">
                <li><CheckCircle2 size={16} /> Pay rent online securely</li>
                <li><CheckCircle2 size={16} /> Submit maintenance requests</li>
                <li><CheckCircle2 size={16} /> View digital lease details</li>
                <li><CheckCircle2 size={16} /> Direct chat with landlord</li>
              </ul>
              <Link to="/register" className="card-cta">Start Renting <ArrowRight size={14} /></Link>
            </motion.div>

            {/* Landlord Card */}
            <motion.div variants={fadeIn} className="feature-card landlord-card highlighted">
              <div className="card-icon-wrap"><Building2 /></div>
              <h3>For Landlords</h3>
              <ul className="feature-list">
                <li><CheckCircle2 size={16} /> Global property management</li>
                <li><CheckCircle2 size={16} /> Automated rent tracking</li>
                <li><CheckCircle2 size={16} /> In-depth tenant screening</li>
                <li><CheckCircle2 size={16} /> Real-time property analytics</li>
              </ul>
              <Link to="/register" className="btn btn-white btn-sm mt-auto">Manage Property</Link>
            </motion.div>

            {/* Admin Card */}
            <motion.div variants={fadeIn} className="feature-card admin-card">
              <div className="card-icon-wrap"><ShieldCheck /></div>
              <h3>For Administrators</h3>
              <ul className="feature-list">
                <li><CheckCircle2 size={16} /> Verify landlord identities</li>
                <li><CheckCircle2 size={16} /> Monitor platform health</li>
                <li><CheckCircle2 size={16} /> Advanced user management</li>
                <li><CheckCircle2 size={16} /> Security control dashboard</li>
              </ul>
              <Link to="/register" className="card-cta">Oversee Platform <ArrowRight size={14} /></Link>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* ─── WHY CHOOSE US ─── */}
      <section className="why-choose-us">
        <div className="container grid-2">
          <motion.div {...fadeIn} className="why-content">
            <h2 className="section-title">Why Professionals Trust PropManager</h2>
            <div className="why-grid">
              <div className="why-item">
                <ShieldCheck className="why-icon" />
                <div>
                  <h4>Secure Platform</h4>
                  <p>Bank-level encryption for all transactions and sensitive documents.</p>
                </div>
              </div>
              <div className="why-item">
                <BarChart3 className="why-icon" />
                <div>
                  <h4>Smart Automation</h4>
                  <p>Say goodbye to manual tracking with automated invoices and receipts.</p>
                </div>
              </div>
              <div className="why-item">
                <Cloud className="why-icon" />
                <div>
                  <h4>Cloud-Based Access</h4>
                  <p>Manage your portfolio from anywhere in the world, on any device.</p>
                </div>
              </div>
              <div className="why-item">
                <ShieldAlert className="why-icon" />
                <div>
                  <h4>Fraud Prevention</h4>
                  <p>Advanced AI to detect and prevent fraudulent activities and payments.</p>
                </div>
              </div>
            </div>
          </motion.div>
          <motion.div {...fadeIn} className="why-visual">
            <div className="why-visual-blob"></div>
            <img src="/prop-2.png" alt="Secure Management" className="why-img" />
          </motion.div>
        </div>
      </section>

      {/* ─── PROPERTY PREVIEW ─── */}
      <section id="properties" className="property-preview">
        <div className="container">
          <motion.div {...fadeIn} className="section-header flex justify-between items-end">
            <div>
              <h2 className="section-title">Premium Listings</h2>
              <p className="section-subtitle">Explore some of our recently listed verified properties.</p>
            </div>
            <Link to="/register" className="btn btn-ghost desktop-only">View All Properties →</Link>
          </motion.div>

          <div className="property-grid">
            {[
              { id: 1, img: '/prop-1.png', title: 'Modern Studio Apartment', loc: 'Downtown, Douala', price: '250,000', status: 'Available' },
              { id: 2, img: '/prop-2.png', title: 'Luxury Garden Villa', loc: 'Bastos, Yaoundé', price: '1,200,000', status: 'Available' },
              { id: 3, img: '/hero-bg.png', title: 'Executive Penthouse', loc: 'Akwa, Douala', price: '450,000', status: 'Occupied' },
            ].map(prop => (
              <motion.div key={prop.id} {...fadeIn} className="prop-card">
                <div className="prop-img">
                  <img src={prop.img} alt={prop.title} />
                  <span className={`prop-badge ${prop.status === 'Available' ? 'bg-emerald' : 'bg-muted'}`}>{prop.status}</span>
                </div>
                <div className="prop-body">
                  <div className="prop-loc"><MapPin size={12} /> {prop.loc}</div>
                  <h4 className="prop-title">{prop.title}</h4>
                  <div className="prop-footer">
                    <span className="prop-price">XAF {prop.price} <small>/mo</small></span>
                    <Link to="/register" className="btn-view">View</Link>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── HOW IT WORKS ─── */}
      <section id="how-it-works" className="how-it-works">
        <div className="container">
          <motion.div {...fadeIn} className="section-header text-center">
            <h2 className="section-title">How It Works</h2>
            <p className="section-subtitle">Get started in minutes with our simple 4-step process.</p>
          </motion.div>

          <div className="steps-container">
            {[
              { num: '01', title: 'Create Account', desc: 'Sign up as a Tenant or Landlord with your basic details.' },
              { num: '02', title: 'Verify Identity', desc: 'Securely upload your KYC documents for platform verification.' },
              { num: '03', title: 'Add/Rent Property', desc: 'List your assets or find your next perfect home.' },
              { num: '04', title: 'Manage Online', desc: 'Handle leases, payments, and maintenance with ease.' },
            ].map((step, i) => (
              <motion.div key={i} {...fadeIn} className="step-card">
                <span className="step-num">{step.num}</span>
                <h4>{step.title}</h4>
                <p>{step.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── SECURITY & TRUST ─── */}
      <section id="trust" className="trust-section">
        <div className="container">
          <div className="trust-inner">
            <motion.div {...fadeIn} className="trust-content">
              <div className="trust-badge-icon"><ShieldCheck size={32} /></div>
              <h2>Built on a Foundation of Trust</h2>
              <p>Security isn't just a feature; it's our core principle. We implement rigorous verification and protection standards to ensure peace of mind for every user.</p>
              <div className="trust-grid">
                <div className="trust-mini-card">
                  <ShieldCheck className="text-emerald" />
                  <span>Landlord Verification</span>
                </div>
                <div className="trust-mini-card">
                  <CreditCard className="text-emerald" />
                  <span>Secure Escrow Payments</span>
                </div>
                <div className="trust-mini-card">
                  <Users className="text-emerald" />
                  <span>Tenant Background Checks</span>
                </div>
                <div className="trust-mini-card">
                  <ShieldAlert className="text-emerald" />
                  <span>End-to-End Encryption</span>
                </div>
              </div>
            </motion.div>
            <motion.div {...fadeIn} className="trust-badges">
              <div className="verified-badge-large">
                <div className="badge-ring"></div>
                <ShieldCheck size={64} />
                <span>SECURE & VERIFIED</span>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ─── TESTIMONIALS ─── */}
      <section className="testimonials">
        <div className="container">
          <motion.div {...fadeIn} className="section-header text-center">
            <h2 className="section-title">What Our Users Say</h2>
          </motion.div>

          <div className="testimonial-grid">
            {[
              { role: 'Landlord', name: 'Alain Ngoué', text: 'Managing 10 properties used to be a nightmare. With PropManager, I track everything in one dashboard. The verification system adds so much trust.', rating: 5 },
              { role: 'Tenant', name: 'Sarah Miller', text: 'The easiest rent payment experience I\'ve ever had. No more physical receipts or bank visits. Everything is digital and transparent.', rating: 5 },
              { role: 'Property Manager', name: 'John Doe', text: 'A game-changer for our agency. The maintenance tracking system alone saved us hours of coordination every week.', rating: 5 },
            ].map((t, i) => (
              <motion.div key={i} {...fadeIn} className="testimonial-card">
                <div className="stars">
                  {[...Array(t.rating)].map((_, i) => <Star key={i} size={14} fill="currentColor" />)}
                </div>
                <p>"{t.text}"</p>
                <div className="testimonial-user">
                  <div className="avatar-placeholder">{t.name[0]}</div>
                  <div>
                    <div className="name">{t.name}</div>
                    <div className="role">{t.role}</div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── CTA SECTION ─── */}
      <section className="cta-section">
        <div className="container">
          <motion.div {...fadeIn} className="cta-card">
            <div className="cta-bg-gradient"></div>
            <div className="cta-content">
              <h2>Start Managing Properties Smarter Today.</h2>
              <p>Join thousands of landlords and tenants who have simplified their real estate journey.</p>
              <div className="cta-btns">
                <Link to="/register" className="btn btn-white btn-lg">Create Free Account</Link>
                <Link to="/register" className="btn btn-outline-white btn-lg">Explore Platform</Link>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ─── FOOTER ─── */}
      <footer className="landing-footer">
        <div className="container">
          <div className="footer-top">
            <div className="footer-brand">
              <Link to="/" className="landing-logo">
                <img src="/logo.png" alt="PropManager" className="logo-img" />
                <span>PROPMANAGER</span>
              </Link>
              <p>Leading the digital transformation of property management across Africa.</p>
              <div className="social-links">
                {/* Social icons would go here */}
              </div>
            </div>
            <div className="footer-links">
              <div>
                <h5>Company</h5>
                <a href="#">About Us</a>
                <a href="#">Careers</a>
                <a href="#">Contact</a>
              </div>
              <div>
                <h5>Product</h5>
                <a href="#features">Features</a>
                <a href="#how-it-works">How It Works</a>
                <a href="/login">Portal</a>
              </div>
              <div>
                <h5>Support</h5>
                <a href="#">Help Center</a>
                <a href="#">Privacy Policy</a>
                <a href="#">Terms of Service</a>
              </div>
            </div>
            <div className="footer-contact">
              <h5>Get in Touch</h5>
              <p><Mail size={16} /> support@propmanager.com</p>
              <p><Phone size={16} /> +237 621 88 78 49</p>
              <p><MapPin size={16} /> Buea, Cameroon</p>
            </div>
          </div>
          <div className="footer-bottom">
            <p>&copy; {new Date().getFullYear()} PropManager. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
