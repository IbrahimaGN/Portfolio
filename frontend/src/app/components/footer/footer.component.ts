import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { ApiService } from '../../services/api.service';
import { Profile } from '../../core/models/portfolio.models';

@Component({
  selector: 'app-footer',
  template: `
    <footer class="footer-wrapper">
      <div class="container">
        <div class="glass-card footer-content">
          <div class="footer-top">
            <div class="footer-brand">
              <h3>Ibgn<span class="text-gradient">.devData</span></h3>
              <!-- <p class="footer-bio">{{ profile?.bio || 'Développeur Full Stack passionné par la création d’expériences web modernes, performantes et intuitives.' }}</p> -->
            </div>

            <div class="footer-socials">
              <a *ngIf="profile?.githubUrl" [href]="profile?.githubUrl" target="_blank" rel="noopener noreferrer" class="social-icon" title="GitHub">
                <i class="fa-brands fa-github"></i>
              </a>
              <a *ngIf="profile?.linkedinUrl" [href]="profile?.linkedinUrl" target="_blank" rel="noopener noreferrer" class="social-icon" title="LinkedIn">
                <i class="fa-brands fa-linkedin-in"></i>
              </a>
              <a href="https://wa.me/221785187505" target="_blank" rel="noopener noreferrer" class="social-icon" title="WhatsApp">
                <i class="fa-brands fa-whatsapp"></i>
              </a>
              <a *ngIf="profile?.twitterUrl" [href]="profile?.twitterUrl" target="_blank" rel="noopener noreferrer" class="social-icon" title="Twitter / X">
                <i class="fa-brands fa-x-twitter"></i>
              </a>
              <a *ngIf="profile?.email" [href]="'mailto:' + profile?.email" class="social-icon" title="Envoyer un email">
                <i class="fa-solid fa-envelope"></i>
              </a>
            </div>
          </div>

          <div class="footer-divider"></div>

          <div class="footer-bottom">
            <p>&copy; {{ currentYear }} {{ profile?.fullName || 'Ibgn' }}. Tous droits réservés.</p>
            <p *ngIf="erreurProfil" class="footer-offline">
              <i class="fa-solid fa-wifi" aria-hidden="true"></i> Liens de profil indisponibles pour le moment.
            </p>
            <!-- <p class="footer-built">Propulsé par <span class="text-gradient font-bold">Angular & Node.js</span> • Docker Ready</p> -->
          </div>
        </div>
      </div>
    </footer>
  `,
  styles: [`
    .footer-wrapper {
      margin-top: 5rem;
      padding-bottom: 2rem;

      @media (max-width: 768px) {
        margin-top: 3.5rem;
        padding-bottom: 1.5rem;
      }
    }
    .footer-content {
      padding: 2.5rem 2rem 1.5rem;

      @media (max-width: 768px) {
        padding: 1.75rem 1.25rem 1.25rem;
      }
    }
    .footer-top {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 2rem;
      flex-wrap: wrap;

      @media (max-width: 640px) {
        flex-direction: column;
        align-items: center;
        text-align: center;
        gap: 1.25rem;
      }
    }
    .footer-brand {
      max-width: 450px;
      h3 {
        font-size: 1.5rem;
        margin-bottom: 0.5rem;
      }
      .footer-bio {
        color: var(--text-muted);
        font-size: 0.9rem;
      }
    }
    .footer-socials {
      display: flex;
      gap: 0.75rem;
      flex-wrap: wrap;
      justify-content: center;
    }
    .social-icon {
      width: 2.5rem;
      height: 2.5rem;
      display: flex;
      align-items: center;
      justify-content: center;
      background: var(--bg-tertiary);
      border: 1px solid var(--glass-border);
      border-radius: 0.625rem;
      color: var(--text-secondary);
      font-size: 1.1rem;
      transition: all 0.2s;

      &:hover {
        background: var(--gradient-main);
        color: #ffffff;
        transform: translateY(-3px);
        border-color: transparent;
      }
    }
    .footer-divider {
      height: 1px;
      background: var(--glass-border);
      margin: 2rem 0 1.25rem;

      @media (max-width: 640px) {
        margin: 1.25rem 0 1rem;
      }
    }
    .footer-bottom {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 1rem;
      font-size: 0.85rem;
      color: var(--text-muted);

      @media (max-width: 640px) {
        justify-content: center;
        text-align: center;
      }
    }
    .font-bold {
      font-weight: 700;
    }
    .footer-offline {
      font-size: 0.8rem;
      color: var(--text-warning);
    }
  `],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false
})
export class FooterComponent implements OnInit {
  profile: Profile | null = null;
  erreurProfil = false;
  currentYear = new Date().getFullYear();

  constructor(private api: ApiService) {}

  ngOnInit(): void {
    this.api.getProfile().subscribe({
      next: res => {
        if (res.success && res.data) {
          this.profile = res.data;
        }
      },
      error: () => this.erreurProfil = true
    });
  }
}
