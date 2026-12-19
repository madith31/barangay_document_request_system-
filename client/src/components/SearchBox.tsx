import { useEffect, useRef, useState } from "react";

interface SearchBoxProps {
  label: string;
  placeholder: string;
  value: string;
  onSearch: (value: string) => void;
}

/** Waits until typing pauses before searching, so the API is not called on every key. */
export function SearchBox({ label, placeholder, value, onSearch }: SearchBoxProps) {
  const [text, setText] = useState(value);
  const timer = useRef<number>(undefined);

  // Follow changes made elsewhere, such as "Clear filters". Keep what was typed when it only
  // differs by spaces, or a pause after typing "Dela " would remove the space mid-word.
  useEffect(() => setText((current) => (current.trim() === value ? current : value)), [value]);
  useEffect(() => () => clearTimeout(timer.current), []);

  function handleChange(next: string) {
    setText(next);
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => onSearch(next.trim()), 300);
  }

  return (
    <label className="filter filter-search">
      <span>{label}</span>
      <input type="search" value={text} placeholder={placeholder} onChange={(event) => handleChange(event.target.value)} />
    </label>
  );
}
