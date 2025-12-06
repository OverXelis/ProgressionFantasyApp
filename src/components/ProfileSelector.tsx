import React, { useState } from 'react';
import { CharacterProfile } from '../types';

interface ProfileSelectorProps {
  profiles: CharacterProfile[];
  activeProfileId: string | null;
  onSelect: (id: string) => void;
  onCreate: () => void;
  onDelete: (id: string) => void;
  onDuplicate: (id: string) => void;
}

export const ProfileSelector: React.FC<ProfileSelectorProps> = ({
  profiles,
  activeProfileId,
  onSelect,
  onCreate,
  onDelete,
  onDuplicate
}) => {
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  const handleDelete = (id: string) => {
    if (confirmDelete === id) {
      onDelete(id);
      setConfirmDelete(null);
    } else {
      setConfirmDelete(id);
      // Auto-cancel after 3 seconds
      setTimeout(() => setConfirmDelete(null), 3000);
    }
  };

  return (
    <div className="profile-selector">
      <div className="profile-selector-header">
        <h3>Characters</h3>
        <button onClick={onCreate} className="btn-create">
          + New Character
        </button>
      </div>

      <div className="profile-list">
        {profiles.length === 0 ? (
          <div className="profile-empty">
            <p>No characters yet.</p>
            <p>Create your first character to begin!</p>
          </div>
        ) : (
          profiles.map(profile => (
            <div
              key={profile.id}
              className={`profile-item ${profile.id === activeProfileId ? 'active' : ''}`}
              onClick={() => onSelect(profile.id)}
            >
              <div className="profile-item-info">
                <span className="profile-item-name">{profile.name}</span>
                <span className="profile-item-rank">{profile.rank}</span>
              </div>

              <div className="profile-item-actions" onClick={e => e.stopPropagation()}>
                <button
                  onClick={() => onDuplicate(profile.id)}
                  className="btn-icon"
                  title="Duplicate"
                >
                  ⧉
                </button>
                <button
                  onClick={() => handleDelete(profile.id)}
                  className={`btn-icon btn-delete ${confirmDelete === profile.id ? 'confirm' : ''}`}
                  title={confirmDelete === profile.id ? 'Click again to confirm' : 'Delete'}
                >
                  {confirmDelete === profile.id ? '✓' : '×'}
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default ProfileSelector;
