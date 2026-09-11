import i18n from '../i18n';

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
      console.warn(i18n.t('soundService.notFoundWarn', { id: soundId }));
      console.log(i18n.t('soundService.availableFilesLog'), Object.keys(audioFiles));
      return;
    }

    try {
      const audio = new Audio(soundUrl);
      audio.volume = this.normalizeVolume(volume);
      audio.play().catch((err) => {
        console.error(i18n.t('soundService.playAlertError', { id: soundId }), err);
      });
    } catch (err) {
      console.error(i18n.t('soundService.createAudioError'), err);
    }
  }

  playCustomSound(soundUrlOrDataUrl: string, volume = 300): void {
    if (!soundUrlOrDataUrl) return;

    try {
      const audio = new Audio(soundUrlOrDataUrl);
      audio.volume = this.normalizeVolume(volume);
      audio.play().catch((err) => {
        console.error(i18n.t('soundService.playCustomError'), err);
      });
    } catch (err) {
      console.error(i18n.t('soundService.createAudioError'), err);
    }
  }
}

export const soundService = new SoundService();