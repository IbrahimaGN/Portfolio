import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';

import { IconeComponent } from './icone/icone.component';
import { CarteProjetComponent } from './carte-projet/carte-projet.component';
import { CarteProjetSqueletteComponent } from './carte-projet/carte-projet-squelette.component';
import { ApparitionDirective } from './animations/apparition.directive';
import { InclinaisonDirective } from './animations/inclinaison.directive';
import { MagnetiqueDirective } from './animations/magnetique.directive';
import { CompteurDirective } from './animations/compteur.directive';
import { ParallaxeDirective } from './animations/parallaxe.directive';

// Directives d'animation : réservées au site public (l'administration reste sobre)
const ANIMATIONS = [ApparitionDirective, InclinaisonDirective, MagnetiqueDirective, CompteurDirective, ParallaxeDirective];

// Éléments communs au site public (AppModule) et à l'administration (AdminModule, chargé à la demande)
@NgModule({
  imports: [RouterModule],
  declarations: [IconeComponent, CarteProjetComponent, CarteProjetSqueletteComponent, ...ANIMATIONS],
  exports: [IconeComponent, CarteProjetComponent, CarteProjetSqueletteComponent, ...ANIMATIONS]
})
export class SharedModule {}
