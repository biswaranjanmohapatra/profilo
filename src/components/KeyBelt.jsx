import { skillGroups } from '../data/skills.js';
import LogoKey from './coding/LogoKey.jsx';

const ON_THE_BELT = ['react', 'java', 'javascript', 'typescript', 'python', 'tailwindcss', 'html5', 'css', 'supabase', 'nodejs', 'git', 'github', 'vite', 'vercel'];
const skills = skillGroups.flatMap((group) => group.skills);
const keys = ON_THE_BELT.map((icon) => skills.find((skill) => skill.icon === icon));

/**
 * Tools from the skills section as keycaps on a moving belt. Decoration: the skills section says the
 * same in words, so screen readers skip it. The second run closes the loop and only comes with motion.
 */
export default function KeyBelt({ moving }) {
  return (
    <div className="belt" aria-hidden="true">
      <div className="belt__track">
        {[0, 1].slice(0, moving ? 2 : 1).map((run) => (
          <ul key={run} className="belt__run">
            {keys.map(({ name, icon }, i) => (
              <li key={icon} style={{ '--i': i }}>
                <LogoKey name={icon} />
                {name}
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}
