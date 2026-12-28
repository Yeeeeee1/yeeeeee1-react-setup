import { useState } from 'react';

interface CharacterSearchProps {
  searchValue: string;
  onSearch: (query: string) => void;
}

export function CharacterSearch({ searchValue, onSearch }: CharacterSearchProps) {
  const [query, setQuery] = useState(searchValue);

  return (
    <search className="character-search">
      <form
        onSubmit={(event) => {
          event.preventDefault();
          onSearch(query.trim());
        }}
      >
        <label htmlFor="character-search-input">Search characters by name</label>
        <div className="character-search-controls">
          <input
            id="character-search-input"
            name="search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          <button type="submit">Search</button>
        </div>
      </form>
    </search>
  );
}
