// Скануємо всі аудіофайли в папці alert-sounds (піднімаємося на 1 рівень з utils до src)
const audioFiles = import.meta.glob('../assets/audio/alert-sounds/*.{mp3,wav,ogg}', {
  eager: true,
  import: 'default'
}) as Record<string, string>;

class SoundService {
  // Конвертує PoE volume (0-300) у стандартну гучність HTMLAudioElement (0.0 - 1.0)
  private normalizeVolume(volume = 300): number {
    const clamped = Math.max(0, Math.min(300, volume));
    return clamped / 300;
  }

  // Отримує URL аудіофайлу за його ID (1-16)
  private getSoundUrl(soundId: number): string | undefined {
    const extensions = ['mp3', 'wav', 'ogg'];
    for (const ext of extensions) {
      const key = `../assets/audio/alert-sounds/${soundId}.${ext}`;
      if (audioFiles[key]) {
        return audioFiles[key];
      }
    }
    return undefined;
  }

  /**
   * Програє оригінальний звук із гри
   * @param soundId Номер звуку (1-16)
   * @param volume Гучність (0-300)
   */
  playAlertSound(soundId: number, volume = 300): void {
    const soundUrl = this.getSoundUrl(soundId);

    if (!soundUrl) {
      console.warn(`[SoundService] Аудіофайл для звуку №${soundId} не знайдено в папці assets/audio/alert-sounds/`);
      console.log('Доступні файли в Vite:', Object.keys(audioFiles));
      return;
    }

    try {
      const audio = new Audio(soundUrl);
      audio.volume = this.normalizeVolume(volume);
      audio.play().catch((err) => {
        console.error(`[SoundService] Помилка відтворення звуку №${soundId}:`, err);
      });
    } catch (err) {
      console.error(`[SoundService] Не вдалося створити аудіо елемент:`, err);
    }
  }

  // Додайте до класу SoundService:
  playCustomSound(soundUrlOrDataUrl: string, volume = 300): void {
    if (!soundUrlOrDataUrl) return;

    try {
      const audio = new Audio(soundUrlOrDataUrl);
      audio.volume = this.normalizeVolume(volume);
      audio.play().catch((err) => {
        console.error(`[SoundService] Помилка відтворення кастомного звуку:`, err);
      });
    } catch (err) {
      console.error(`[SoundService] Не вдалося створити аудіо елемент:`, err);
    }
  }
}

export const soundService = new SoundService();