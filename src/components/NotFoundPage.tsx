import { Link } from '@tanstack/react-router';

export function NotFoundPage() {
  return (
    <main>
      <h2>Page not found</h2>
      <Link to="/page/$page" params={{ page: '1' }} search={{ search: undefined }}>
        Back to the character catalog
      </Link>
    </main>
  );
}
