import type { GameState } from '../data/gameState';
import { isPermissionGranted, requestPermission, sendNotification } from '@tauri-apps/plugin-notification';

export const MOTIVATIONAL_MESSAGES = [
  "Tu maná cognitivo está al máximo. ¡Es hora de forjar tu mente!",
  "El conocimiento es poder. Invierte unos minutos en tu grimorio hoy.",
  "Un hechicero no nace, se hace con práctica constante. ¡A estudiar!",
  "La bóveda aguarda nuevos saberes. ¿Qué descubrirás hoy?",
  "Tus habilidades subirán de nivel si le dedicas tiempo al estudio. ¡Vamos!"
];

class NotificationService {
  private intervalId: number | null = null;
  private isTauri = typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window;

  async requestPerms(): Promise<boolean> {
    if (this.isTauri) {
      let permissionGranted = await isPermissionGranted();
      if (!permissionGranted) {
        const permission = await requestPermission();
        permissionGranted = permission === 'granted';
      }
      return permissionGranted;
    } else {
      if (!('Notification' in window)) return false;
      if (Notification.permission === 'granted') return true;
      const permission = await Notification.requestPermission();
      return permission === 'granted';
    }
  }

  startDailyCheck(gameState: GameState) {
    if (this.intervalId) {
      window.clearInterval(this.intervalId);
    }

    // Check every 10 minutes (600,000 ms)
    this.intervalId = window.setInterval(() => this.checkAndNotify(gameState), 600000);
    
    // Run one check immediately on startup
    this.checkAndNotify(gameState);
  }

  private checkAndNotify(gameState: GameState) {
    if (!this.isTauri && (!('Notification' in window) || Notification.permission !== 'granted')) return;
    if (!gameState.player.studyReminderTime) return;

    const now = new Date();
    const todayStr = now.toLocaleDateString();
    const lastNotified = localStorage.getItem('opl_last_notification_date');

    // Prevent spamming: only one notification per day
    if (lastNotified === todayStr) return;

    const currentHour = now.getHours();
    let shouldNotify = false;

    switch (gameState.player.studyReminderTime) {
      case 'morning':
        // 8 AM to 11 AM
        if (currentHour >= 8 && currentHour < 12) shouldNotify = true;
        break;
      case 'midday':
        // 12 PM to 5 PM
        if (currentHour >= 12 && currentHour < 17) shouldNotify = true;
        break;
      case 'evening':
        // 8 PM (20:00) to 11 PM
        if (currentHour >= 20 && currentHour <= 23) shouldNotify = true;
        break;
    }

    if (shouldNotify) {
      const msg = MOTIVATIONAL_MESSAGES[Math.floor(Math.random() * MOTIVATIONAL_MESSAGES.length)];
      this.sendPushNotification(msg);
      localStorage.setItem('opl_last_notification_date', todayStr);
    }
  }

  private sendPushNotification(msg: string) {
    if (this.isTauri) {
      sendNotification({ title: 'Santuario del Conocimiento', body: msg });
    } else {
      try {
        new Notification('Santuario del Conocimiento', { body: msg, icon: '/favicon.ico' });
      } catch (e) {
        console.error('Error enviando notificación:', e);
      }
    }
  }
}

export const notificationService = new NotificationService();
