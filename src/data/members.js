/**
 * Équipe du projet SolarDock : 1 chef (admin) + 10 membres.
 * Les codes PIN ne sont PAS définis ici (hormis le PIN initial du chef) : ils sont
 * générés automatiquement au premier lancement (voir lib/pin.js) puis stockés en base.
 */
export const CHEF_ID = 'naj';
export const CHEF_INITIAL_PIN = '2026';

export const MEMBERS = [
  { id: 'naj', name: 'Naj', role: 'CHEF' },
  { id: 'clovis', name: 'Clovis', role: 'MEMBRE' },
  { id: 'tonfo', name: 'Tonfo', role: 'MEMBRE' },
  { id: 'sibeu', name: 'Sibeu', role: 'MEMBRE' },
  { id: 'henang', name: 'Henang', role: 'MEMBRE' },
  { id: 'christian', name: 'Christian', role: 'MEMBRE' },
  { id: 'tchoffo', name: 'Tchoffo', role: 'MEMBRE' },
  { id: 'kwemi', name: 'Kwemi', role: 'MEMBRE' },
  { id: 'staelle', name: 'Staelle', role: 'MEMBRE' },
  { id: 'noubissi', name: 'Noubissi', role: 'MEMBRE' },
  { id: 'henri', name: 'Henri', role: 'MEMBRE' },
];

/** Les 10 membres proposés dans la liste de connexion (le chef n'y figure pas). */
export const REGULAR_MEMBERS = MEMBERS.filter((m) => m.role === 'MEMBRE');

export const MEMBERS_BY_ID = Object.fromEntries(MEMBERS.map((m) => [m.id, m]));

export const ROLE_LABEL = { CHEF: 'Chef de groupe', MEMBRE: 'Membre' };

export const memberName = (id) => MEMBERS_BY_ID[id]?.name ?? id;
