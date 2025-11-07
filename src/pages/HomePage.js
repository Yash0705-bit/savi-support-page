import React from 'react';
import { useNavigate } from 'react-router-dom';

// Import images
import tatLogo from '../assets/images/TAT.png';
import aboutImage from '../assets/images/About.png';
import institution1 from '../assets/images/institution1.png';
import institution2 from '../assets/images/institution2.png';

const HomePage = () => {
  const navigate = useNavigate();

  // Inline styles
  const styles = {
    homePage: {
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      fontFamily: "'Roboto', 'Segoe UI', sans-serif"
    },
    
    // App Bar Styles
    appBar: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: '0 16px',
      backgroundColor: 'white',
      boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
      height: '64px',
      position: 'sticky',
      top: 0,
      zIndex: 1000
    },
    appBarLeading: {
      paddingLeft: '8px'
    },
    logo: {
      height: '50px',
      width: 'auto'
    },
    loginButton: {
      display: 'flex',
      alignItems: 'center',
      background: 'none',
      border: 'none',
      color: '#3f51b5',
      fontSize: '16px',
      cursor: 'pointer',
      padding: '8px 16px',
      borderRadius: '4px',
      transition: 'background-color 0.3s'
    },
    
    // Hero Section
    heroSection: {
      background: 'linear-gradient(to bottom, #7986cb, #3f51b5)',
      padding: '40px 24px',
      textAlign: 'center',
      borderBottomLeftRadius: '30px',
      borderBottomRightRadius: '30px',
      color: 'white'
    },
    heroTitle: {
      fontSize: '32px',
      fontWeight: 'bold',
      marginBottom: '20px'
    },
    heroSubtitle: {
      fontSize: '18px',
      color: '#c5cae9'
    },
    
    // About Section
    aboutSection: {
      padding: '24px',
      maxWidth: '1200px',
      margin: '0 auto',
      width: '100%'
    },
    aboutCard: {
      background: 'white',
      borderRadius: '20px',
      padding: '24px',
      boxShadow: '0 8px 16px rgba(0,0,0,0.1)'
    },
    aboutTitle: {
      fontSize: '24px',
      fontWeight: 'bold',
      color: '#3f51b5',
      marginBottom: '20px'
    },
    aboutText: {
      fontSize: '16px',
      lineHeight: '1.5',
      textAlign: 'justify',
      marginBottom: '20px'
    },
    aboutContent: {
      display: 'flex',
      flexWrap: 'wrap',
      gap: '20px',
      alignItems: 'flex-start'
    },
    aboutImage: {
      flex: '0 0 35%'
    },
    aboutImageImg: {
      width: '100%',
      borderRadius: '15px'
    },
    aboutTextContent: {
      flex: '1',
      minWidth: '300px'
    },
    
    // Footer Section
    footerSection: {
      backgroundColor: '#e8eaf6',
      padding: '20px',
      borderTopLeftRadius: '20px',
      borderTopRightRadius: '20px',
      textAlign: 'center',
      marginTop: 'auto'
    },
    footerLinks: {
      display: 'flex',
      justifyContent: 'center',
      gap: '20px',
      marginBottom: '20px',
      flexWrap: 'wrap'
    },
    footerLink: {
      background: 'none',
      border: 'none',
      color: '#3f51b5',
      fontWeight: 'bold',
      cursor: 'pointer',
      padding: '8px 16px',
      borderRadius: '4px',
      transition: 'background-color 0.3s'
    },
    institutionLogos: {
      display: 'flex',
      justifyContent: 'center',
      gap: '20px',
      flexWrap: 'wrap'
    },
    institutionLogo: {
      height: '50px',
      width: 'auto'
    }
  };

  return (
    <div style={styles.homePage}>
      {/* App Bar / Navbar */}
      <header style={styles.appBar}>
        <div style={styles.appBarLeading}>
          <img 
            src={tatLogo} 
            alt="TAT Logo" 
            style={styles.logo}
          />
        </div>
        <div>
          <button 
            style={styles.loginButton}
            onMouseOver={(e) => e.target.style.backgroundColor = 'rgba(63, 81, 181, 0.1)'}
            onMouseOut={(e) => e.target.style.backgroundColor = 'transparent'}
            onClick={() => navigate('/login')}
          >
            SignUp/Login
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main style={{flex: 1}}>
        {/* Hero Section */}
        <section style={styles.heroSection}>
          <h1 style={styles.heroTitle}>Welcome to Language Communicator!</h1>
          <p style={styles.heroSubtitle}>Your platform for seamless language communication.</p>
        </section>

        {/* About Section */}
        <section style={styles.aboutSection}>
          <div style={styles.aboutCard}>
            <h2 style={styles.aboutTitle}>About Language Communicator</h2>
            <p style={styles.aboutText}>
              We apply insights from Indian Grammatical Tradition to design 
              Universal Semantic Representation (USR) for discourse. We can 
              generate documents in multiple languages from these representations.
            </p>
            
            <div style={styles.aboutContent}>
              <div style={styles.aboutImage}>
                <img 
                  src={aboutImage} 
                  alt="Language Structure Diagram"
                  style={styles.aboutImageImg}
                />
              </div>
              <div style={styles.aboutTextContent}>
                <p style={styles.aboutText}>
                  The above diagram represents a complex sentence structure. Here is what it illustrates:
                </p>
                <p style={styles.aboutText}>
                  <strong>Hindi:</strong> राम ने सुबह से शाम तक पढ़ाई की । क्युंकि कल परीक्षा है और इसमें वह सफलता चाहता है ।
                </p>
                <p style={styles.aboutText}>
                  <strong>English:</strong> Ram studied from morning till evening because the exam is tomorrow and he wants success in it.
                </p>
                <p style={styles.aboutText}>
                  You can use our authoring interface to write content or upload the same. 
                  The authoring interface will guide you to convert your content into Universal Semantic Representation.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Footer Section */}
        <footer style={styles.footerSection}>
          <div style={styles.footerLinks}>
            <button 
              style={styles.footerLink}
              onMouseOver={(e) => e.target.style.backgroundColor = 'rgba(63, 81, 181, 0.1)'}
              onMouseOut={(e) => e.target.style.backgroundColor = 'transparent'}
              onClick={() => navigate('/about-us')}
            >
              About Us
            </button>
            <button 
              style={styles.footerLink}
              onMouseOver={(e) => e.target.style.backgroundColor = 'rgba(63, 81, 181, 0.1)'}
              onMouseOut={(e) => e.target.style.backgroundColor = 'transparent'}
              onClick={() => navigate('/contact-us')}
            >
              Contact Us
            </button>
          </div>
          
          <div style={styles.institutionLogos}>
            <img 
              src={institution1} 
              alt="Institution 1"
              style={styles.institutionLogo}
            />
            <img 
              src={institution2} 
              alt="Institution 2"
              style={styles.institutionLogo}
            />
          </div>
        </footer>
      </main>
    </div>
  );
};

export default HomePage;