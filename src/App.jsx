import Footer from './components/Footer.jsx';
import Navigation from './components/Navigation.jsx';
import About from './sections/About.jsx';
import Certificates from './sections/Certificates.jsx';
import Coding from './sections/Coding.jsx';
import Contact from './sections/Contact.jsx';
import Education from './sections/Education.jsx';
import Hero from './sections/Hero.jsx';
import Learning from './sections/Learning.jsx';
import MoreProjects from './sections/MoreProjects.jsx';
import Projects from './sections/Projects.jsx';
import Resume from './sections/Resume.jsx';
import Skills from './sections/Skills.jsx';

export default function App() {
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Navigation />
      <main id="main" tabIndex={-1}>
        <Hero />
        <About />
        <Skills />
        <Projects />
        <MoreProjects />
        <Coding />
        <Education />
        <Certificates />
        <Learning />
        <Resume />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
