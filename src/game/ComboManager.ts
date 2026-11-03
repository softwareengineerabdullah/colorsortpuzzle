// Combo Manager - Handles combo timing and scoring
import { SoundManager } from '../services';

export class ComboManager {
    private static COMBO_TIMEOUT = 2500; // 2.5 seconds to keep combo
    private static lastMoveTime: number = 0;
    private static currentCombo: number = 0;
    private static timerId: any = null;

    // Report a move and get current combo level
    static reportMove(): { combo: number, isNew: boolean } {
        const now = Date.now();
        const diff = now - this.lastMoveTime;

        this.lastMoveTime = now;

        if (this.timerId) {
            clearTimeout(this.timerId);
            this.timerId = null;
        }

        // Set timeout to reset combo
        this.timerId = setTimeout(() => {
            this.resetCombo();
        }, this.COMBO_TIMEOUT);

        if (diff < this.COMBO_TIMEOUT && diff > 200) { // Should not be instant (animation delay)
            this.currentCombo++;

            // Play combo sound
            this.playComboSound(this.currentCombo);

            return { combo: this.currentCombo, isNew: true };
        } else {
            // Reset if too slow
            this.currentCombo = 1;
            return { combo: 1, isNew: false };
        }
    }

    static resetCombo() {
        this.currentCombo = 0;
        this.lastMoveTime = 0;
    }

    private static playComboSound(combo: number) {
        // Pitch/Rate increases with combo
        // Simple mapping: 
        // 2 -> C4
        // 3 -> E4
        // 4 -> G4
        // 5+ -> High C5

        // Since we have limited sounds, we rely on SoundManager to perhaps implement pitch manipulation later
        // For now, we vibrate and play 'pop' or 'coin'

        if (combo >= 2) {
            SoundManager.play('pop');
            if (navigator.vibrate) navigator.vibrate(50 + (combo * 10));
        }
    }

    static getMultiplier(combo: number): number {
        if (combo < 2) return 1;
        if (combo < 5) return 1.5;
        if (combo < 10) return 2;
        return 3;
    }
}
