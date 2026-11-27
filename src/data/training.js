/**
 * Formation vidéo de Naj : notions clés + tutoriels YouTube pour ses 15 tâches.
 * Chaque vidéo est intégrée via https://www.youtube.com/embed/{id}?rel=0
 */
export const watchUrl = (id) => `https://www.youtube.com/watch?v=${id}`;
export const embedUrl = (id) => `https://www.youtube.com/embed/${id}?rel=0`;

const V = (id, title, channel, duration) => ({ id, title, channel, duration });

export const TRAINING = {
  t1_1: {
    notions: [
      'Chemin critique, jalons J1 à J5 et suivi Gantt/PERT.',
      'Rédaction de procès-verbaux de réception et du cahier de recette (PASS/FAIL).',
    ],
    videos: [
      V('iE7IcXOwG_Q', 'Planification de Projet en 6 étapes : Méthode PERT et GANTT', 'Parlons Projet by BGDP', '13:54'),
      V('T4u-Fw3uAbc', 'Le diagramme de Gantt : Méthode d\'ordonnancement', '5 minutes pour réussir', '06:42'),
    ],
  },
  t2_1: {
    notions: [
      'Conception paramétrique Fusion 360 (corps vs composants).',
      'Liaisons pivots, limites angulaires des charnières et détection d\'interférences.',
    ],
    videos: [
      V('Ih-tHr7BKes', 'Fusion 360 - Ep6 - Mouvements & liaisons entre composants', 'Crazymakers', '27:23'),
      V('MXB8nM5Sxf8', 'Les liaisons dans Fusion 360', 'Bienvenue chez Atlancad', '20:45'),
      V('7ia3wMxkpIU', 'Tutoriel sur les 7 liaisons prédéfinies sur Fusion 360', 'Tutoriels Patrick Belmondo', '02:43'),
    ],
  },
  t2_14: {
    notions: [
      'Protocole de cyclage mécanique (ouvertures/fermetures répétées des 15 portes).',
      'Contrôle du jeu mécanique, alignement gâche/pêne et tenue des fixations.',
    ],
    videos: [
      V('Ih-tHr7BKes', 'Cinématique et vérification des liaisons mécaniques (Fusion 360)', 'Crazymakers', '27:23'),
    ],
  },
  t3_7: {
    notions: [
      'Réglage CC/CV (limitation de courant) sur alimentation de laboratoire.',
      'Validation des convertisseurs DC-DC Buck 5 V sous charge (15 charges factices).',
    ],
    videos: [
      V('WLXR-FFXY-o', 'Tension et courant des alimentations stabilisées (Spécial débutant)', 'Philippe Demerliac / Cyrob', '11:04'),
      V('gxyvy4AF-GA', 'Utiliser une alimentation stabilisée de laboratoire', 'Tutos du Labo', '06:47'),
      V('ym0L7_1sW5c', 'Convertisseur DC-DC Buck Boost : test pratique en charge', 'Evgen Lubops', '14:03'),
    ],
  },
  t4_6: {
    notions: [
      'Communication série UART / USB-TTL (baudrate, TX/RX, port COM).',
      'Tests unitaires d\'enrôlement et de reconnaissance sur lecteur d\'empreintes.',
    ],
    videos: [
      V('1EixYM9RXQY', 'Capteur empreinte digitale — Câblage et test complet', 'thonain / Tronik Aventur', '14:57'),
    ],
  },
  t4_11: {
    notions: [
      'Contacts NO/NC des fins de course, résistances pull-up et anti-rebond.',
      'Séparation des câbles de puissance (12 V/5 V) et des signaux capteurs.',
    ],
    videos: [
      V('4s3Cd8bMBEE', 'Utilisation multimètre (tension et résistance)', 'AutoPratique', '00:57'),
    ],
  },
  t4_14: {
    notions: [
      'Test de continuité hors tension et détection de courts-circuits avant mise sous tension.',
      'Contrôle d\'isolement et validation individuelle des 15 serrures.',
    ],
    videos: [
      V('1TToCP6Ex7Y', 'Contrôle de continuité au multimètre', 'mickael priem', '00:47'),
      V('4s3Cd8bMBEE', 'Utilisation multimètre : volt et ohm', 'AutoPratique', '00:57'),
    ],
  },
  t5_1: {
    notions: [
      'Architecture Publish/Subscribe MQTT, QoS (0/1/2), Retained et LWT.',
      'Arborescence des topics, trames JSON et machine d\'états des 15 casiers.',
    ],
    videos: [
      V('xpsZa3N3Ogo', 'MQTT Initiation - Broker Mosquitto et exemples concrets', 'Hervé Discours', '35:30'),
      V('cQ8vqJgCVC8', 'Découverte MQTT - Architecture et Broker Mosquitto', 'Horizon Domotique', '21:57'),
    ],
  },
  t5_2: {
    notions: [
      'Brochage GPIO de l\'ESP32, logique Active Low des modules relais.',
      'Impulsion non bloquante de 1 seconde avec millis() (sans delay).',
    ],
    videos: [
      V('vyUUYVuTfrk', 'Initiation ESP32 avec Visual Studio Code', 'Olivier Becker', '15:58'),
      V('2Pf6p13iW3Y', 'Débuter avec une carte ESP32 et Arduino', 'Survel in HighTech world', '06:18'),
      V('yuSYzujbz-o', 'Le module relais : fonctionnement et câblage', 'Lasdi', '04:30'),
    ],
  },
  t5_6: {
    notions: [
      'Installation de Raspberry Pi OS Lite, accès SSH sécurisé et IP statique.',
      'Installation, authentification et service systemd du broker Mosquitto.',
    ],
    videos: [
      V('dzPt2GwgQNo', 'Comment installer Raspberry Pi OS pas à pas', 'NETWORKS TV', '09:04'),
      V('lZ3AMFr9oMQ', 'Se connecter au Raspberry Pi en SSH', 'TUTO UNITY FR', '05:54'),
      V('cQ8vqJgCVC8', 'Installation et configuration de Mosquitto Broker', 'Horizon Domotique', '21:57'),
    ],
  },
  t5_8: {
    notions: [
      'Conception REST (GET /casiers, POST /casiers/:id/open) et pont vers MQTT.',
      'Documentation OpenAPI/Swagger et gestion des erreurs HTTP.',
    ],
    videos: [
      V('OXH0tC6ZsPU', 'Comprendre et créer une API REST en 10 minutes', 'Faiz Dev', '13:24'),
      V('UAkgvvjrN58', 'Créer une API avec Node.js facilement et rapidement', 'Antony Klinger', '11:57'),
      V('iWS9ogMPOI0', 'Python FastAPI Tutorial : Build a REST API in 15 Minutes', 'pixegami', '15:16'),
    ],
  },
  t5_11: {
    notions: [
      'Ergonomie en mode kiosque tactile (gros boutons, retour visuel, timeout d\'inactivité).',
      'Parcours usager : authentification empreinte/paiement puis sélection du casier.',
    ],
    videos: [
      V('OXH0tC6ZsPU', 'Connecter une interface front-end à une API REST', 'Faiz Dev', '13:24'),
    ],
  },
  t5_13: {
    notions: [
      'Journalisation structurée (timestamp, casier_id, type_event, niveau, payload).',
      'Stockage léger (SQLite) et rotation des logs sur carte SD Raspberry Pi.',
    ],
    videos: [
      V('UAkgvvjrN58', 'Structurer des endpoints de logs et historique avec Node.js', 'Antony Klinger', '11:57'),
    ],
  },
  t5_15: {
    notions: [
      'Validation de bout en bout (paiement/empreinte -> déverrouillage -> charge).',
      'Tests de scénarios dégradés (coupure Wi-Fi, porte restée ouverte, batterie faible).',
    ],
    videos: [
      V('xpsZa3N3Ogo', 'Superviser et déboguer les échanges MQTT de bout en bout', 'Hervé Discours', '35:30'),
    ],
  },
  t5_17: {
    notions: [
      'Documentation d\'architecture complète (ESP32, RPi, MQTT, API, App Web).',
      'Guide de déploiement et commandes de diagnostic (mosquitto_sub, journalctl).',
    ],
    videos: [
      V('iWS9ogMPOI0', 'Auto-documenter une API et un guide développeur (FastAPI / Swagger)', 'pixegami', '15:16'),
    ],
  },
};

/** Clé de suivi « Visionnée » en base : une entrée par (tâche, vidéo). */
export const videoKey = (taskKey, videoId) => `${taskKey}__${videoId}`;

export const TOTAL_VIDEOS = Object.values(TRAINING).reduce((n, t) => n + t.videos.length, 0);
