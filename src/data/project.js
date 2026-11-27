/** Calendrier du projet SolarDock : du 07/11/2026 au 05/02/2027 (13 semaines). */
export const PROJECT_START = new Date(2026, 10, 7); // 7 novembre 2026 (samedi)
export const TOTAL_WEEKS = 13;

/** Jalons : `week` = semaine de fin (la date est dérivée : fin de semaine). */
export const MILESTONES = [
  { id: 'J1', week: 3, label: 'Conception & Spécifications' },
  { id: 'J2', week: 6, label: 'Prototypes & Maquette' },
  { id: 'J3', week: 10, label: 'Câblage & Intégration' },
  { id: 'J4', week: 11, label: 'Tests de bout en bout' },
  { id: 'J5', week: 13, label: 'Soutenance & Livraison' },
];

export const PARTS = {
  1: 'Coordination et achats',
  2: 'Mécanique',
  3: 'Énergie solaire, stockage, distribution DC',
  4: 'Électronique de commande, câblage, IHM',
  5: 'Systèmes embarqués (ESP32), IoT MQTT, application web',
};
