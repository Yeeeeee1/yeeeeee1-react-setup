import type { Character } from '../services/characterService';

interface CharacterCardProps {
  character: Character;
}

export function CharacterCard({ character }: CharacterCardProps) {
  return (
    <article className="character-card">
      <img className="character-image" src={character.image} alt={character.name} />
      <div className="character-card-content">
        <h2>{character.name}</h2>
        <p>
          <span
            className={`status-dot status-${character.status.toLowerCase()}`}
            aria-hidden="true"
          />
          {character.status} · {character.species}
        </p>
        <p>{character.gender}</p>
      </div>
    </article>
  );
}
