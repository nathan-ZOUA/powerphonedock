import { CHEF_INITIAL_PIN, MEMBERS } from '../data/members';

export const isValidPin = (pin) => /^\d{4}$/.test(pin);

/** Génère un code à 4 chiffres (1000-9999) avec un générateur cryptographique. */
export function randomPin(exclude = []) {
  let pin;
  do {
    const n = (crypto.getRandomValues(new Uint32Array(1))[0] % 9000) + 1000;
    pin = String(n);
  } while (exclude.includes(pin));
  return pin;
}

/** Utilisateurs initiaux : PIN du chef = 2026, PIN uniques générés pour les 10 membres. */
export function buildSeedUsers() {
  const used = [CHEF_INITIAL_PIN];
  return MEMBERS.map((m) => {
    let pin = CHEF_INITIAL_PIN;
    if (m.role !== 'CHEF') {
      pin = randomPin(used);
      used.push(pin);
    }
    return { id: m.id, name: m.name, role: m.role, pin };
  });
}
