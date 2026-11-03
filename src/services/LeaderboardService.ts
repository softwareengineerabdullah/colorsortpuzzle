// Leaderboard Service - Manages simulated offline competition
import { StorageService } from './StorageService';

export interface LeaderboardEntry {
    id: string;
    name: string;
    score: number;
    avatar: string; // emoji or color code
    isPlayer: boolean;
    league: 'Bronze' | 'Silver' | 'Gold' | 'Diamond' | 'Master';
}

const _LEAGUES = ['Bronze', 'Silver', 'Gold', 'Diamond', 'Master'] as const;

// Fake names for opponents
const BOT_NAMES = [
    "Ahmet K.", "Ayşe Y.", "Mehmet T.", "Fatma S.", "Ali V.",
    "Zeynep B.", "Mustafa D.", "Elif K.", "Caner E.", "Selin M.",
    "ProGamer", "ColorMaster", "TubeKing", "PuzzleQueen", "SpeedRunner",
    "Hakan Ç.", "Burcu A.", "Emre G.", "Derya O.", "Murat Y."
];

const AVATARS = ['Smile', 'Cat', 'Dog', 'Rabbit', 'Bird', 'Rocket', 'Star', 'Flame', 'Gem', 'Crown', 'Zap', 'Ghost', 'Alien', 'Bug'];

export class LeaderboardService {
    private static STORAGE_KEY = 'leaderboard_data';

    // Get current leaderboard, generating if not exists
    static getLeaderboard(): LeaderboardEntry[] {
        const stored = localStorage.getItem(this.STORAGE_KEY);
        let entries: LeaderboardEntry[] = [];

        if (stored) {
            entries = JSON.parse(stored);
        } else {
            entries = this.generateInitialLeaderboard();
        }

        // Always update player's score from actual save data
        const playerData = StorageService.getData();
        const playerScore = playerData.totalLevelsCompleted * 100 + playerData.coins; // Simple score formula

        // Find and update player entry, or create if missing
        const playerIndex = entries.findIndex(e => e.isPlayer);
        if (playerIndex !== -1) {
            entries[playerIndex].score = playerScore;
            entries[playerIndex].name = "Ben (Sen)";
        } else {
            entries.push({
                id: 'player',
                name: "Ben (Sen)",
                score: playerScore,
                avatar: 'User',
                isPlayer: true,
                league: 'Bronze'
            });
        }

        // Simulate bot progress so they don't stay static
        this.simulateBotProgress(entries);

        // Sort by score descending
        entries.sort((a, b) => b.score - a.score);

        // Assign/Update Leagues based on rank
        this.updateLeagues(entries);

        // Save back
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(entries));

        return entries;
    }

    private static generateInitialLeaderboard(): LeaderboardEntry[] {
        const entries: LeaderboardEntry[] = [];
        const playerData = StorageService.getData();
        const initialScore = playerData.totalLevelsCompleted * 100 + playerData.coins;

        // Generate 15 bots around player's score
        for (let i = 0; i < 15; i++) {
            const randomName = BOT_NAMES[Math.floor(Math.random() * BOT_NAMES.length)];
            const randomAvatar = AVATARS[Math.floor(Math.random() * AVATARS.length)];

            // Random score +/- 20% of player score to keep it competitive
            // Ensure minimum score of 0
            const variance = (Math.random() * 0.4) - 0.2; // -0.2 to +0.2
            const botScore = Math.max(0, Math.floor(initialScore * (1 + variance)) + Math.floor(Math.random() * 500));

            entries.push({
                id: `bot_${i}`,
                name: randomName,
                score: botScore,
                avatar: randomAvatar,
                isPlayer: false,
                league: 'Bronze' // Will be updated
            });
        }
        return entries;
    }

    // Call this occasionally (e.g., end of level) to make bots "play"
    private static simulateBotProgress(entries: LeaderboardEntry[]) {
        const lastUpdate = parseInt(localStorage.getItem('leaderboard_last_update') || '0');
        const now = Date.now();

        // Update at most once every 5 minutes to avoid rapid jumping if user spams reload
        if (now - lastUpdate < 5 * 60 * 1000) return;

        entries.forEach(entry => {
            if (!entry.isPlayer) {
                // Bots randomly gain bits of score
                // Active bots gain more
                if (Math.random() > 0.3) {
                    entry.score += Math.floor(Math.random() * 150);
                }
            }
        });

        localStorage.setItem('leaderboard_last_update', now.toString());
    }

    private static updateLeagues(sortedEntries: LeaderboardEntry[]) {
        // Distribute normally: Top 10% Master, next 20% Diamond, etc.
        // Or simpler: Flat ranks
        const total = sortedEntries.length;

        sortedEntries.forEach((entry, index) => {
            const percentile = index / total;

            if (percentile < 0.1) entry.league = 'Master';
            else if (percentile < 0.25) entry.league = 'Diamond';
            else if (percentile < 0.45) entry.league = 'Gold';
            else if (percentile < 0.70) entry.league = 'Silver';
            else entry.league = 'Bronze';
        });
    }

    static getPlayerRank(): number {
        const entries = this.getLeaderboard();
        return entries.findIndex(e => e.isPlayer) + 1;
    }
}
