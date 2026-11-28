import { provideZoneChangeDetection } from '@angular/core';
import { platformBrowser } from '@angular/platform-browser';
import { AppModule } from './app/app.module';

// Depuis Angular 21, la détection de changements par zone.js doit être déclarée explicitement
// (sinon l'application démarre en mode « zoneless »)
platformBrowser().bootstrapModule(AppModule, { applicationProviders: [provideZoneChangeDetection()] })
  .catch(err => console.error(err));
