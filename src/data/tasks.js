/**
 * Les 61 tâches du projet SolarDock (pré-chargées).
 * `key` est l'identifiant sûr utilisé en base (ex. "1.1" -> "t1_1").
 */

/**
 * Sous-tâches : chaque étape d'exécution (`details`) devient une sous-tâche
 * planifiée sur une portion de la plage de la tâche (répartition régulière).
 * Ex. tâche S1–S3 avec 3 étapes -> S1, S2, S3 ; tâche S1–S13 -> S1–S4, S5–S8, S9–S13.
 */
function buildSubtasks(start, end, details) {
  const span = end - start + 1;
  const n = details.length;
  return details.map((label, idx) => {
    const s = start + Math.floor((idx * span) / n);
    const e = Math.max(s, start + Math.floor(((idx + 1) * span) / n) - 1);
    return { idx, label, start: s, end: e };
  });
}

const T = (id, title, start, end, assignees, deliverable, details) => ({
  id,
  key: `t${id.replace('.', '_')}`,
  part: Number(id.split('.')[0]),
  title,
  start,
  end,
  assignees,
  deliverable,
  details,
  subtasks: buildSubtasks(start, end, details),
});

/** Vrai si la plage [start, end] couvre la semaine `w`. */
export const coversWeek = (item, w) => item.start <= w && w <= item.end;

/** Libellé court d'une plage de semaines. */
export const weekRange = (item) => (item.start === item.end ? `S${item.start}` : `S${item.start}–S${item.end}`);

