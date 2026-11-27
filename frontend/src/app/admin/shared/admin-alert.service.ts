import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export interface AlerteAdmin {
  message: string;
  succes: boolean;
}

// Notifications de l'administration (remplace les copies de showAlert des composants)
@Injectable({
  providedIn: 'root'
})
export class AdminAlertService {
  private alerteSubject = new BehaviorSubject<AlerteAdmin | null>(null);
  public alerte$ = this.alerteSubject.asObservable();

  private minuteur?: ReturnType<typeof setTimeout>;

  afficher(message: string, succes: boolean, duree = 4000): void {
    clearTimeout(this.minuteur);
    this.alerteSubject.next({ message, succes });
    this.minuteur = setTimeout(() => this.fermer(), duree);
  }

  succes(message: string): void {
    this.afficher(message, true);
  }

  erreur(message: string): void {
    // Les erreurs restent affichées un peu plus longtemps
    this.afficher(message, false, 6000);
  }

  // Affiche le message renvoyé par l'API ({ success: false, message }) ou, à défaut, le message fourni
  erreurHttp(err: any, messageParDefaut: string): void {
    const messageServeur = err?.error?.message;
    this.erreur(typeof messageServeur === 'string' && messageServeur ? messageServeur : messageParDefaut);
  }

  fermer(): void {
    clearTimeout(this.minuteur);
    this.alerteSubject.next(null);
  }
}
