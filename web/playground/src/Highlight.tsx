// Marks every occurrence of a lower-case search query inside plain text.
import type { ReactNode } from 'react';

export function Highlight({ text, query }: { text: string; query: string }) {
  const haystack = text.toLocaleLowerCase();
  // Lower-casing can change the length of a few scripts; positions would then be wrong.
  if (!query || haystack.length !== text.length) return <>{text}</>;
  const parts: ReactNode[] = [];
  let from = 0;
  for (let at = haystack.indexOf(query); at >= 0; at = haystack.indexOf(query, from)) {
    parts.push(text.slice(from, at), <mark key={at}>{text.slice(at, at + query.length)}</mark>);
    from = at + query.length;
  }
  return (
    <>
      {parts}
      {text.slice(from)}
    </>
  );
}
