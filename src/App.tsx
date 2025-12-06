import { useState } from 'react';
import {
  HexagonGraph,
  StatSliders,
  ProfileForm,
  ProfileSelector,
  ExportPanel,
  HistoryViewer
} from './components';
import { useCharacterProfiles } from './hooks/useCharacterProfiles';
import './App.css';

type Tab = 'edit' | 'export' | 'history';

function App() {
  const {
    profiles,
    activeProfile,
    isLoading,
    createProfile,
    selectProfile,
    updateProfile,
    updateStat,
    changeRank,
    deleteProfile,
    duplicateProfile,
    createSnapshot,
    restoreFromSnapshot
  } = useCharacterProfiles();

  const [activeTab, setActiveTab] = useState<Tab>('edit');
  const [isShuttingDown, setIsShuttingDown] = useState(false);

  const handleShutdown = async () => {
    if (isShuttingDown) return;

    const confirmed = window.confirm(
      'Are you sure you want to shut down the server? You will need to restart it from the terminal.'
    );

    if (confirmed) {
      setIsShuttingDown(true);
      try {
        await fetch('/__shutdown');
      } catch {
        // Server closed, request will fail - this is expected
      }
    }
  };

  if (isLoading) {
    return (
      <div className="app loading">
        <div className="loading-spinner">Loading...</div>
      </div>
    );
  }

  if (isShuttingDown) {
    return (
      <div className="app loading">
        <div className="loading-spinner">Server shutting down...</div>
      </div>
    );
  }

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-content">
          <div className="header-titles">
            <h1>Character Stat Tracker</h1>
            <p className="subtitle">Progression Fantasy Assessment Records</p>
          </div>
          <button
            onClick={handleShutdown}
            className="btn-powerdown"
            title="Shut down server"
          >
            Power Down
          </button>
        </div>
      </header>

      <div className="app-layout">
        {/* Sidebar - Profile Selection */}
        <aside className="sidebar">
          <ProfileSelector
            profiles={profiles}
            activeProfileId={activeProfile?.id || null}
            onSelect={selectProfile}
            onCreate={createProfile}
            onDelete={deleteProfile}
            onDuplicate={duplicateProfile}
          />
        </aside>

        {/* Main Content */}
        <main className="main-content">
          {activeProfile ? (
            <>
              {/* Navigation Tabs */}
              <nav className="tab-nav">
                <button
                  className={`tab-nav-button ${activeTab === 'edit' ? 'active' : ''}`}
                  onClick={() => setActiveTab('edit')}
                >
                  Edit Profile
                </button>
                <button
                  className={`tab-nav-button ${activeTab === 'export' ? 'active' : ''}`}
                  onClick={() => setActiveTab('export')}
                >
                  Export
                </button>
                <button
                  className={`tab-nav-button ${activeTab === 'history' ? 'active' : ''}`}
                  onClick={() => setActiveTab('history')}
                >
                  History
                </button>
              </nav>

              {/* Tab Content */}
              <div className="tab-content">
                {activeTab === 'edit' && (
                  <div className="edit-layout">
                    {/* Left Column - Hexagon + Sliders */}
                    <div className="edit-left">
                      <div className="hexagon-container">
                        <HexagonGraph
                          stats={activeProfile.stats}
                          rank={activeProfile.rank}
                          size={320}
                          showLabels={true}
                          inkStyle={true}
                        />
                      </div>

                      <StatSliders
                        stats={activeProfile.stats}
                        rank={activeProfile.rank}
                        onChange={updateStat}
                      />
                    </div>

                    {/* Right Column - Profile Form */}
                    <div className="edit-right">
                      <ProfileForm
                        profile={activeProfile}
                        onChange={updateProfile}
                        onRankChange={changeRank}
                      />
                    </div>
                  </div>
                )}

                {activeTab === 'export' && (
                  <ExportPanel profile={activeProfile} />
                )}

                {activeTab === 'history' && (
                  <HistoryViewer
                    profile={activeProfile}
                    onCreateSnapshot={createSnapshot}
                    onRestoreSnapshot={restoreFromSnapshot}
                  />
                )}
              </div>
            </>
          ) : (
            <div className="no-profile">
              <div className="no-profile-content">
                <h2>Welcome to Character Stat Tracker</h2>
                <p>Create your first character to begin tracking stats and generating assessment records.</p>
                <button onClick={createProfile} className="btn-primary btn-large">
                  Create First Character
                </button>
              </div>
            </div>
          )}
        </main>
      </div>

      <footer className="app-footer">
        <p>Character Stat Tracker for Royal Road Web Serials</p>
      </footer>
    </div>
  );
}

export default App;
