import { Suspense } from 'react';
import Footer from './components/Footer.jsx';
import Navigation from './components/Navigation.jsx';
import { usePageMotion } from './hooks/usePageMotion.js';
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

/*
 * The HTML of every section is in the page from the start. With a boundary of its own, each one also
 * comes to life on its own, so the browser can answer a tap in between instead of after all of them.
 */
const below = [About, Skills, Projects, MoreProjects, Coding, Education, Certificates, Learning, Resume, Contact];

export default function App() {
  usePageMotion();
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Navigation />
      <main id="main" tabIndex={-1}>
        <Hero />
        {below.map((Section, i) => (
          <Suspense key={i}>
            <Section />
          </Suspense>
        ))}
      </main>
      <Footer />
    </>
  );
}
