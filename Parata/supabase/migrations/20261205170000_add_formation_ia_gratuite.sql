-- PARATA / Nelsty Madagascar — ajout idempotent du parcours découverte IA.
do $$
declare v_formation_id uuid;
begin
  insert into public.formations (slug, titre, description, prix_ariary, actif)
  values ('intelligence-artificielle','Premiers pas avec l’intelligence artificielle','Découvrez les bases de l’IA, ses usages courants, une première méthode pour rédiger une demande et les règles essentielles de prudence.',0,true)
  on conflict (slug) do update set titre=excluded.titre, description=excluded.description, actif=true
  returning id into v_formation_id;

  insert into public.offres (formation_id,niveau,prix_ariary,description)
  values (v_formation_id,'gratuit',0,'Parcours découverte en ligne : notions de base, premiers usages, exercice et quiz.')
  on conflict (formation_id,niveau) do update set prix_ariary=0, description=excluded.description;

  insert into public.lecons_gratuites (formation_id,titre,contenu_markdown,actif)
  values (v_formation_id,'Découverte — Premiers pas avec l’intelligence artificielle',$ia_lesson$
# IA — Découverte gratuite
## Formation : Premiers pas avec l'intelligence artificielle
**Nelsty Madagascar · PARATA**

> Ce parcours d'initiation présente les notions essentielles et une première mise en pratique. Il ne remplace pas la formation professionnelle complète « IA APPRENTISSAGE ».

## Présentation
L'intelligence artificielle (IA) désigne un ensemble de méthodes et de technologies qui permettent à des systèmes informatiques d'accomplir certaines tâches associées à l'intelligence humaine : traiter de l'information, reconnaître des formes, produire du texte ou aider à analyser une situation.

L'IA générative peut produire un texte, un résumé, des idées ou une proposition à partir d'une consigne. Elle est utile comme outil d'assistance, mais elle ne possède pas le jugement, l'expérience et la responsabilité d'une personne.

### Objectifs de cette découverte
À la fin de ce parcours, vous pourrez :
- expliquer simplement ce qu'est l'IA et l'IA générative ;
- reconnaître quelques usages accessibles dans les études et le travail ;
- rédiger une première consigne claire ;
- vérifier une réponse avant de l'utiliser ;
- appliquer quelques règles élémentaires de sécurité.

## Module 1 — Comprendre l'intelligence artificielle
### 1. Qu'est-ce que l'IA ?
L'IA regroupe des systèmes conçus pour traiter des données et produire des résultats utiles à une tâche. Selon le système, il peut s'agir de classer des informations, reconnaître une image, transcrire une voix ou générer un texte.

L'IA générative est une famille de systèmes capables de créer un contenu nouveau à partir d'une demande et des régularités apprises pendant leur entraînement.

### 2. Ce que l'IA est — et ce qu'elle n'est pas
- Elle peut aider à rédiger, résumer, traduire, organiser des idées et préparer un travail.
- Elle peut se tromper, inventer une information ou présenter une réponse incertaine avec assurance.
- Elle ne comprend pas une situation exactement comme une personne qui la vit.
- Elle ne remplace ni l'expertise, ni la vérification, ni la responsabilité humaine.

**À retenir :** considérez une réponse d'IA comme une proposition à examiner, et non comme une vérité automatique.

### 3. Premier exercice d'observation
Pensez à une journée d'étude ou de travail. Repérez trois tâches où vous manipulez surtout de l'information : lire, écrire, résumer, traduire ou planifier. Ce sont des tâches qu'une IA peut parfois aider à réaliser, sous votre contrôle.

## Module 2 — Découvrir quelques usages
Voici quelques exemples simples :
- **Études :** demander une explication plus simple d'une notion, puis la comparer au cours.
- **Administration :** préparer le brouillon d'une lettre ou organiser une liste de tâches.
- **Entrepreneuriat :** trouver des idées de publications ou clarifier la présentation d'un produit.
- **Communication :** corriger un texte ou proposer un résumé.
- **Organisation :** transformer des notes en plan de travail.

Des outils comme ChatGPT, Claude ou Gemini proposent des fonctions d'assistance conversationnelle. Leurs fonctionnalités, leurs conditions d'accès et leurs limites peuvent évoluer. Choisissez un outil selon la tâche et vérifiez les informations importantes.

## Module 3 — Rédiger sa première demande
Une demande adressée à une IA est souvent appelée un « prompt ». Pour commencer, indiquez clairement :
1. **Le rôle ou le contexte :** qui vous êtes ou quelle situation vous présentez.
2. **La tâche :** ce que vous voulez obtenir.
3. **Le format :** liste, paragraphe, tableau ou étapes.
4. **La contrainte :** longueur, langue ou niveau de simplicité.

### Exemple
Demande vague : « Parle-moi de la gestion. »

Demande plus claire : « Explique en français simple ce qu'est la gestion d'une petite entreprise. Donne une définition, trois exemples concrets et un résumé de cinq lignes. »

Relisez le résultat. Si la réponse ne correspond pas à votre besoin, précisez votre demande ou demandez une correction.

## Module 4 — Utiliser l'IA avec prudence
Avant de réutiliser une réponse :
- vérifiez les dates, chiffres, noms et faits importants ;
- comparez les informations sensibles avec une source fiable ;
- ne partagez pas de mot de passe, de données bancaires ou d'informations personnelles confidentielles ;
- demandez l'autorisation avant de transmettre des données appartenant à une autre personne ou organisation ;
- relisez et assumez vous-même le contenu final.

Dans un travail scolaire ou professionnel, respectez les règles de votre établissement ou de votre organisation concernant l'usage de l'IA.

## Module 5 — Atelier pratique de découverte
### Consigne
Choisissez une tâche réelle et simple que vous devez effectuer : préparer un petit message, résumer un sujet que vous connaissez ou organiser votre journée.
1. Décrivez brièvement votre situation.
2. Écrivez une demande claire en précisant la tâche et le format attendu.
3. Lisez la réponse proposée par l'IA.
4. Identifiez au moins un élément à vérifier ou à améliorer.
5. Réécrivez votre demande pour obtenir un résultat plus utile.

### Autoévaluation
Votre exercice est réussi si votre demande indique une tâche précise, le format attendu est clair, vous avez relu la réponse et vous avez repéré au moins une limite ou un point à vérifier.

## Quiz de fin
**1. L'IA générative peut-elle se tromper ?** A. Non, jamais. B. Oui, elle peut produire des informations inexactes. C. Seulement si la question est longue.

**2. Que faut-il faire avant d'utiliser une information importante produite par une IA ?** A. La publier immédiatement. B. La vérifier avec une source fiable. C. La considérer comme une preuve.

**3. Quel élément rend une demande plus claire ?** A. Une tâche précise et un format attendu. B. Une phrase très vague. C. L'absence de contexte.

**4. Faut-il transmettre ses mots de passe à un assistant IA ?** A. Oui. B. Seulement le soir. C. Non.

### Corrigé
1. B · 2. B · 3. A · 4. C.

## Conclusion — Continuer son apprentissage
Vous avez découvert les bases de l'IA, quelques usages, une première méthode pour formuler une demande et des règles de prudence. La maîtrise professionnelle demande davantage de pratique : comparer les outils, construire des prompts structurés, appliquer l'IA à des métiers, concevoir des workflows et évaluer les résultats.

La formation complète **IA APPRENTISSAGE — de la base au niveau expert**, proposée par Nelsty Madagascar, approfondit progressivement ces compétences dans un parcours structuré.

**Message clé :** apprendre à utiliser l'IA, c'est apprendre à mieux poser les problèmes, vérifier les réponses et garder la décision humaine.

$ia_lesson$,true)
  on conflict (formation_id) do update set titre=excluded.titre, contenu_markdown=excluded.contenu_markdown, actif=true, updated_at=now();
end $$;
