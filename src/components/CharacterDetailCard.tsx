import { useEffect, useState } from 'react';
import { fetchCharacterById } from '../services/characterService';
import type { Character } from '../services/characterService';

interface CharacterDetailCardProps {
  characterId: number;
  onClose: () => void;
}

function CharacterDetailContent({ character }: { character: Character }) {
  return (
    <article data-testid="detail">
      <img className="character-detail-image" src={character.image} alt="" />
      <h2>{character.name}</h2>
      <dl className="character-detail-info">
        <div>
          <dt>Status</dt>
          <dd>{character.status}</dd>
        </div>
        <div>
          <dt>Species</dt>
          <dd>{character.species}</dd>
        </div>
        <div>
          <dt>Type</dt>
          <dd>{character.type || 'Unknown'}</dd>
        </div>
        <div>
          <dt>Gender</dt>
          <dd>{character.gender}</dd>
        </div>
        <div>
          <dt>Origin</dt>
          <dd>{character.origin.name}</dd>
        </div>
        <div>
          <dt>Last known location</dt>
          <dd>{character.location.name}</dd>
        </div>
        <div>
          <dt>Episodes</dt>
          <dd>{character.episode.length}</dd>
        </div>
      </dl>
    </article>
  );
}

export function CharacterDetailCard({ characterId, onClose }: CharacterDetailCardProps) {
  const [character, setCharacter] = useState<Character | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    async function loadCharacter() {
      try {
        const result = await fetchCharacterById({
          id: characterId,
          signal: controller.signal,
        });
        if (!controller.signal.aborted) {
          setCharacter(result);
        }
      } catch (reason) {
        if (!controller.signal.aborted) {
          setError(reason instanceof Error ? reason.message : 'Unexpected error');
        }
      }
    }

    void loadCharacter();
    return () => controller.abort();
  }, [characterId]);

  return (
    <section className="character-detail-card" aria-label="Character details">
      <button
        className="character-detail-close"
        type="button"
        onClick={onClose}
        aria-label="Close character details"
      >
        Close
      </button>
      {error ? (
        <p role="alert">Could not load character: {error}</p>
      ) : character ? (
        <CharacterDetailContent character={character} />
      ) : (
        <output>Loading character details...</output>
      )}
    </section>
  );
}
