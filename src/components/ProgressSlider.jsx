import { useEffect, useRef, useState } from 'react';

/**
 * Curseur 0 → 100 %. La valeur est enregistrée après une courte pause (ou au
 * relâchement), afin de ne pas saturer la base pendant le glissement.
 */
export default function ProgressSlider({ value, onCommit, disabled = false, label }) {
  const [local, setLocal] = useState(value);
  const localRef = useRef(value);
  const lastSent = useRef(value);
  const dragging = useRef(false);
  const timer = useRef(null);
  const commitRef = useRef(onCommit);
  commitRef.current = onCommit;

  // Synchronise avec la base (temps réel) sauf pendant un glissement.
  useEffect(() => {
    lastSent.current = value;
    if (!dragging.current) {
      localRef.current = value;
      setLocal(value);
    }
  }, [value]);

  const flush = () => {
    clearTimeout(timer.current);
    timer.current = null;
    const v = localRef.current;
    if (v !== lastSent.current) {
      lastSent.current = v;
      commitRef.current(v);
    }
  };

  // Enregistre une modification en attente si le composant est démonté.
  useEffect(() => () => timer.current && flush(), []); // eslint-disable-line react-hooks/exhaustive-deps

  const onChange = (e) => {
    const v = Number(e.target.value);
    localRef.current = v;
    setLocal(v);
    clearTimeout(timer.current);
    timer.current = setTimeout(flush, 500);
  };

  const release = () => {
    dragging.current = false;
    flush();
  };

  return (
    <input
      type="range"
      min="0"
      max="100"
      step="5"
      value={local}
      disabled={disabled}
      onChange={onChange}
      onPointerDown={() => (dragging.current = true)}
      onPointerUp={release}
      onPointerCancel={release}
      onBlur={release}
      onKeyUp={release}
      aria-label={label}
      aria-valuetext={`${local} %`}
      className={`slider ${local >= 100 ? 'is-done' : ''}`}
      style={{ '--pct': `${local}%` }}
    />
  );
}
