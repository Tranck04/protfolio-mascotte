import type { Project } from './types'
import buste from '../../assets/l0_figma_favicons_png/l0-buste-512.png'
import face from '../../assets/l0_figma_favicons_png/l0-face-512.png'
import tile from '../../assets/l0_figma_favicons_png/l0-tile-512.png'

export const lAnimations: Project = {
  id: 'l-animations',
  title: 'L° Animations',
  category: "Moteur d'animation SVG et bibliothèque de composants",
  status: 'Bibliothèque en développement',
  featured: false,
  summary: "Un moteur d'animation SVG et un composant Vue réutilisable pour donner vie à L°, la mascotte de LOUMI°LAB.",
  signature: 'Donner du mouvement à une identité, sans sacrifier la maîtrise technique.',
  description: "L° Animations est un projet de bibliothèque d'animation développé autour de L°, la mascotte de LOUMI°LAB.\n\nL'objectif est de transformer une identité graphique statique en un personnage interactif, capable d'exprimer différents états et de réagir aux actions de l'utilisateur.\n\nPlutôt que de créer une succession d'animations indépendantes, le projet repose sur un moteur qui calcule les poses de la mascotte dans le temps et un composant Vue chargé de son intégration dans une interface.\n\nCette séparation permet d'utiliser le moteur sans dépendre directement du framework.",
  problem: "Animer un personnage SVG ne consiste pas seulement à déplacer ses éléments graphiques.\n\nLes difficultés apparaissent lorsqu'il doit passer d'une expression à une autre, réagir à un clic alors qu'une animation est déjà en cours, suivre le pointeur ou respecter une préférence de réduction des mouvements.\n\nSans coordination, ces interactions peuvent produire des ruptures visuelles, des mouvements qui s'accumulent ou des comportements difficiles à reproduire et à tester.\n\nLe défi consiste donc à concevoir des animations expressives tout en conservant un comportement prévisible.",
  solution: "L° Animations sépare trois responsabilités principales : le moteur temporel, qui calcule les poses et les transitions ; le rendu SVG, qui applique ces poses aux éléments graphiques d'origine ; et l'adaptateur Vue, qui gère les interactions utilisateur et l'intégration dans l'interface.\n\nLe moteur accepte des commandes horodatées et restitue une pose à un instant donné.\n\nLorsqu'une nouvelle animation interrompt la précédente, le système raccorde les mouvements pour limiter les ruptures de position et de vitesse.\n\nCette architecture vise à rendre les animations réutilisables, reproductibles et indépendantes de leur environnement d'affichage.",
  features: [
    'États expressifs — gestion des états repos, réflexion et réussite, chacun avec ses comportements visuels.',
    "Gestes temporaires — animation d'introduction, réaction au clic et transition directionnelle.",
    'Suivi du pointeur — adaptation du regard à la position de l’utilisateur.',
    "Transitions interrompables — remplacement d'une animation en cours sans empilement incontrôlé des gestes.",
    "Rendu SVG autonome — génération d'un SVG à partir d'une pose calculée par le moteur.",
    'Composant Vue réutilisable — propriétés configurables, événements et méthodes exposées.',
    'Accessibilité — interactions au clic, au toucher et au clavier, avec prise en compte du mouvement réduit.',
    "Mode figé — affichage d'une pose à un instant précis pour les aperçus et les tests.",
  ],
  architecture: "Le cœur de L° Animations est développé en TypeScript et fonctionne indépendamment de Vue.\n\nIl conserve un historique des commandes permettant de calculer l'état de la mascotte à différents instants. La lecture d'une pose n'altère pas cet historique, ce qui rend les résultats reproductibles.\n\nLe rendu SVG réutilise les tracés graphiques issus du dessin original de L° réalisé dans Figma.\n\nUn composant Vue 3 assure le lien entre le moteur, le navigateur et les interactions utilisateur.\n\nVite est utilisé pour l'atelier de démonstration et la compilation, tandis que Vitest permet de vérifier les comportements du moteur, des gestes et des composants.",
  contribution: "J'ai développé L° Animations en m'inspirant de l'architecture de Bloub, un projet open source de mascotte animée.\n\nJ'ai adapté cette approche pour concevoir un moteur d'animation répondant aux caractéristiques graphiques et comportementales de L°, la mascotte de LOUMI°LAB.\n\nMon travail comprend l'implémentation du moteur temporel, la gestion des états et des gestes, le rendu SVG, les interactions utilisateur et leur intégration dans un composant Vue réutilisable.\n\nJ'ai également travaillé sur la continuité des animations interrompues, la reproductibilité des poses et la prise en charge des préférences de réduction des mouvements.\n\nCette réalisation m'a permis d'approfondir la conception d'un moteur indépendant de son interface, en partant d'une architecture open source existante pour l'adapter à un besoin spécifique.",
  challenges: [
    "Fluidité des interruptions — permettre à un nouveau geste de remplacer le précédent sans saut brutal, tout en retrouvant ensuite la pose attendue.",
    "Séparation entre calcul et affichage — concevoir un moteur capable de produire une pose sans dépendre du DOM, de Vue ou d'une boucle d'animation particulière.",
    "Fidélité à l'identité graphique — préserver les tracés SVG d'origine et les caractéristiques du visage, tout en autorisant des déformations expressives limitées.",
    "Accessibilité des animations — permettre l'utilisation au clavier et réduire les mouvements lorsque l'utilisateur en exprime la préférence.",
  ],
  achievements: "Le dépôt contient un moteur d'animation TypeScript, un composant Vue, un atelier de démonstration et des tests automatisés.\n\nLe moteur permet de gérer plusieurs états et gestes interactifs, de calculer des poses reproductibles et de raccorder les animations interrompues.\n\nLe projet constitue une base technique pour réutiliser L° dans différentes interfaces.",
  nextSteps: [
    'Enrichir les expressions et les gestes disponibles.',
    "Poursuivre l'amélioration de l'API de la bibliothèque.",
    "Faciliter l'intégration du moteur dans différents environnements.",
    "Développer de nouveaux scénarios d'interaction et de démonstration.",
  ],
  cover: buste,
  gallery: [
    { src: face, alt: 'Identité L° — visage (export Figma)' },
    { src: tile, alt: 'Identité L° — tuile (export Figma)' },
  ],
  technologies: ['TypeScript', 'Vue 3', 'SVG', 'Vite', 'Vitest'],
  links: { github: 'https://github.com/Tranck04/L0-animations' },
  githubPublic: true,
}
