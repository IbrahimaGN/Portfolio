import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';

import { IconeComponent } from './icone/icone.component';
import { CarteProjetComponent } from './carte-projet/carte-projet.component';

// Éléments communs au site public (AppModule) et à l'administration (AdminModule, chargé à la demande)
@NgModule({
  imports: [RouterModule],
  declarations: [IconeComponent, CarteProjetComponent],
  exports: [IconeComponent, CarteProjetComponent]
})
export class SharedModule {}
