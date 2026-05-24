export default function Loading() {
  return (
    <div style={{ minHeight: '100vh', maxWidth: 1100, margin: '0 auto', padding: '24px 20px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 28 }}>
        <div className="skeleton" style={{ width: 80, height: 36, borderRadius: 8 }} />
      </div>
      <div className="card" style={{ padding: '24px 28px', marginBottom: 20 }}>
        <div style={{ display: 'flex', gap: 20 }}>
          <div className="skeleton" style={{ width: 64, height: 64, borderRadius: 14, flexShrink: 0 }} />
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div className="skeleton" style={{ width: 220, height: 28 }} />
            <div className="skeleton" style={{ width: 160, height: 18 }} />
            <div className="skeleton" style={{ width: 140, height: 36 }} />
          </div>
        </div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: 20 }}>
        <div className="card" style={{ padding: '24px', height: 340 }}>
          <div className="skeleton" style={{ width: 120, height: 14 }} />
          <div style={{ marginTop: 20 }}>
            <div className="skeleton" style={{ width: '100%', height: 240 }} />
          </div>
        </div>
        <div className="card" style={{ padding: '24px', height: 340 }}>
          <div className="skeleton" style={{ width: 100, height: 14 }} />
          <div style={{ marginTop: 20, display: 'flex', justifyContent: 'center' }}>
            <div className="skeleton" style={{ width: 240, height: 240 }} />
          </div>
        </div>
      </div>
    </div>
  );
}
