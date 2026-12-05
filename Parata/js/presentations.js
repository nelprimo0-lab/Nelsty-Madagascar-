/* ============================================================
   PARATA — presentations.js : présentation publique de chaque formation.
   Contenu public volontairement limité : il donne envie d'apprendre
   sans livrer le cours découverte (réservé aux membres connectés)
   et ne contient AUCUN tarif ni nom de formule payante.
   Sources : Parata/contenus-gratuits/*.md
   ============================================================ */
const PRESENTATIONS = {
  "marketing-digital": {
    titre: "Marketing digital",
    accroche: "Faites connaître votre activité, attirez de vrais clients et mesurez ce qui fonctionne vraiment.",
    resume: "Utiliser les outils numériques pour faire connaître une activité, comprendre ses clients et développer ses ventes à Madagascar.",
    competencesCourtes: ["Définir un client cible", "Choisir le bon canal numérique", "Préparer une action mesurable"],
    introduction: [
      "Le marketing digital regroupe les actions qui utilisent les outils numériques pour faire connaître une activité, comprendre ses clients, présenter une offre et développer les ventes ou les demandes de service.",
      "Ce n'est pas seulement « publier sur Facebook ». On part d'un objectif, on répond à un besoin réel, puis on choisit l'outil. Pour une entreprise, un commerce ou un entrepreneur malgache, c'est souvent la façon la plus accessible de se faire connaître au-delà de son quartier.",
    ],
    enjeux: [
      ["Visibilité", "Être trouvé par les personnes qui ont besoin de votre produit ou service, sur les réseaux, la messagerie ou les moteurs de recherche."],
      ["Acquisition de clients", "Transformer des personnes qui découvrent votre activité en demandes sérieuses : messages, appels, visites."],
      ["Communication", "Présenter clairement votre offre : ce que c'est, pour qui, où, et comment commander."],
      ["Conversion", "Proposer une action précise au bon moment pour passer de l'intérêt à la commande."],
      ["Fidélisation", "Assurer le suivi, écouter les retours et garder le contact avec l'accord du client."],
    ],
    problemes: [
      "Vous publiez régulièrement mais les messages et les commandes n'arrivent pas.",
      "Vous vous adressez à « tout le monde » et votre message ne touche personne en particulier.",
      "Vous ne savez pas quel canal choisir parmi les réseaux sociaux, la messagerie, l'email ou un site.",
      "Vous regardez les « J'aime » sans savoir si vos actions rapportent réellement des clients.",
    ],
    competences: [
      "Expliquer simplement ce qu'est le marketing digital et à quoi il sert",
      "Distinguer un objectif commercial d'une simple publication",
      "Décrire un client cible : qui, où, quel besoin, quel frein",
      "Choisir un canal numérique adapté à son public et à ses moyens",
      "Construire un message utile : accroche, information concrète, élément de confiance, action",
      "Choisir un indicateur et mesurer le résultat d'une action",
    ],
    objectifs: [
      "Expliquer simplement ce qu'est le marketing digital",
      "Distinguer un objectif commercial d'une simple publication",
      "Identifier un client cible",
      "Choisir un canal numérique adapté",
      "Préparer une première action mesurable",
    ],
    programme: [
      ["Les bases du marketing digital", "Partir du besoin du client, connaître les principaux canaux numériques, les quatre étapes d'une action simple (attirer, intéresser, faire agir, fidéliser)."],
      ["Définir son client cible", "Construire un premier portrait de client et le transformer en message clair et honnête."],
      ["Mesurer pour progresser", "Choisir l'indicateur qui correspond à votre objectif : visibilité, intérêt, demandes ou ventes confirmées."],
      ["Exercice pratique", "Construire votre premier mini-plan marketing pour une entreprise réelle ou fictive."],
    ],
    exemple: {
      titre: "Une boutique d'Ambanja qui veut plus de commandes",
      texte: "Une petite boutique vend des paniers de produits locaux et souhaite recevoir davantage de commandes de familles et de petits restaurants de sa zone. Au lieu de publier « Paniers disponibles », elle publie une photo réelle d'un panier, précise son contenu, la zone de retrait ou de livraison, puis invite les intéressés à écrire en message privé. Après quelques jours, elle compte les demandes sérieuses et les commandes confirmées : elle sait enfin ce que son action a produit.",
    },
    profils: [
      "Commerçants et artisans qui veulent vendre au-delà de leur quartier",
      "Entrepreneurs et porteurs de projet qui lancent une activité",
      "Associations et coopératives qui veulent se faire connaître",
      "Toute personne qui souhaite apprendre un métier du numérique",
    ],
    cta: "Je veux apprendre le marketing digital",
  },

  "gestion-page-facebook": {
    titre: "Gestion de page Facebook",
    accroche: "Passez de quelques publications au hasard à une vraie page professionnelle, claire, active et sécurisée.",
    resume: "Créer, organiser et faire vivre une page Facebook professionnelle pour un commerce, une PME ou une association.",
    competencesCourtes: ["Configurer une page professionnelle", "Rédiger des publications utiles", "Sécuriser les accès"],
    introduction: [
      "Une page Facebook professionnelle permet à une entreprise, une association ou un porteur de projet de présenter son activité et de communiquer avec son public. La créer ne suffit pas : elle doit être claire, à jour, active et administrée de manière sécurisée.",
      "Publier de temps en temps quand on y pense, ce n'est pas gérer une page. Gérer une page, c'est savoir pourquoi on publie, quand, pour qui, répondre correctement aux abonnés et regarder les résultats pour s'améliorer.",
    ],
    enjeux: [
      ["Publier occasionnellement", "Des messages improvisés, des informations parfois contradictoires, des questions sans réponse et aucune idée de ce qui fonctionne."],
      ["Gérer une page professionnelle", "Une vitrine complète et à jour, une ligne éditoriale, un calendrier, des réponses suivies et des statistiques pour progresser."],
    ],
    problemes: [
      "Votre page existe mais elle est incomplète : pas de description claire, pas de coordonnées à jour.",
      "Vous publiez sans objectif et vos publications ne génèrent pas de demandes.",
      "Des clients posent des questions en commentaire et personne ne leur répond correctement.",
      "Les accès à la page sont partagés par mot de passe, sans contrôle de qui peut faire quoi.",
    ],
    competences: [
      "Paramétrage : nom, photos, description, coordonnées, horaires et bouton d'action",
      "Ligne éditoriale : définir ce que la page publie, pour qui et dans quel ton",
      "Calendrier : planifier les publications plutôt que d'improviser",
      "Création et publication : accroche, offre, bénéfice, informations pratiques, appel à l'action",
      "Modération : répondre avec courtoisie et exactitude, protéger la page des abus",
      "Statistiques et amélioration : observer les résultats et ajuster",
      "Sécurité : rôles, authentification à deux facteurs, retrait des anciens accès",
    ],
    objectifs: [
      "Distinguer un profil personnel d'une page professionnelle",
      "Identifier les informations essentielles d'une page",
      "Préparer une publication commerciale claire",
      "Adopter les règles de sécurité et de réponse aux abonnés",
    ],
    programme: [
      ["Comprendre la page professionnelle", "Profil et page : deux usages différents. Les éléments essentiels d'une page qui inspire confiance."],
      ["Organiser les rôles et protéger l'accès", "Attribuer les bons droits, activer la double authentification, ne jamais partager un mot de passe."],
      ["Préparer une publication commerciale", "Définir un objectif, structurer le message, choisir un visuel honnête, publier et assurer le suivi."],
      ["Exercice pratique", "Rédiger une publication complète pour une petite entreprise de votre commune."],
    ],
    exemple: {
      titre: "Un producteur de miel local",
      texte: "Un petit producteur souhaite recevoir des demandes de prix et de disponibilité. Sa page est complétée (description, contact réellement utilisé, zone de retrait), puis il publie : « Vous recherchez du miel local pour la maison ? Nos pots sont disponibles cette semaine. Écrivez-nous en message privé pour connaître les formats, les prix et les possibilités de retrait à Ambanja. » Il prépare à l'avance les réponses aux questions fréquentes et répond rapidement à chaque message.",
    },
    profils: [
      "Commerçants, PME et artisans qui ont déjà une page ou veulent en créer une",
      "Associations qui veulent informer et mobiliser leurs membres",
      "Personnes qui souhaitent proposer la gestion de pages comme service",
      "Débutants : aucun prérequis technique n'est nécessaire",
    ],
    cta: "Je veux apprendre à gérer une page Facebook",
  },

  "community-management": {
    titre: "Community Management",
    accroche: "Faites vivre une communauté autour d'une marque : contenus, conversations, modération et résultats.",
    resume: "Organiser la présence numérique d'une marque et entretenir une relation utile avec sa communauté.",
    competencesCourtes: ["Animer et modérer une communauté", "Construire un calendrier éditorial", "Suivre les résultats"],
    introduction: [
      "Le community management consiste à organiser la présence d'une organisation sur les espaces numériques et à entretenir une relation utile avec sa communauté.",
      "Le Community Manager ne se limite pas à publier des contenus. Il comprend l'organisation et son public, prépare les contenus, échange avec les personnes, modère les discussions, gère les situations délicates et observe les résultats pour proposer des améliorations.",
    ],
    enjeux: [
      ["Publier des contenus", "Mettre en ligne des messages et des visuels. C'est une partie du travail, pas le métier entier."],
      ["Être Community Manager", "Relier stratégie, contenu, conversation et analyse, dans le cadre défini avec l'organisation et sans promettre de résultat impossible."],
    ],
    problemes: [
      "Une marque publie beaucoup mais personne ne réagit ni ne revient.",
      "Les commentaires négatifs ou les plaintes publiques ne sont pas gérés.",
      "Le spam et les arnaques envahissent les discussions de la page.",
      "Personne ne sait dire ce que la présence en ligne apporte à l'organisation.",
    ],
    competences: [
      "Stratégie communautaire : comprendre l'organisation, ses offres et son public",
      "Animation : encourager des échanges respectueux et utiles",
      "Rédaction : informer, conseiller et créer le lien",
      "Calendrier éditorial : planifier des contenus variés et réalistes",
      "Modération : appliquer des règles claires contre les insultes, le spam et les arnaques",
      "Relation client : répondre dans le bon ton et transmettre les demandes sensibles",
      "Gestion des situations délicates : traiter une plainte sans dispute publique",
      "Reporting : suivre les indicateurs et proposer des améliorations",
    ],
    objectifs: [
      "Expliquer les principales responsabilités du Community Manager",
      "Distinguer création de contenu, animation et modération",
      "Préparer trois idées de publications cohérentes",
      "Organiser ces idées dans un mini-calendrier éditorial",
    ],
    programme: [
      ["Le rôle du Community Manager", "Les missions, les limites du rôle, le ton et les règles de réponse."],
      ["Contenu, animation et modération", "Distinguer les trois dimensions du métier et savoir quand transmettre une demande au responsable."],
      ["Préparer un mini-calendrier éditorial", "Trois catégories de contenus, les colonnes d'un calendrier simple et les vérifications avant publication."],
      ["Exercice pratique", "Préparer trois publications d'une semaine pour une entreprise ou une association."],
    ],
    exemple: {
      titre: "Une semaine pour un commerce malgache",
      texte: "Pour un commerce de quartier, le Community Manager prépare une semaine simple : lundi, informer (présenter un produit disponible, photo et texte) ; mercredi, conseiller (une astuce utile liée à l'activité) ; vendredi, créer le lien (poser une question à la communauté). Il répond aux commentaires dans le ton de la marque, transmet une réclamation au responsable par message privé plutôt que d'en débattre en public, puis note la portée et les messages reçus pour ajuster la semaine suivante.",
    },
    profils: [
      "Personnes qui veulent faire du Community Management leur métier",
      "Entrepreneurs qui animent eux-mêmes la présence en ligne de leur activité",
      "Associations, coopératives et marques locales",
      "Étudiants et jeunes diplômés attirés par le numérique",
    ],
    cta: "Je veux devenir Community Manager",
  },
};
