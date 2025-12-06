import React, { useState } from 'react';
import { CharacterProfile, StatSnapshot, StatType, STAT_DISPLAY_NAMES } from '../types';
import { getStatPercentage } from '../utils/statUtils';

interface HistoryViewerProps {
  profile: CharacterProfile;
  onCreateSnapshot: (note?: string) => void;
  onRestoreSnapshot?: (snapshot: StatSnapshot) => void;
}

export const HistoryViewer: React.FC<HistoryViewerProps> = ({
  profile,
  onCreateSnapshot,
  onRestoreSnapshot
}) => {
  const [snapshotNote, setSnapshotNote] = useState('');
  const [selectedSnapshot, setSelectedSnapshot] = useState<StatSnapshot | null>(null);

  const handleCreateSnapshot = () => {
    onCreateSnapshot(snapshotNote || undefined);
    setSnapshotNote('');
  };

  const formatDate = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="history-viewer">
      <h3>Progression History</h3>

      <div className="snapshot-create">
        <input
          type="text"
          value={snapshotNote}
          onChange={e => setSnapshotNote(e.target.value)}
          placeholder="Snapshot note (optional)"
        />
        <button onClick={handleCreateSnapshot} className="btn-snapshot">
          Create Snapshot
        </button>
      </div>

      <div className="history-list">
        {profile.history.length === 0 ? (
          <div className="history-empty">
            <p>No history recorded yet.</p>
            <p>Create snapshots to track character progression over time.</p>
          </div>
        ) : (
          profile.history.slice().reverse().map(snapshot => (
            <div
              key={snapshot.id}
              className={`history-item ${selectedSnapshot?.id === snapshot.id ? 'selected' : ''}`}
              onClick={() => setSelectedSnapshot(
                selectedSnapshot?.id === snapshot.id ? null : snapshot
              )}
            >
              <div className="history-item-header">
                <span className="history-date">{formatDate(snapshot.timestamp)}</span>
                <span className="history-rank">{snapshot.rank}</span>
              </div>
              {snapshot.note && (
                <div className="history-note">{snapshot.note}</div>
              )}

              {selectedSnapshot?.id === snapshot.id && (
                <div className="history-details">
                  <div className="history-stats">
                    {(['mind', 'body', 'spirit', 'skill', 'presence', 'insight'] as StatType[]).map(stat => {
                      const oldPct = getStatPercentage(snapshot.stats[stat], snapshot.rank);
                      const newPct = getStatPercentage(profile.stats[stat], profile.rank);
                      const diff = newPct - oldPct;

                      return (
                        <div key={stat} className="history-stat-row">
                          <span className="stat-name">{STAT_DISPLAY_NAMES[stat]}</span>
                          <span className="stat-old">{snapshot.stats[stat]}</span>
                          <span className="stat-arrow">→</span>
                          <span className="stat-new">{profile.stats[stat]}</span>
                          <span className={`stat-diff ${diff > 0 ? 'positive' : diff < 0 ? 'negative' : ''}`}>
                            {diff > 0 ? '+' : ''}{diff.toFixed(0)}%
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  {onRestoreSnapshot && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onRestoreSnapshot(snapshot);
                      }}
                      className="btn-restore"
                    >
                      Restore This Snapshot
                    </button>
                  )}
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default HistoryViewer;
