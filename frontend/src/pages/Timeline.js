/**
 * pages/Timeline.js
 * ─────────────────
 * Full election timeline screen — responsive for mobile & desktop.
 */
import React from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/UI/Navbar';
import TimelineItem from '../components/Timeline/TimelineItem';
import Loader from '../components/UI/Loader';
import Button from '../components/UI/Button';
import useFetch from '../hooks/useFetch';
import { fetchTimeline } from '../services/electionService';

export default function Timeline() {
  const navigate = useNavigate();
  const { data: events, loading, error } = useFetch(fetchTimeline, 'Tamil Nadu');

  return (
    <div>
      <Navbar title="Election Timeline" showBack />

      {/* Hero banner */}
      <div style={{
        background: 'linear-gradient(135deg, var(--blue-800), var(--blue-600))',
        padding: '22px 24px',
      }}>
        <p style={{ color: 'var(--blue-100)', fontSize: 12, marginBottom: 4 }}>
          Tamil Nadu Assembly Elections
        </p>
        <h2 style={{
          color: '#fff', fontFamily: 'var(--font-heading)',
          fontWeight: 700, fontSize: 20,
        }}>
          2025 Official Schedule
        </h2>
      </div>

      {/* Desktop content wrap */}
      <div style={{ padding: '24px' }}>
        {/* Inner max-width container for desktop readability */}
        <div style={{ maxWidth: 720, margin: '0 auto' }}>
          {loading && <Loader message="Fetching election timeline…" />}

          {error && (
            <div style={{
              background: '#FEF2F2', color: '#991B1B',
              padding: '14px 16px', borderRadius: 'var(--radius-md)',
              fontSize: 14, marginBottom: 16,
            }}>
              ⚠️ {error}
            </div>
          )}

          {events && events.map((ev, i) => (
            <TimelineItem key={ev.id} event={ev} isLast={i === events.length - 1} />
          ))}

          {events && (
            <Button
              fullWidth
              onClick={() => navigate('/guide')}
              style={{ marginTop: 24 }}
            >
              View Voting Guide →
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
