// Coordonnées communes au site public (accueil, contact, pied de page).

// Numéro WhatsApp de repli (indicatif compris, chiffres seulement), utilisé
// quand le profil de l'API ne fournit pas de téléphone exploitable.
export const WHATSAPP_REPLI = '221785187505';

// Lien WhatsApp construit à partir du téléphone du profil : chiffres seulement,
// « 00 » international retiré (« +221 78 518 75 05 » ou « 00221… » -> 221785187505).
// Sans indicatif (moins de 11 chiffres), un numéro sénégalais à 9 chiffres commençant
// par 7 reçoit l'indicatif 221 ; tout autre numéro court retombe sur le numéro de repli.
export function lienWhatsApp(telephone?: string | null): string {
  let chiffres = (telephone ?? '').trim().replace(/\D/g, '');
  if (chiffres.startsWith('00')) {
    chiffres = chiffres.slice(2);
  }
  if (chiffres.length < 11) {
    chiffres = /^7\d{8}$/.test(chiffres) ? '221' + chiffres : '';
  }
  return `https://wa.me/${chiffres || WHATSAPP_REPLI}`;
}

// Lien d'appel : chiffres seulement, précédés d'un « + » s'il y en avait un en tête
export function lienTelephone(telephone: string): string {
  const numero = telephone.trim();
  return 'tel:' + (numero.startsWith('+') ? '+' : '') + numero.replace(/\D/g, '');
}
