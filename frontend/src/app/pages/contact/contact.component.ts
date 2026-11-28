import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { NgForm } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { Profile } from '../../core/models/portfolio.models';

@Component({
  selector: 'app-contact',
  templateUrl: './contact.component.html',
  styleUrls: ['./contact.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false
})
export class ContactComponent implements OnInit {
  profile: Profile | null = {
    fullName: 'Ibrahima GNINGUE',
    title: 'Développeur Full Stack & Data Specialist',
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
  copied = false;

  constructor(private api: ApiService) {}

  ngOnInit(): void {
    this.api.getProfile().subscribe({
      next: res => {
        if (res.success && res.data) {
          this.profile = res.data;
        }
      }
    });
  }

  onSubmit(form: NgForm): void {
    if (form.invalid) {
      form.control.markAllAsTouched();
      this.errorMessage = 'Veuillez corriger les champs signalés avant l’envoi.';
      return;
    }

    // Le serveur compte les caractères après suppression des espaces de début et de fin
    if (this.formData.name.trim().length < 2 || this.formData.message.trim().length < 10) {
      form.control.markAllAsTouched();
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
          this.successMessage = 'Votre message a bien été envoyé ! Je vous répondrai dans les plus brefs délais.';
          // Vide les champs et réinitialise les états touched (pas de messages d'erreur après l'envoi)
          form.resetForm({ name: '', email: '', subject: '', message: '', website: '' });
        } else {
          this.errorMessage = res.message || 'Une erreur est survenue lors de l’envoi.';
        }
      },
      error: (err) => {
        this.submitting = false;
        this.errorMessage = err.error?.message || 'Erreur lors de la communication avec le serveur.';
      }
    });
  }

  copyEmail(): void {
    const email = this.profile?.email || 'gningkhalilo49@gmail.com';
    navigator.clipboard.writeText(email).then(() => {
      this.copied = true;
      setTimeout(() => this.copied = false, 3000);
    });
  }
}
