// NotificationService - Local push notifications for player retention
import { LocalNotifications, ScheduleOptions } from '@capacitor/local-notifications';
import { Capacitor } from '@capacitor/core';

// Notification messages - varied to keep it fresh
const NOTIFICATION_MESSAGES_TR = [
    { title: '🧪 Günlük Görevler Seni Bekliyor!', body: 'Bugünkü görevlerini tamamla ve ödülleri kap!' },
    { title: '🎁 Günlük Ödülünü Almayı Unutma!', body: 'Her gün gel, daha fazla coin kazan!' },
    { title: '🎮 Bir Bölüm Oyna, Rahatla!', body: 'Renkleri sırala, zihni rahatlat 🧠' },
    { title: '🔥 Serini Kaybetme!', body: 'Günlük giriş serini devam ettir!' },
    { title: '💰 Bedava Coinler Seni Bekliyor!', body: 'Çarkı çevir, ödülleri topla!' },
    { title: '🏆 Rekorunu Kır!', body: 'Bir sonraki seviyeye geç ve liderlik tablosuna çık!' },
    { title: '🌟 Yeni Seviyeler Keşfet!', body: 'Daha zorlu bulmacalar seni bekliyor!' },
    { title: '✨ Koleksiyonunu Tamamla!', body: 'Yeni tüp skinleri ve temalar seni bekliyor!' },
    { title: '⏰ Görev Zamanı!', body: 'Günlük görevlerin sıfırlandı, hadi başla!' },
    { title: '🎯 Bugün Kaç Level Geçeceksin?', body: 'Kendine meydan oku!' },
];

const NOTIFICATION_MESSAGES_EN = [
    { title: '🧪 Daily Quests Are Waiting!', body: 'Complete your quests and grab the rewards!' },
    { title: '🎁 Don\'t Forget Your Daily Reward!', body: 'Come back daily for more coins!' },
    { title: '🎮 Play a Level, Relax!', body: 'Sort colors, relax your mind 🧠' },
    { title: '🔥 Don\'t Break Your Streak!', body: 'Keep your daily login streak going!' },
    { title: '💰 Free Coins Are Waiting!', body: 'Spin the wheel, collect rewards!' },
    { title: '🏆 Beat Your Record!', body: 'Pass the next level and hit the leaderboard!' },
    { title: '🌟 Discover New Levels!', body: 'More challenging puzzles await you!' },
    { title: '✨ Complete Your Collection!', body: 'New tube skins and themes are waiting!' },
    { title: '⏰ Quest Time!', body: 'Your daily quests have reset, let\'s go!' },
    { title: '🎯 How Many Levels Today?', body: 'Challenge yourself!' },
];

// Schedule times: 09:00, 13:00, 17:00, 21:00
const SCHEDULE_HOURS = [9, 13, 17, 21];

class NotificationServiceClass {
    private initialized = false;

    async init(): Promise<boolean> {
        if (!Capacitor.isNativePlatform()) {
            console.log('NotificationService: Not native platform, skipping');
            return false;
        }

        try {
            // Request permission
            const permResult = await LocalNotifications.requestPermissions();
            if (permResult.display !== 'granted') {
                console.log('NotificationService: Permission denied');
                return false;
            }

            // Create notification channel for Android
            await LocalNotifications.createChannel({
                id: 'retention',
                name: 'Oyun Bildirimleri',
                description: 'Günlük hatırlatma bildirimleri',
                importance: 3, // DEFAULT
                visibility: 1, // PUBLIC
                sound: 'default',
                vibration: true,
            });

            this.initialized = true;
            console.log('NotificationService: Initialized successfully');
            return true;
        } catch (e) {
            console.error('NotificationService: Init failed', e);
            return false;
        }
    }

    async scheduleRetentionNotifications(language: 'tr' | 'en' = 'tr'): Promise<void> {
        if (!Capacitor.isNativePlatform()) return;

        try {
            // First cancel all existing scheduled notifications
            await this.cancelAll();

            const messages = language === 'tr' ? NOTIFICATION_MESSAGES_TR : NOTIFICATION_MESSAGES_EN;
            const notifications: ScheduleOptions = { notifications: [] };

            // Schedule for the next 7 days
            const now = new Date();

            for (let dayOffset = 0; dayOffset < 7; dayOffset++) {
                for (let i = 0; i < SCHEDULE_HOURS.length; i++) {
                    const scheduleDate = new Date(now);
                    scheduleDate.setDate(now.getDate() + dayOffset);
                    scheduleDate.setHours(SCHEDULE_HOURS[i], 0, 0, 0);

                    // Skip if the time has already passed today
                    if (scheduleDate.getTime() <= now.getTime()) {
                        continue;
                    }

                    // Pick a random message
                    const msg = messages[Math.floor(Math.random() * messages.length)];

                    // Unique ID: dayOffset * 10 + slot index
                    const id = (dayOffset * 10) + i + 1;

                    notifications.notifications.push({
                        id,
                        title: msg.title,
                        body: msg.body,
                        schedule: {
                            at: scheduleDate,
                            allowWhileIdle: true,
                        },
                        channelId: 'retention',
                        smallIcon: 'ic_launcher',
                        autoCancel: true,
                    });
                }
            }

            if (notifications.notifications.length > 0) {
                await LocalNotifications.schedule(notifications);
                console.log(`NotificationService: Scheduled ${notifications.notifications.length} notifications`);
            }
        } catch (e) {
            console.error('NotificationService: Schedule failed', e);
        }
    }

    async cancelAll(): Promise<void> {
        if (!Capacitor.isNativePlatform()) return;

        try {
            const pending = await LocalNotifications.getPending();
            if (pending.notifications.length > 0) {
                await LocalNotifications.cancel(pending);
                console.log(`NotificationService: Cancelled ${pending.notifications.length} notifications`);
            }
        } catch (e) {
            console.error('NotificationService: Cancel failed', e);
        }
    }

    isInitialized(): boolean {
        return this.initialized;
    }
}

export const NotificationService = new NotificationServiceClass();
