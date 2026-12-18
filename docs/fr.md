# Pod Point

Bornes de recharge Pod Point pour Gladys Assistant : véhicule branché ou en charge, charge immédiate ou selon la programmation.

## Installation

Dans Gladys, ouvrez **Intégrations**, puis le store des intégrations externes. Cherchez **Pod Point** et cliquez sur **Installer**. Attendez le démarrage du conteneur.

## Configuration

Ouvrez l'onglet **Configuration** et saisissez l'e-mail et le mot de passe de votre compte de l'application Pod Point. Réglez l'intervalle de rafraîchissement (120 s par défaut, une minute minimum). Cliquez sur **Tester la connexion** : l'intégration indique le nombre de bornes trouvées. Le service passe uniquement par le cloud (Pod Point n'a pas d'API locale), et Pod Point est un service britannique. La double authentification par SMS n'est pas prise en charge.

## Appareils

Lancez une recherche dans l'onglet **Appareils** pour ajouter chaque borne. Une borne a trois fonctions : **Autoriser la charge** (interrupteur), **Véhicule branché** et **En charge** (lecture seule). Activer **Autoriser la charge** lève la programmation : le véhicule peut charger maintenant. La désactiver réactive la programmation : la charge suit ses plages horaires.

## Scènes et tableaux de bord

**Déclencheurs** : _Charge démarrée_ et _Charge terminée_, avec le nom de la borne en variable (`pod`). **Actions** : _Charger maintenant_ et _Suivre la programmation de charge_, avec la sortie _Charge autorisée_. **Widget** : _Bornes Pod Point_ affiche l'état de chaque borne, avec des boutons pour charger maintenant ou suivre la programmation.

## Limites

L'API Pod Point n'est pas documentée : l'intégration suit celle du composant Home Assistant, sans garantie. Les données sont rafraîchies à l'intervalle choisi, pas instantanément.

## Aide

Une question ou un problème ? Demandez sur le [forum de la communauté Gladys](https://community.gladysassistant.com) ou ouvrez un ticket sur le [dépôt GitHub](https://github.com/gboulvin/gladys-pod-point/issues).
