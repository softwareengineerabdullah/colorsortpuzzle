// Language Selection Screen - First launch
import React from 'react';
import { useGame } from '../store';
import './LanguageSelect.css';

// Türk Bayrağı — inline SVG (WKWebView emoji sorunu için)
const TRFlag = () => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 36 24" className="flag-svg">
        <rect width="36" height="24" fill="#E30A17"/>
        <circle cx="15" cy="12" r="6" fill="white"/>
        <circle cx="17" cy="12" r="4.8" fill="#E30A17"/>
        <polygon fill="white" points="21.5,12 24.5,10.5 23.5,12 24.5,13.5"/>
        <polygon fill="white" points="22.2,9.8 23.8,9.2 21.5,12 23.8,14.8 22.2,14.2 20.5,12"/>
    </svg>
);

// İngiliz Bayrağı — inline SVG
const GBFlag = () => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 36 24" className="flag-svg">
        <rect width="36" height="24" fill="#012169"/>
        <path d="M0,0 L36,24 M36,0 L0,24" stroke="white" strokeWidth="4.8"/>
        <path d="M0,0 L36,24 M36,0 L0,24" stroke="#C8102E" strokeWidth="3.2"/>
        <path d="M18,0 V24 M0,12 H36" stroke="white" strokeWidth="8"/>
        <path d="M18,0 V24 M0,12 H36" stroke="#C8102E" strokeWidth="4.8"/>
    </svg>
);

// Dünya ikonu — inline SVG
const WorldIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80" className="world-svg">
        <circle cx="40" cy="40" r="36" fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth="2"/>
        <circle cx="40" cy="40" r="36" fill="rgba(102,126,234,0.25)"/>
        <ellipse cx="40" cy="40" rx="16" ry="36" fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth="1.5"/>
        <line x1="4" y1="40" x2="76" y2="40" stroke="rgba(255,255,255,0.4)" strokeWidth="1.5"/>
        <line x1="40" y1="4" x2="40" y2="76" stroke="rgba(255,255,255,0.4)" strokeWidth="1.5"/>
        <path d="M 10 24 Q 40 18 70 24" fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth="1.5"/>
        <path d="M 10 56 Q 40 62 70 56" fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth="1.5"/>
        <circle cx="40" cy="40" r="36" fill="none" stroke="rgba(255,255,255,0.6)" strokeWidth="2.5"/>
    </svg>
);

export function LanguageSelect() {
    const { setLanguage } = useGame();

    return (
        <div className="language-select-screen">
            <div className="language-content">
                <div className="language-icon">
                    <WorldIcon />
                </div>
                <h1 className="language-title">Select Language</h1>
                <h2 className="language-subtitle">Dil Seçin</h2>

                <div className="language-options">
                    <button
                        className="language-btn"
                        onClick={() => setLanguage('tr')}
                    >
                        <span className="flag"><TRFlag /></span>
                        <span className="lang-name">Türkçe</span>
                    </button>

                    <button
                        className="language-btn"
                        onClick={() => setLanguage('en')}
                    >
                        <span className="flag"><GBFlag /></span>
                        <span className="lang-name">English</span>
                    </button>
                </div>
            </div>
        </div>
    );
}


