import { useEffect, useMemo, useRef, useState } from 'react';
import { Button, Dialog, Dots, Input, Textarea } from '../../../shared/ui';
import { clsx } from '../../../shared/lib/format';
import { tr } from '../../core/i18n/lang';
import { attachOnlineLyrics, formatTime, setLyrics } from './library';
import { parseLrc } from './lrc';
import { LOOSE_GAP, chosenLyrics, previewLines, titleCandidates } from './lyricsFinder';
import { searchQueued } from './useLyrics';

const tab = (on) => clsx('rounded-full border px-3 py-1.5 font-mono text-[0.72rem] transition-colors', on ? 'border-signal/60 bg-signal-soft text-bone' : 'border-line text-bone-dim hover:text-bone');
const tag = 'rounded-full border border-line px-2 py-0.5 font-mono text-[0.64rem] text-bone-dim';

/** How far a record's length is from the song's, in words. */
const gapWords = (gap) => (gap === null ? '' : gap <= 2 ? tr('Same length') : tr('{0} s off', gap));

/** One record: its name, artist and length; picked, it shows its first lines and the button that keeps it. */
function Hit({ hit, open, onOpen, onUse, saving }) {
  const { record, gap, synced } = hit;
  const lines = useMemo(() => previewLines(record), [record]);
  return (
    <li className={clsx('rounded-2xl border transition-colors', open ? 'border-line-strong bg-ink-2' : 'border-transparent hover:bg-ink-2/60')}>
      <button type="button" aria-expanded={open} onClick={onOpen} className="flex w-full items-start justify-between gap-3 px-3 py-2.5 text-left">
        <span className="min-w-0">
          <span className="block truncate text-bone">{record.trackName ?? record.name}</span>
          <span className="block truncate text-fine text-bone-dim">
            {[record.artistName, record.albumName].filter(Boolean).join(' – ')}
          </span>
        </span>
        <span className="flex shrink-0 flex-col items-end gap-1">
          <span className="font-mono text-[0.72rem] text-bone-dim">{record.duration ? formatTime(record.duration) : ''}</span>
          <span className={tag}>{record.instrumental ? tr('Instrumental') : synced ? tr('Timed') : tr('Words only')}</span>
        </span>
      </button>
      {open && (
        <div className="flex flex-col gap-3 px-3 pb-3">
          {lines.length > 0 && (
            <p className="border-l-2 border-line pl-3 text-fine leading-relaxed text-bone-dim">
              {lines.map((line, i) => (
                <span key={i} className="block">{line}</span>
              ))}
            </p>
          )}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-[0.68rem] text-bone-faint">
              {gapWords(gap)}
              {gap !== null && gap > LOOSE_GAP && !record.instrumental ? ` · ${tr('the words are kept, not their timing')}` : ''}
            </span>
            <Button size="sm" loading={saving} onClick={onUse}>
              {tr('Use these lyrics')}
            </Button>
          </div>
        </div>
      )}
    </li>
  );
}

/**
 * Finding a song's lyrics by hand: a name and an artist to search LRCLIB with (filled in from the song's tags, and searched
 * at once), the records found with their first lines, and the one picked kept for the song. The second tab takes lyrics
 * pasted in, timed ([00:12.34]) or not.
 */
