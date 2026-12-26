import BrandIcon from '../BrandIcon.jsx';

/** A platform's logo on a keycap: three CSS faces, no canvas. It turns to the front when its card is used. */
export default function LogoKey({ name }) {
  return (
    <span className="logokey" data-brand={name} aria-hidden="true">
      <span className="logokey__cap">
        <span className="logokey__face">
          <BrandIcon name={name} />
        </span>
        <span className="logokey__side" />
        <span className="logokey__under" />
      </span>
    </span>
  );
}
