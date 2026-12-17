import { url } from '@/lib/routes';

export default function NotFound() {
  return (
    <div className="wrap" style={{ padding: '96px var(--gutter) 128px', maxWidth: 760 }}>
      <p className="overline">404</p>
      <h1 style={{ marginTop: 12 }}>Seite nicht gefunden</h1>
      <p className="lead" style={{ marginTop: 12 }}>Die angeforderte Seite existiert nicht oder wurde verschoben. · The page you requested does not exist.</p>
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 28 }}>
        <a className="btn btn-primary" href={url('index', 'de')}>Zur Startseite</a>
        <a className="btn btn-secondary" href={url('gebrauchte-endoskope', 'de')}>Gebrauchte Endoskope</a>
        <a className="btn btn-secondary" href={url('index', 'en')}>English</a>
      </div>
    </div>
  );
}
