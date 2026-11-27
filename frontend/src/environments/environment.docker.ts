// Build Docker (docker-compose.yml racine) : l'API est appelée en relatif,
// Nginx proxifie /api/ vers le conteneur backend (http://backend:5000/api/).
export const environment = {
  production: true,
  apiUrl: '/api'
};
