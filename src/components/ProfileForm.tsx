import React from 'react';
import { CharacterProfile, Rank, RANK_ORDER, formatInWorldDate } from '../types';

interface ProfileFormProps {
  profile: CharacterProfile;
  onChange: (updates: Partial<CharacterProfile>) => void;
  onRankChange: (newRank: Rank) => void;
}

export const ProfileForm: React.FC<ProfileFormProps> = ({
  profile,
  onChange,
  onRankChange
}) => {
  const handleInputChange = (field: keyof CharacterProfile, value: string) => {
    onChange({ [field]: value });
  };

  const handleAssessmentChange = (
    field: keyof CharacterProfile['assessment'],
    value: string
  ) => {
    onChange({
      assessment: {
        ...profile.assessment,
        [field]: value
      }
    });
  };

  const handleRankSelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newRank = e.target.value as Rank;
    onRankChange(newRank);
  };

  const refreshDate = () => {
    handleAssessmentChange('date', formatInWorldDate(new Date()));
  };

  return (
    <div className="profile-form">
      <h3>Character Profile</h3>

      <div className="form-section">
        <div className="form-group">
          <label htmlFor="name">Character Name</label>
          <input
            type="text"
            id="name"
            value={profile.name}
            onChange={e => handleInputChange('name', e.target.value)}
            placeholder="Enter character name"
          />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="rank">Rank</label>
            <select
              id="rank"
              value={profile.rank}
              onChange={handleRankSelect}
            >
              {RANK_ORDER.map(rank => (
                <option key={rank} value={rank}>
                  {rank}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="age">Age</label>
            <input
              type="text"
              id="age"
              value={profile.age}
              onChange={e => handleInputChange('age', e.target.value)}
              placeholder="e.g., 25"
            />
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="classOccupation">Class / Occupation</label>
          <input
            type="text"
            id="classOccupation"
            value={profile.classOccupation}
            onChange={e => handleInputChange('classOccupation', e.target.value)}
            placeholder="e.g., Battle Mage, Warrior, Scholar"
          />
        </div>

        <div className="form-group">
          <label htmlFor="affiliation">Affiliation</label>
          <input
            type="text"
            id="affiliation"
            value={profile.affiliation}
            onChange={e => handleInputChange('affiliation', e.target.value)}
            placeholder="e.g., Tower of the Azure Flame"
          />
        </div>
      </div>

      <div className="form-section">
        <h4>Assessment Details</h4>

        <div className="form-group">
          <label htmlFor="assessmentDate">Date of Assessment</label>
          <div className="input-with-button">
            <input
              type="text"
              id="assessmentDate"
              value={profile.assessment.date}
              onChange={e => handleAssessmentChange('date', e.target.value)}
            />
            <button
              type="button"
              onClick={refreshDate}
              className="btn-small"
              title="Set to today's date"
            >
              Today
            </button>
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="assessingMage">Assessing Mage</label>
          <input
            type="text"
            id="assessingMage"
            value={profile.assessment.assessingMage}
            onChange={e => handleAssessmentChange('assessingMage', e.target.value)}
            placeholder="e.g., Magister Elara Windwhisper"
          />
        </div>

        <div className="form-group">
          <label htmlFor="mageSeal">Mage Seal / Signature</label>
          <input
            type="text"
            id="mageSeal"
            value={profile.assessment.mageSeal}
            onChange={e => handleAssessmentChange('mageSeal', e.target.value)}
            placeholder="e.g., Tower of the Azure Flame - Divination Corps"
          />
        </div>

        <div className="form-group">
          <label htmlFor="notes">Margin Notes (optional)</label>
          <textarea
            id="notes"
            value={profile.assessment.notes || ''}
            onChange={e => handleAssessmentChange('notes', e.target.value)}
            placeholder="Additional observations or commentary..."
            rows={3}
          />
        </div>
      </div>
    </div>
  );
};

export default ProfileForm;