export const TASKS = [
  // ───────── Partie 1 — Coordination et achats ─────────
  T('1.1', 'Contrôle et vérification', 1, 13, ['naj'],
    'Planning suivi, comptes rendus, procès-verbaux de réception, cahier de recette, dossier final et démo.',
    [
      'Tenir à jour le planning Gantt/PERT et le chemin critique ; animer le point d\'avancement hebdomadaire (bilan du jeudi).',
      'Rédiger les comptes rendus de réunion et les procès-verbaux de réception à chaque jalon J1 à J5.',
      'Construire le cahier de recette (cas de test PASS/FAIL), assembler le dossier final et préparer la démonstration.',
    ]),
  T('1.2', 'Cahier des charges', 1, 3, ['tonfo'],
    'Cahier des charges fonctionnel et procès-verbal de lancement.',
    [
      'Recueillir les besoins : 15 casiers, recharge solaire, authentification par empreinte et paiement.',
      'Rédiger les exigences fonctionnelles et non fonctionnelles avec leurs critères d\'acceptation.',
      'Faire valider le document en réunion et signer le procès-verbal de lancement avant le jalon J1.',
    ]),
  T('1.3', 'Achats (BOM, devis, commandes, artisan)', 1, 9, ['sibeu'],
    'BOM chiffrée, tableau comparatif des devis, bons de commande, suivi des dépenses.',
    [
      'Établir la BOM chiffrée à partir des plans et des calculs des parties mécanique, énergie et électronique.',
      'Comparer au moins deux devis par poste puis émettre les bons de commande validés par le chef.',
      'Suivre les délais de livraison, la réception du matériel et le budget consommé ; coordonner l\'artisan.',
    ]),

  // ───────── Partie 2 — Mécanique ─────────
  T('2.1', 'Modèle 3D complet + simulation des portes', 1, 3, ['naj', 'tonfo'],
    'Fichier Fusion 360 complet et animation des portes.',
    [
      'Modéliser la structure des 15 casiers dans Fusion 360 (composants, paramètres, cotes de référence).',
      'Créer les liaisons pivot des portes avec leurs limites angulaires.',
      'Simuler l\'ouverture et la fermeture, vérifier les interférences et exporter l\'animation.',
    ]),
  T('2.2', 'Plans 2D cotés', 3, 3, ['henang'],
    'Dossier de plans.',
    [
      'Générer les mises en plan 2D depuis le modèle 3D (vues, coupes, cotation).',
      'Compléter cartouches, tolérances et nomenclature, puis exporter le dossier en PDF.',
    ]),
  T('2.3', 'Liste des pièces et plan de débit', 3, 4, ['sibeu', 'kwemi'],
    'Plan de débit.',
    [
      'Extraire du modèle 3D la liste des pièces avec dimensions et matériaux.',
      'Optimiser le plan de débit pour limiter les chutes et le coût matière.',
    ]),
  T('2.4', 'Maquette 1:1 d\'un casier', 3, 6, ['tchoffo', 'kwemi'],
    'Maquette fonctionnelle.',
    [
      'Fabriquer un casier à l\'échelle 1:1 (structure, porte, charnières).',
      'Tester l\'ergonomie, le jeu de la porte, l\'emplacement de la serrure et de la charge.',
      'Consigner les corrections à reporter dans le modèle 3D.',
    ]),
  T('2.5', 'Gabarit de perçage des serrures', 6, 6, ['sibeu'],
    'Gabarit.',
    [
      'Concevoir un gabarit reproduisant l\'entraxe de perçage des serrures.',
      'Le fabriquer et le valider sur la maquette avant usage sur les 15 casiers.',
    ]),
  T('2.6', 'Supports internes (conception + fabrication)', 3, 7, ['henang', 'staelle'],
    'Supports prêts.',
    [
      'Concevoir les supports internes (électronique, relais, convertisseurs) adaptés à chaque casier.',
      'Fabriquer les supports et contrôler perçages et ajustage.',
    ]),
  T('2.7', 'Kit d\'accessoires (goulottes, joints)', 5, 7, ['kwemi'],
    'Kit d\'accessoires.',
    [
      'Lister goulottes, joints et passe-câbles nécessaires aux 15 casiers.',
      'Découper et assembler le kit en assurant l\'étanchéité et la protection des câbles.',
    ]),
  T('2.8', 'Fixation des 15 serrures', 7, 9, ['henang', 'tchoffo', 'staelle', 'henri'],
    '15 serrures ancrées.',
    [
      'Positionner chaque serrure avec le gabarit de perçage.',
      'Percer, fixer et ancrer les 15 serrures ; aligner gâche et pêne.',
      'Contrôler manuellement l\'ouverture et la fermeture de chaque porte.',
    ]),
  T('2.9', 'Pose des supports et accessoires', 8, 10, ['sibeu', 'henri'],
    'Supports et accessoires posés.',
    [
      'Poser les supports internes et les accessoires dans chaque casier.',
      'Vérifier la tenue mécanique et l\'accessibilité pour le câblage.',
    ]),
  T('2.10', 'Pose du mât et du cadre panneau', 9, 10, ['henri'],
    'Mât installé.',
    [
      'Fixer le mât et le cadre porte-panneau sur la structure (visserie, stabilité).',
      'Contrôler l\'aplomb, l\'orientation et la tenue au vent.',
    ]),
  T('2.11', 'Réalisation de la signalétique', 6, 8, ['staelle'],
    'Étiquettes prêtes.',
    [
      'Concevoir la signalétique : numéros de casiers, consignes d\'usage, pictogrammes.',
      'Imprimer et découper des étiquettes durables.',
    ]),
  T('2.12', 'Pose de la signalétique', 10, 10, ['tchoffo'],
    'Borne signalisée.',
    [
      'Coller ou fixer les étiquettes sur les casiers et sur la borne.',
      'Contrôler la lisibilité et l\'alignement.',
    ]),
  T('2.13', 'Ajustements après câblage', 11, 12, ['henang', 'henri'],
    'Structure ajustée.',
    [
      'Relever les interférences apparues lors du câblage (passages de câbles, encombrement).',
      'Reprendre perçages, supports et goulottes, puis revalider la structure.',
    ]),
  T('2.14', 'Essais de fatigue des portes', 11, 13, ['naj'],
    'Rapport d\'essais.',
    [
      'Définir le protocole : nombre de cycles, cadence et critères d\'acceptation.',
      'Cycler les 15 portes ; contrôler le jeu, l\'alignement gâche/pêne et la tenue des fixations.',
      'Rédiger le rapport d\'essais.',
    ]),

  // ───────── Partie 3 — Énergie solaire, stockage, distribution DC ─────────
  T('3.1', 'Bilan de puissance', 1, 1, ['christian'],
    'Bilan de puissance.',
    [
      'Lister les charges (15 casiers, ESP32, Raspberry Pi, tablette, lecteur) avec puissance et durée d\'usage.',
      'Calculer l\'énergie journalière et la puissance crête.',
    ]),
  T('3.2', 'Calculs panneau, batterie, câbles', 1, 3, ['tchoffo', 'kwemi'],
    'Dossier de calculs.',
    [
      'Dimensionner panneau et batterie selon le bilan, l\'ensoleillement et l\'autonomie visée.',
      'Calculer sections de câbles, chutes de tension et protections (fusibles).',
    ]),
  T('3.3', 'Schéma unifilaire du réseau DC', 3, 4, ['tonfo'],
    'Schéma unifilaire.',
    [
      'Dessiner le schéma panneau, régulateur, batterie puis distribution 5 V / 12 V.',
      'Indiquer protections, sections et repères ; valider en revue.',
    ]),
  T('3.4', 'Essais du kit solaire (Voc, Isc)', 6, 6, ['sibeu'],
    'Rapport d\'essais.',
    [
      'Mesurer la tension à vide (Voc) et le courant de court-circuit (Isc) du panneau en plein soleil.',
      'Comparer aux données constructeur et consigner les résultats.',
    ]),
  T('3.5', 'Chaîne panneau, MPPT, batterie sur table', 7, 8, ['christian', 'noubissi'],
    'Chaîne solaire sur table.',
    [
      'Câbler panneau, régulateur MPPT et batterie sur table.',
      'Vérifier polarités et réglages du MPPT, puis le bon fonctionnement de la chaîne.',
    ]),
  T('3.6', 'Courbes de charge et de décharge', 8, 8, ['christian', 'noubissi'],
    'Courbes d\'essais.',
    [
      'Réaliser des cycles de charge et de décharge avec relevés réguliers.',
      'Tracer les courbes et en déduire l\'autonomie réelle.',
    ]),
  T('3.7', 'Banc de distribution 5 V (15 charges)', 6, 9, ['naj', 'clovis'],
    'Banc de distribution.',
    [
      'Régler l\'alimentation de laboratoire en CC/CV avec limitation de courant.',
      'Raccorder les convertisseurs Buck 5 V et 15 charges factices.',
      'Mesurer tension, courant et échauffement sous charge.',
    ]),
  T('3.8', 'Préparation des câbles DC', 6, 9, ['staelle'],
    'Câbles DC prêts.',
    [
      'Couper, sertir et repérer les câbles DC aux longueurs requises.',
      'Contrôler les sertissages et la continuité.',
    ]),
  T('3.9', 'Fixation batterie et régulateur', 9, 9, ['henri'],
    'Bac batterie installé.',
    [
      'Fixer le bac batterie et le régulateur dans la borne.',
      'Câbler les protections et vérifier la ventilation.',
    ]),
  T('3.10', 'Bus DC et convertisseurs 15 casiers', 9, 10, ['sibeu', 'tchoffo', 'kwemi', 'staelle'],
    'Bus de recharge sous tension.',
    [
      'Installer le bus DC et les convertisseurs desservant les 15 casiers.',
      'Contrôler la tension à vide puis sous charge sur chaque sortie avant la mise sous tension finale.',
    ]),
  T('3.11', 'Câblage panneau, régulateur le long du mât', 9, 10, ['tonfo'],
    'Liaison solaire posée.',
    [
      'Tirer et fixer la liaison solaire le long du mât (protection UV, étanchéité).',
      'Raccorder au régulateur et vérifier polarité et tension.',
    ]),
  T('3.12', 'Essais d\'endurance en charge maximale', 11, 12, ['henri'],
    'Rapport thermique et autonomie.',
    [
      'Faire fonctionner la borne en charge maximale avec relevés de température et d\'autonomie.',
      'Analyser les résultats et corriger les points chauds.',
    ]),
  T('3.13', 'Notice d\'utilisation et de maintenance', 11, 12, ['henang', 'tchoffo', 'kwemi'],
    'Notice.',
    [
      'Rédiger la notice : utilisation, recharge, entretien, dépannage et consignes de sécurité.',
      'Ajouter schémas et photos, puis relire.',
    ]),

  // ───────── Partie 4 — Électronique de commande, câblage, IHM ─────────
  T('4.1', 'Schémas de câblage (relais, serrures)', 1, 3, ['clovis'],
    'Schémas électriques.',
    [
      'Dessiner les schémas de câblage des relais et des gâches (alimentation séparée, diode de roue libre).',
      'Repérer bornes et fils, puis faire valider par le chef.',
    ]),
  T('4.2', 'Schéma du circuit de détection', 1, 3, ['christian'],
    'Schéma des capteurs.',
    [
      'Concevoir le circuit de détection (fin de course, pull-up, anti-rebond) pour chaque casier.',
      'Documenter le brochage et le repérage.',
    ]),
  T('4.3', 'Prototype d\'un casier sur table', 5, 7, ['henang', 'henri'],
    'Casier prototype.',
    [
      'Monter sur table un casier complet : gâche, relais, capteur et ESP32.',
      'Tester une séquence complète d\'ouverture et de fermeture.',
    ]),
  T('4.4', 'Mesure du courant d\'appel de la gâche', 7, 7, ['henang'],
    'Rapport d\'essai du casier.',
    [
      'Mesurer le courant d\'appel de la gâche à l\'ouverture (multimètre ou oscilloscope).',
      'Vérifier la compatibilité avec le relais et l\'alimentation.',
    ]),
  T('4.5', 'Essais des capteurs (platine, maquette)', 5, 7, ['clovis'],
    'Rapport d\'essais capteurs.',
    [
      'Tester les capteurs sur platine d\'essai puis sur la maquette.',
      'Valider seuils, rebonds et fiabilité de détection.',
    ]),
  T('4.6', 'Essais lecteur d\'empreintes et paiement sur PC', 6, 8, ['naj', 'christian'],
    'Rapport d\'essais IHM.',
    [
      'Raccorder le lecteur via USB-TTL (UART, port COM) et tester enrôlement et reconnaissance.',
      'Simuler le paiement sur PC et consigner les résultats.',
    ]),
  T('4.7', 'Faisceaux serrures et alimentation', 7, 8, ['henang', 'henri'],
    'Faisceaux repérés.',
    [
      'Fabriquer les faisceaux d\'alimentation et de commande des serrures.',
      'Repérer et tester chaque faisceau.',
    ]),
  T('4.8', 'Faisceaux capteurs', 7, 8, ['christian', 'noubissi'],
    'Faisceaux repérés.',
    [
      'Fabriquer les faisceaux des capteurs avec repérage clair.',
      'Tester la continuité de chaque faisceau.',
    ]),
  T('4.9', 'Câblage des casiers 1 à 8', 9, 10, ['sibeu', 'tchoffo'],
    'Casiers 1-8 câblés.',
    [
      'Câbler les casiers 1 à 8 : serrure, relais et alimentation.',
      'Contrôler chaque liaison avant raccordement.',
    ]),
  T('4.10', 'Câblage des casiers 9 à 15', 9, 10, ['kwemi', 'staelle'],
    'Casiers 9-15 câblés.',
    [
      'Câbler les casiers 9 à 15 : serrure, relais et alimentation.',
      'Contrôler chaque liaison avant raccordement.',
    ]),
  T('4.11', 'Câblage des capteurs des 15 casiers', 9, 10, ['naj', 'clovis', 'christian'],
    'Capteurs câblés.',
    [
      'Câbler les capteurs des 15 casiers (contacts NO/NC, résistances de pull-up).',
      'Séparer câbles de puissance (12 V / 5 V) et signaux capteurs ; repérer chaque ligne.',
    ]),
  T('4.12', 'Fixation et alimentation de la tablette', 9, 10, ['staelle'],
    'Tablette fixée et alimentée.',
    [
      'Fixer la tablette sur la façade de la borne.',
      'L\'alimenter et soigner le passage des câbles.',
    ]),
  T('4.13', 'Installation lecteur d\'empreintes et paiement', 9, 10, ['christian'],
    'Lecteur et paiement posés.',
    [
      'Installer le lecteur d\'empreintes et le module de paiement sur la borne.',
      'Raccorder, alimenter et tester la communication.',
    ]),
  T('4.14', 'Tests de continuité et d\'isolement', 10, 10, ['naj', 'clovis'],
    'Fiche d\'essais.',
    [
      'Tester la continuité hors tension et rechercher les courts-circuits avant la mise sous tension.',
      'Contrôler l\'isolement, valider individuellement les 15 serrures et remplir la fiche d\'essais.',
    ]),

  // ───────── Partie 5 — Systèmes embarqués, IoT MQTT, application web ─────────
  T('5.1', 'Spécification du protocole IoT (MQTT, JSON)', 2, 4, ['naj'],
    'Document de spécification.',
    [
      'Définir l\'arborescence des topics MQTT, les niveaux de QoS et l\'usage de Retained/LWT.',
      'Spécifier les trames JSON et la machine d\'états des 15 casiers.',
      'Rédiger et faire relire le document de spécification.',
    ]),
  T('5.2', 'Firmware ESP32 : commande des 15 relais', 3, 6, ['naj'],
    'Code de commande des gâches.',
    [
      'Définir le brochage GPIO de l\'ESP32 pour les 15 relais (logique Active Low).',
      'Implémenter une impulsion non bloquante de 1 seconde avec millis() (sans delay).',
      'Tester l\'ouverture individuelle de chaque gâche.',
    ]),
  T('5.3', 'Firmware ESP32 : capteurs et courant', 5, 8, ['clovis'],
    'Code de télémétrie.',
    [
      'Lire les capteurs de porte et la mesure de courant.',
      'Formater et publier la télémétrie selon la spécification.',
    ]),
  T('5.4', 'Firmware ESP32 : watchdog et sécurité', 7, 9, ['noubissi'],
    'Module de sécurité embarqué.',
    [
      'Activer le watchdog et gérer les redémarrages propres.',
      'Mettre en place les sécurités : limite de durée d\'impulsion, état sûr en cas de perte de communication.',
    ]),
  T('5.5', 'Firmware ESP32 : Wi-Fi et MQTT', 5, 8, ['tonfo'],
    'Code de communication.',
    [
      'Gérer la connexion Wi-Fi avec reconnexion automatique.',
      'Implémenter le client MQTT : abonnement aux commandes, publication d\'état, LWT.',
    ]),
  T('5.6', 'Raspberry Pi, Linux et Mosquitto', 4, 6, ['naj'],
    'Raspberry Pi opérationnel avec MQTT.',
    [
      'Installer Raspberry Pi OS Lite, configurer SSH sécurisé et IP statique.',
      'Installer et sécuriser Mosquitto (authentification, service systemd).',
    ]),
  T('5.7', 'Passerelle MQTT vers ESP32', 6, 9, ['tonfo'],
    'Passerelle déployée.',
    [
      'Développer la passerelle relayant les commandes et les états entre l\'application et l\'ESP32.',
      'La déployer en service sur le Raspberry Pi et vérifier sa robustesse.',
    ]),
  T('5.8', 'API locale', 8, 10, ['naj'],
    'API documentée.',
    [
      'Concevoir l\'API REST (GET /casiers, POST /casiers/:id/open) et le pont vers MQTT.',
      'Documenter en OpenAPI/Swagger et gérer proprement les erreurs HTTP.',
    ]),
  T('5.9', 'Pilote du lecteur d\'empreintes', 8, 10, ['clovis'],
    'Pilote opérationnel.',
    [
      'Écrire le pilote d\'enrôlement et de reconnaissance d\'empreintes.',
      'L\'exposer à l\'API locale et le tester.',
    ]),
  T('5.10', 'Pilote du module de paiement', 8, 10, ['noubissi'],
    'Pilote opérationnel.',
    [
      'Écrire le pilote du module de paiement.',
      'L\'exposer à l\'API locale et le tester sur le parcours complet.',
    ]),
  T('5.11', 'Interface usager sur la tablette', 9, 11, ['naj', 'tonfo'],
    'Interface usager.',
    [
      'Concevoir une interface tactile en mode kiosque (gros boutons, retour visuel, timeout d\'inactivité).',
      'Implémenter le parcours : authentification (empreinte/paiement) puis sélection du casier.',
    ]),
  T('5.12', 'Synchronisation avec l\'application web', 9, 11, ['tonfo', 'noubissi'],
    'Application web connectée à la borne.',
    [
      'Synchroniser l\'état des casiers entre la borne et l\'application web.',
      'Gérer le mode dégradé en cas de coupure réseau.',
    ]),
  T('5.13', 'Journal des événements', 9, 11, ['naj', 'noubissi'],
    'Journal consultable.',
    [
      'Définir le format des journaux (timestamp, casier_id, type_event, niveau, payload).',
      'Stocker en SQLite avec rotation des logs et exposer la consultation.',
    ]),
  T('5.14', 'Firmware chargé sur la borne réelle', 10, 11, ['clovis'],
    'ESP32 en service dans la borne.',
    [
      'Flasher l\'ESP32 installé dans la borne avec le firmware consolidé.',
      'Vérifier le fonctionnement sur les 15 casiers réels.',
    ]),
  T('5.15', 'Tests de bout en bout', 11, 11, ['naj', 'clovis', 'tonfo', 'noubissi'],
    'Rapport de tests d\'intégration.',
    [
      'Valider le scénario complet : paiement/empreinte, déverrouillage puis charge.',
      'Tester les scénarios dégradés (coupure Wi-Fi, porte restée ouverte, batterie faible).',
      'Consigner les résultats PASS/FAIL dans le rapport.',
    ]),
  T('5.16', 'Réduction des latences', 12, 13, ['tonfo'],
    'Code stabilisé.',
    [
      'Mesurer les latences de bout en bout et identifier les goulots d\'étranglement.',
      'Optimiser et stabiliser le code.',
    ]),
  T('5.17', 'Documentation et guide développeur', 12, 13, ['naj'],
    'Guide développeur.',
    [
      'Documenter l\'architecture complète (ESP32, Raspberry Pi, MQTT, API, application web).',
      'Rédiger le guide de déploiement et les commandes de diagnostic (mosquitto_sub, journalctl).',
    ]),
];

export const TASKS_BY_KEY = Object.fromEntries(TASKS.map((t) => [t.key, t]));
export const TASK_COUNT = TASKS.length;

/** Tâches par membre, pré-calculées. */
export const TASKS_BY_MEMBER = TASKS.reduce((acc, t) => {
  t.assignees.forEach((id) => (acc[id] ||= []).push(t));
  return acc;
}, {});
