// Settings Screen
import React, { useCallback, useState } from 'react';
import { useGame } from '../store';
import { NotificationService } from '../services/NotificationService';
import { StorageService } from '../services/StorageService';
import { Icon } from '../components/Icon';
import './SettingsScreen.css';

// WKWebView'da mailto: açmanın en güvenilir yolu:
// Geçici <a> elementi oluşturup click() → Capacitor navigation delegate → UIApplication.open()
function openMailto(url: string) {
    const a = document.createElement('a');
    a.href = url;
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    setTimeout(() => document.body.removeChild(a), 100);
}

export function SettingsScreen() {
    const {
        setScreen,
        t,
        language,
        setLanguage,
        soundEnabled,
        toggleSound,
        playerData
    } = useGame();

    const [notifEnabled, setNotifEnabled] = useState(playerData.notificationsEnabled);

    const handleToggleNotifications = useCallback(async () => {
        const newVal = !notifEnabled;
        setNotifEnabled(newVal);
        StorageService.updateData({ notificationsEnabled: newVal });
        if (newVal) {
            await NotificationService.init();
            await NotificationService.scheduleRetentionNotifications(language || 'tr');
        } else {
            await NotificationService.cancelAll();
        }
    }, [notifEnabled, language]);

    const handleFeedback = useCallback((type: 'bug' | 'suggestion') => {
        const subject = type === 'bug'
            ? encodeURIComponent('Color Sort - Hata Bildirimi')
            : encodeURIComponent('Color Sort - Öneri');
        const body = type === 'bug'
            ? encodeURIComponent(`\n\nHata Açıklaması:\n\n\nNe zaman oluşuyor:\n\n\nCihaz: ${navigator.userAgent}\nLevel: ${playerData.currentLevel}\n`)
            : encodeURIComponent(`\n\nÖnerim:\n\n\nNeden faydalı olur:\n\n\n`);

        const mailtoUrl = `mailto:info@tolakstudio.com?subject=${subject}&body=${body}`;
        openMailto(mailtoUrl);
    }, [playerData.currentLevel]);


    return (
        <div className="settings-screen">
            <header className="settings-header">
                <button className="back-btn" onClick={() => setScreen('menu')}>
                    <span className="icon"><Icon name="ArrowLeft" size={20} /></span> {t.back}
                </button>
                <h1 style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><Icon name="Settings" size={24} color="#94A3B8" /> {t.settings}</h1>
                <div className="spacer"></div>
            </header>

            <div className="settings-content">
                {/* Language */}
                <div className="settings-section">
                    <h2 className="section-title">{t.language}</h2>
                    <div className="language-buttons">
                        <button
                            className={`lang-option ${language === 'tr' ? 'active' : ''}`}
                            onClick={() => setLanguage('tr')}
                        >
                            Türkçe
                        </button>
                        <button
                            className={`lang-option ${language === 'en' ? 'active' : ''}`}
                            onClick={() => setLanguage('en')}
                        >
                            English
                        </button>
                    </div>
                </div>

                {/* Sound */}
                <div className="settings-section">
                    <h2 className="section-title">{t.sound}</h2>
                    <div className="toggle-row">
                        <span>{t.sound}</span>
                        <button
                            className={`toggle-btn ${soundEnabled ? 'on' : 'off'}`}
                            onClick={toggleSound}
                        >
                            <span className="toggle-slider"></span>
                        </button>
                    </div>
                </div>

                {/* Notifications */}
                <div className="settings-section">
                    <h2 className="section-title" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <Icon name="Bell" size={20} color="#FBBF24" /> {t.notifications || 'Bildirimler'}
                    </h2>
                    <div className="toggle-row">
                        <span>{t.notificationsDesc || 'Günlük hatırlatmalar'}</span>
                        <button
                            className={`toggle-btn ${notifEnabled ? 'on' : 'off'}`}
                            onClick={handleToggleNotifications}
                        >
                            <span className="toggle-slider"></span>
                        </button>
                    </div>
                </div>

                {/* Stats */}
                <div className="settings-section">
                    <h2 className="section-title" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <Icon name="BarChart" size={20} color="#60A5FA" /> {t.stats}
                    </h2>
                    <div className="info-grid">
                        <div className="info-item">
                            <span className="info-label">{t.completedLevels}</span>
                            <span className="info-value">{playerData.totalLevelsCompleted}</span>
                        </div>
                        <div className="info-item">
                            <span className="info-label">{t.totalCoins}</span>
                            <span className="info-value">{playerData.coins}</span>
                        </div>
                    </div>
                </div>

                {/* Bug Report & Suggestion */}
                <div className="settings-section feedback-section">
                    <h2 className="section-title" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <Icon name="Mailbox" size={20} color="#A78BFA" /> Hata &amp; Öneri
                    </h2>
                    <p className="feedback-desc">
                        Bir hata mı buldun? Aklında harika bir fikir mi var? Bize bildir!
                    </p>
                    <div className="feedback-buttons">
                        <button
                            className="feedback-btn bug-btn"
                            onClick={() => handleFeedback('bug')}
                            style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
                        >
                            <Icon name="Bug" size={16} />
                            <span className="feedback-text">Hata Bildir</span>
                        </button>
                        <button
                            className="feedback-btn suggest-btn"
                            onClick={() => handleFeedback('suggestion')}
                            style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
                        >
                            <Icon name="Lightbulb" size={16} />
                            <span className="feedback-text">Öneri Gönder</span>
                        </button>
                    </div>
                </div>

            </div>
        </div>
    );
}
