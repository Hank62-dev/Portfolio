import { Link, useLocation } from 'react-router-dom';
import { profile } from '../../../shared/profile';
import { useLang } from '../../i18n';
import LocalClock from '../LocalClock';

/** One quiet line: the home page ends on its own contact chapter, so there is nothing to repeat here. */
export default function Footer() {
  const { c } = useLang();
  const home = useLocation().pathname === '/';

  return (
    <footer className="border-t border-line bg-ink-0 px-gutter pt-8 pb-24 text-fine text-bone-faint">
      <div className="mx-auto flex max-w-[var(--container-page)] flex-wrap items-center justify-between gap-4">
        <p>
          © {new Date().getFullYear()} {profile.name}
        </p>
        <p>
          <LocalClock />
        </p>
        <a href="https://github.com/Hank62-dev/Portfolio" target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:text-bone">
          {c.footer.source}
        </a>
        {!home && (
          <Link to="/#contact" className="underline underline-offset-4 hover:text-bone">
            {c.footer.contact}
          </Link>
        )}
      </div>
    </footer>
  );
}
