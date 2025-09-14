# Formulaire React avec Validation Laravel

Cette implémentation démontre comment reproduire les règles de validation Laravel dans une application React TypeScript.

## Règles de validation Laravel implémentées

```php
'nom' => 'sometimes|required|string|max:255',
'prenom' => 'sometimes|required|string|max:255',
'epouse' => 'sometimes|required|string|max:255',
'telephone' => 'nullable|string|max:255',
'adresse' => 'nullable|string',
'date_naissance' => 'nullable|date',
'date_recrutement' => 'sometimes|required|date',
'station_id' => 'sometimes|required|exists:stations,id_station',
'poste_id' => 'sometimes|required|exists:postes,id_poste',
```

## Structure des fichiers créés

### 1. Hook de validation personnalisé
**Fichier:** `src/hooks/useFormValidation.ts`

Ce hook implémente la logique de validation côté client :
- Validation en temps réel
- Gestion des erreurs par champ
- Support des règles Laravel (`required`, `sometimes`, `nullable`, `max`, `string`, `date`, `exists`)

### 2. Composant de formulaire
**Fichier:** `src/components/forms/EmployeeForm.tsx`

Composant réutilisable qui :
- Utilise le hook de validation
- Affiche les erreurs en temps réel
- Supporte les données initiales pour l'édition
- Interface utilisateur moderne avec Tailwind CSS

### 3. Page d'exemple
**Fichier:** `src/pages/EmployeeFormExample.tsx`

Page de démonstration qui montre :
- L'utilisation du formulaire
- La gestion des états de chargement
- L'affichage des messages de succès/erreur
- La documentation des règles implémentées

## Correspondance des règles Laravel

| Règle Laravel | Implémentation React | Description |
|---------------|---------------------|-------------|
| `required` | Vérification de valeur non vide | Champ obligatoire |
| `sometimes` | Validation conditionnelle | Valide seulement si présent |
| `nullable` | Permet les valeurs vides | Champ optionnel |
| `string` | Vérification de type | Doit être une chaîne |
| `max:255` | Vérification de longueur | Maximum 255 caractères |
| `date` | Validation de date | Format de date valide |
| `exists:table,column` | Simulation de vérification | Vérifie l'existence (simulée) |

## Utilisation

### 1. Accéder à la page d'exemple
Naviguez vers `/employee-form-example` dans votre application.

### 2. Utiliser le composant dans votre code

```tsx
import EmployeeForm from '../components/forms/EmployeeForm';

const MyPage = () => {
  const handleSubmit = async (data) => {
    // Traiter les données du formulaire
    console.log(data);
  };

  return (
    <EmployeeForm
      onSubmit={handleSubmit}
      submitLabel="Créer l'employé"
    />
  );
};
```

### 3. Personnaliser les règles de validation

Modifiez l'objet `validationRules` dans `EmployeeForm.tsx` :

```tsx
const validationRules = {
  nom: {
    required: true,
    string: true,
    max: 255
  },
  // Ajoutez vos règles personnalisées
};
```

## Fonctionnalités

### ✅ Validation en temps réel
- Les erreurs s'affichent pendant la saisie
- Validation déclenchée sur `onChange` et `onBlur`
- Effacement automatique des erreurs lors de la correction

### ✅ Messages d'erreur localisés
- Messages en français
- Correspondance avec les messages Laravel
- Personnalisables facilement

### ✅ Interface utilisateur moderne
- Design responsive avec Tailwind CSS
- Animations et transitions fluides
- États de chargement intégrés

### ✅ TypeScript complet
- Types stricts pour toutes les données
- IntelliSense complet
- Détection d'erreurs à la compilation

## Extension possible

### Ajouter de nouvelles règles

1. Étendre l'interface `ValidationRule` dans `useFormValidation.ts`
2. Implémenter la logique dans `validateField`
3. Utiliser la nouvelle règle dans vos formulaires

### Intégration avec une API

```tsx
const handleSubmit = async (data) => {
  try {
    const response = await employeeService.create(data);
    // Gérer le succès
  } catch (error) {
    // Gérer les erreurs serveur
    if (error.response?.data?.errors) {
      // Afficher les erreurs de validation Laravel
      setServerErrors(error.response.data.errors);
    }
  }
};
```

## Notes techniques

- Compatible avec React 18+
- Utilise les hooks React modernes
- Performance optimisée avec `useCallback`
- Gestion d'état locale avec `useState`
- Validation côté client uniquement (à compléter côté serveur)

## Prochaines étapes

1. Intégrer avec votre API Laravel
2. Ajouter la validation côté serveur
3. Implémenter la gestion des erreurs réseau
4. Ajouter des tests unitaires
5. Créer d'autres formulaires avec le même pattern