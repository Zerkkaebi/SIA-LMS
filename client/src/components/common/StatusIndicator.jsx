import React, { useEffect, useState } from 'react';
import { subscribe } from '../../services/apiStatus';

export default function StatusIndicator() {
  const [state, setState] = useState({ status: 'unknown', baseURL: '' });

  useEffect(() => {
    const unsub = subscribe(s => setState(s));
    return () => unsub();
  }, []);

  const color = state.status === 'connected'
    ? '#22c55e'
    : state.status === 'connecting'
    ? '#f59e0b'
    : state.status === 'unknown'
    ? '#6b7280'
    : '#ef4444';

  const dotStyle = {
    display: 'inline-block',
    width: 10,
    height: 10,
    borderRadius: '50%',
    backgroundColor: color,
    marginRight: 8,
    verticalAlign: 'middle'
  };

  const wrapperStyle = {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    fontSize: '0.9rem',
    color: '#374151'
  };

  return (
    <div style={wrapperStyle} title={`API: ${state.baseURL} — ${state.status}`}>
      <span style={dotStyle} />
      <span style={{ fontSize: 12 }}>{state.baseURL || 'API not configured'}</span>
    </div>
  );
}
