// Main App Component with all screens
import React, { useState, useEffect } from 'react';
import { GameProvider, useGame } from './store';
import {
  MainMenu,
  GameScreen,
  LevelSelect,
  ShopScreen,
  StatsScreen,
  SettingsScreen,
  DailyQuestsScreen,
  LanguageSelect,
  AchievementsScreen,
  LeaderboardScreen,
  SpinWheelScreen,
  LoginCalendarScreen,
  TrophyRoadScreen,
  QRLandingScreen
} from './screens';
import { DailyReward } from './components';
// import { AdMobService } from './services/AdMobService';
import './App.css';

function AppContent() {
  const { currentScreen, currentBackground } = useGame();
  const [qrSource, setQrSource] = useState<string | null>(null);
  const [showQrLanding, setShowQrLanding] = useState(false);

  // Check for QR referral on mount
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const ref = urlParams.get('ref') || urlParams.get('utm_source');
    if (ref && ref.includes('qr')) {
      setQrSource(ref);
      setShowQrLanding(true);
    }

    // Also check for Android deep link intent data
    const hash = window.location.hash;
    if (hash && hash.includes('qr')) {
      setQrSource(hash.replace('#', ''));
      setShowQrLanding(true);
    }
  }, []);

  const handleQrDismiss = () => {
    setShowQrLanding(false);
    // Clean URL params
    if (window.history.replaceState) {
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  };

  return (
    <div className="app" style={{ background: currentBackground }}>
      <div className="app-container">
        {currentScreen === 'language_select' && <LanguageSelect />}
        {currentScreen === 'menu' && <MainMenu />}
        {currentScreen === 'game' && <GameScreen />}
        {currentScreen === 'levels' && <LevelSelect />}
        {currentScreen === 'shop' && <ShopScreen />}
        {currentScreen === 'stats' && <StatsScreen />}
        {currentScreen === 'settings' && <SettingsScreen />}
        {currentScreen === 'quests' && <DailyQuestsScreen />}
        {currentScreen === 'achievements' && <AchievementsScreen />}
        {currentScreen === 'leaderboard' && <LeaderboardScreen />}
        {currentScreen === 'wheel' && <SpinWheelScreen />}
        {currentScreen === 'calendar' && <LoginCalendarScreen />}
        {currentScreen === 'trophyroad' && <TrophyRoadScreen />}

        {/* Daily Reward Popup */}
        <DailyReward />

        {/* QR Landing Overlay */}
        {showQrLanding && qrSource && (
          <QRLandingScreen source={qrSource} onDismiss={handleQrDismiss} />
        )}
      </div>
    </div>
  );
}

function App() {
  return (
    <GameProvider>
      <AppContent />
    </GameProvider>
  );
}

export default App;
