import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

// Nombre de messages non lus, partagé entre le menu (badge) et les pages qui le modifient
@Injectable({
  providedIn: 'root'
})
export class MessagesNonLusService {
  private nonLusSubject = new BehaviorSubject<number>(0);
  public nonLus$ = this.nonLusSubject.asObservable();

  definir(nombre: number): void {
    this.nonLusSubject.next(Math.max(0, nombre));
  }
}