export default function LyricsSearch({ track, open, onOpenChange }) {
  const guess = useMemo(() => titleCandidates(track), [track]);
  const [mode, setMode] = useState('search');
  const [title, setTitle] = useState('');
  const [artist, setArtist] = useState('');
  const [state, setState] = useState({ status: 'idle', hits: [] });
  const [picked, setPicked] = useState(null);
  const [saving, setSaving] = useState(false);
  const [pasted, setPasted] = useState('');
  const running = useRef(null);

  const search = async (name = title, who = artist) => {
    running.current?.abort();
    const control = new AbortController();
    running.current = control;
    setPicked(null);
    setState({ status: 'loading', hits: [] });
    try {
      const hits = await searchQueued({ title: name, artist: who, duration: track?.duration }, { signal: control.signal });
      if (!control.signal.aborted) setState({ status: hits.length ? 'done' : 'none', hits });
    } catch (error) {
      if (error?.name === 'AbortError' || control.signal.aborted) return;
      setState({ status: error?.kind === 'offline' ? 'offline' : 'error', hits: [] });
    }
  };

  // each opening starts from the song's own name, already searched
  useEffect(() => {
    if (!open || !track) return undefined;
    const name = guess.titles[0] ?? '';
    const who = String(track.artist ?? '').replace(/\s+-\s+topic$/iu, '');
    setMode('search');
    setTitle(name);
    setArtist(who);
    setPasted('');
    if (name) void search(name, who);
    else setState({ status: 'idle', hits: [] });
    return () => running.current?.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once per opening, for the song it was opened on
  }, [open, track?.id]);

  const use = async (hit) => {
    const found = chosenLyrics(hit);
    if (!found || !track) return;
    setSaving(true);
    try {
      await attachOnlineLyrics(track.id, found);
      onOpenChange(false);
    } finally {
      setSaving(false);
    }
  };

  const timedPaste = useMemo(() => parseLrc(pasted).length > 0, [pasted]);
  const keepPasted = async () => {
    if (!pasted.trim() || !track) return;
    await setLyrics(track.id, pasted.trim(), 'paste');
    onOpenChange(false);
  };

  const SAY = {
    none: tr('Nothing matches. Try fewer words in the name, or leave the artist out.'),
    offline: tr('The lyrics service cannot be reached. Are you online?'),
    error: tr('The lyrics service is busy right now.'),
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange} title={tr('Lyrics for this song')} description={[track?.title, track?.artist].filter(Boolean).join(' – ')}>
      <div className="flex gap-1.5" role="tablist" aria-label={tr('Where the lyrics come from')}>
        <button type="button" role="tab" aria-selected={mode === 'search'} className={tab(mode === 'search')} onClick={() => setMode('search')}>
          {tr('Search LRCLIB')}
        </button>
        <button type="button" role="tab" aria-selected={mode === 'paste'} className={tab(mode === 'paste')} onClick={() => setMode('paste')}>
          {tr('Paste lyrics')}
        </button>
      </div>

      {mode === 'search' ? (
        <div className="flex min-h-0 flex-col gap-4">
          <form
            className="flex flex-col gap-2 sm:flex-row"
            onSubmit={(event) => {
              event.preventDefault();
              if (title.trim()) void search();
            }}
          >
            <Input aria-label={tr('Song name')} placeholder={tr('Song name')} value={title} onChange={(e) => setTitle(e.target.value)} className="sm:flex-[3]" compact />
            <Input aria-label={tr('Artist')} placeholder={tr('Artist (optional)')} value={artist} onChange={(e) => setArtist(e.target.value)} className="sm:flex-[2]" compact />
            <Button type="submit" size="sm" variant="secondary" disabled={!title.trim()} className="h-10">
              {tr('Search')}
            </Button>
          </form>

          <div aria-live="polite">
            {state.status === 'loading' && (
              <div className="flex items-center gap-3 py-4 text-bone-dim" role="status">
                <Dots size={6} />
                {tr('Looking for the lyrics…')}
              </div>
            )}
            {SAY[state.status] && <p className="py-2 text-bone-dim">{SAY[state.status]}</p>}
            {state.status === 'done' && (
              <ul className="-mx-3 flex flex-col gap-0.5">
                {state.hits.map((hit) => (
                  <Hit key={hit.record.id} hit={hit} open={picked === hit.record.id} onOpen={() => setPicked(picked === hit.record.id ? null : hit.record.id)} onUse={() => void use(hit)} saving={saving && picked === hit.record.id} />
                ))}
              </ul>
            )}
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          <Textarea aria-label={tr('Lyrics')} rows={9} value={pasted} onChange={(e) => setPasted(e.target.value)} placeholder={tr('Paste the words here. Lines like [00:12.34] … follow the song.')} />
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-[0.68rem] text-bone-faint">
              {pasted.trim() ? (timedPaste ? tr('Timed: the words will follow the song') : tr('No times: the lines are spread along the song')) : ''}
            </span>
            <Button size="sm" disabled={!pasted.trim()} onClick={() => void keepPasted()}>
              {tr('Keep these lyrics')}
            </Button>
          </div>
        </div>
      )}
    </Dialog>
  );
}
