import Leader from './Leader';
import Reel from './Reel';
import Strip from './Strip';

/** Act II: the leader, the five projects on one screen, then the cuts on a strip of film. */
export default function Works() {
  return (
    <section id="work" aria-labelledby="work-title">
      <Leader />
      <Reel />
      <Strip />
    </section>
  );
}
