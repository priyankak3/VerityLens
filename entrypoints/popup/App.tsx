import { useState } from 'react';

type ScanResult = {
  count: number;
  uniqueCount: number;
  duplicateCount: number;
  images: {
    id: string;
    src: string;
    alt: string;
    naturalWidth: number;
    naturalHeight: number;
    displayWidth: number;
    displayHeight: number;
    loaded: boolean;
    status: string;
    occurrences: number;
  }[];
};

function App() {
  const [result, setResult] = useState<ScanResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function scanPage() {
    setLoading(true);
    setError('');
    setResult(null);

    try {
      const [tab] = await browser.tabs.query({
        active: true,
        currentWindow: true,
      });

      if (!tab?.id) {
        throw new Error('No active tab found');
      }

      const response = await browser.tabs.sendMessage(
        tab.id,
        { type: 'VERITYLENS_SCAN_PAGE' }
      ) as ScanResult;

      setResult(response);
    } catch {
      setError('Unable to scan this page. Try refreshing it.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main style={{ width: '320px', padding: '20px', fontFamily: 'Arial' }}>
      <h1>VerityLens</h1>

      <p>Digital Media Provenance Scanner</p>

      <button onClick={scanPage} disabled={loading}>
        {loading ? 'Scanning...' : 'Scan this page'}
      </button>

      {error && <p>{error}</p>}

      {result && (
        <section>
          <h2>Scan Results</h2>
          <p>Total image elements: {result.count}</p>
<p>Unique image resources: {result.uniqueCount}</p>
<p>Duplicate occurrences: {result.duplicateCount}</p>

          {result.images.map((image, index) => (
            <div key={index}>
              <p>Image {index + 1}</p>
              <p>{image.alt || 'No alt text'}</p>
              <p>Status: {image.status}</p>
            </div>
          ))}
        </section>
      )}
    </main>
  );
}

export default App;