import { Component, OnDestroy, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { NgForm } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { Profile } from '../../core/models/portfolio.models';
import { lienTelephone, lienWhatsApp } from '../../core/constants/contact';

@Component({
  selector: 'app-contact',
  templateUrl: './contact.component.html',
  styleUrls: ['./contact.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false
})
export class ContactComponent implements OnInit, OnDestroy {
  // Coordonnées de repli (API injoignable), remplacées par celles du profil dès qu'il arrive
  profile: Profile | null = {
    fullName: 'Ibrahima GNINGUE',
    title: 'Data analyst et développeur full stack',
    bio: '',
    email: 'gningkhalilo49@gmail.com',
    phone: '+221 78 518 75 05',
    location: 'Dakar, Sénégal',
    githubUrl: 'https://github.com/IbrahimaGN',
    linkedinUrl: 'https://linkedin.com/in/ibrahima-gningue'
  };

  formData = {
    name: '',
    email: '',
    subject: '',
    message: '',
    website: '' // champ piège anti-robots (caché, doit rester vide)
  };

  submitting = false;
  successMessage = '';
  errorMessage = '';
  // Profil injoignable : coordonnées enregistrées dans le site, signalées comme hors ligne
  horsLigne = false;

  // Résultat de la dernière copie de l'adresse, écrit à côté du bouton pendant 3 secondes
  etatCopie: 'aucun' | 'faite' | 'echec' = 'aucun';
  // Texte de la zone aria-live : annonce le résultat de la copie aux lecteurs d'écran
  annonceCopie = '';
  private minuterieCopie?: ReturnType<typeof setTimeout>;

  constructor(private api: ApiService) {}

  ngOnInit(): void {
    // Sans callback d'erreur, l'échec de la requête remontait en « ERROR [object Object] » dans la console
    this.api.getPublicProfile().subscribe({
      next: res => {
        if (res.success && res.data) {
          this.profile = res.data;
        }
      },
      error: () => this.horsLigne = true
    });
  }

  ngOnDestroy(): void {
    clearTimeout(this.minuterieCopie);
  }

  get lienWhatsApp(): string {
    return lienWhatsApp(this.profile?.phone);
  }

  // Téléphone vide ou fait d'espaces : ni ligne affichée, ni lien « tel: » vide
  get telephone(): string {
    return this.profile?.phone?.trim() ?? '';
  }

  get lienTelephone(): string {
    return this.telephone ? lienTelephone(this.telephone) : '';
  }

  // Les champs redeviennent valides : l'alerte d'erreur générale n'a plus lieu d'être
  effacerErreurSiValide(form: NgForm): void {
    if (this.errorMessage && form.valid && this.saisieComplete()) {
      this.errorMessage = '';
    }
  }

  // Le serveur compte les caractères après suppression des espaces de début et de fin
  private saisieComplete(): boolean {
    return this.formData.name.trim().length >= 2 && this.formData.message.trim().length >= 10;
  }

  onSubmit(form: NgForm): void {
    if (form.invalid) {
      form.control.markAllAsTouched();
      this.successMessage = '';
      this.errorMessage = 'Corrigez les champs signalés avant l’envoi.';
      return;
    }

    if (!this.saisieComplete()) {
      form.control.markAllAsTouched();
      this.successMessage = '';
      this.errorMessage = 'Le nom (2 caractères) et le message (10 caractères) ne peuvent pas être composés uniquement d’espaces.';
      return;
    }

    this.submitting = true;
    this.errorMessage = '';
    this.successMessage = '';

    this.api.sendMessage(this.formData).subscribe({
      next: (res) => {
        this.submitting = false;
        if (res.success) {
          this.successMessage = 'Message envoyé. Je vous réponds sous 48 heures ouvrées.';
          // Vide les champs et réinitialise les états touched (pas de messages d'erreur après l'envoi)
          form.resetForm({ name: '', email: '', subject: '', message: '', website: '' });
        } else {
          this.errorMessage = res.message || 'L’envoi a échoué. Réessayez dans quelques minutes.';
        }
      },
      error: (err) => {
        this.submitting = false;
        this.errorMessage = err.error?.message || 'Le serveur ne répond pas. Réessayez plus tard ou écrivez-moi directement par e-mail.';
      }
    });
  }

  copyEmail(): void {
    const email = this.profile?.email;
    if (!email) return;
    clearTimeout(this.minuterieCopie);
    // L'API Presse-papiers peut être absente (page non sécurisée) ou refusée : l'échec est annoncé
    const copie = navigator.clipboard?.writeText(email) ?? Promise.reject();
    copie.then(
      () => {
        this.etatCopie = 'faite';
        this.annonceCopie = 'Adresse copiée';
      },
      () => {
        this.etatCopie = 'echec';
        this.annonceCopie = 'Copie impossible, sélectionnez l’adresse';
      }
    ).finally(() => {
      this.minuterieCopie = setTimeout(() => {
        this.etatCopie = 'aucun';
        this.annonceCopie = '';
      }, 3000);
    });
  }
}
