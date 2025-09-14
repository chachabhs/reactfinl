import { useState, useCallback } from 'react';

interface ValidationRule {
  required?: boolean;
  sometimes?: boolean;
  string?: boolean;
  date?: boolean;
  nullable?: boolean;
  max?: number;
  exists?: {
    table: string;
    column: string;
  };
}

interface ValidationRules {
  [key: string]: ValidationRule;
}

interface ValidationErrors {
  [key: string]: string;
}

interface FormData {
  [key: string]: string | number | boolean | null | undefined;
}

export const useFormValidation = (rules: ValidationRules) => {
  const [errors, setErrors] = useState<ValidationErrors>({});

  const validateField = useCallback((name: string, value: string | number | boolean | null | undefined): string | null => {
    const rule = rules[name];
    if (!rule) return null;

    // Si le champ est nullable et vide, pas d'erreur
    if (rule.nullable && (!value || value === '')) {
      return null;
    }

    // Si le champ est 'sometimes' et vide, pas d'erreur sauf si required
    if (rule.sometimes && (!value || value === '') && !rule.required) {
      return null;
    }

    // Validation required
    if (rule.required && (!value || value === '')) {
      return 'Ce champ est obligatoire.';
    }

    // Si la valeur est vide et pas required, pas d'autres validations
    if (!value || value === '') {
      return null;
    }

    // Validation string
    if (rule.string && typeof value !== 'string') {
      return 'Ce champ doit être une chaîne de caractères.';
    }

    // Validation max length
    if (rule.max && typeof value === 'string' && value.length > rule.max) {
      return `Ce champ ne peut pas dépasser ${rule.max} caractères.`;
    }

    // Validation date
    if (rule.date) {
      const dateValue = new Date(value);
      if (isNaN(dateValue.getTime())) {
        return 'Ce champ doit être une date valide.';
      }
    }

    // Validation exists (simulation - dans un vrai projet, cela ferait un appel API)
    if (rule.exists && value) {
      // Pour la démo, on suppose que les IDs > 0 existent
      const numValue = Number(value);
      if (isNaN(numValue) || numValue <= 0) {
        return `L'ID sélectionné n'existe pas dans ${rule.exists.table}.`;
      }
    }

    return null;
  }, [rules]);

  const validateForm = useCallback((data: FormData): boolean => {
    const newErrors: ValidationErrors = {};
    let isValid = true;

    Object.keys(rules).forEach(fieldName => {
      const error = validateField(fieldName, data[fieldName]);
      if (error) {
        newErrors[fieldName] = error;
        isValid = false;
      }
    });

    setErrors(newErrors);
    return isValid;
  }, [rules, validateField]);

  const validateSingleField = useCallback((name: string, value: string | number | boolean | null | undefined, allData: FormData) => {
    const error = validateField(name, value);
    setErrors(prev => ({
      ...prev,
      [name]: error || ''
    }));
    return !error;
  }, [validateField]);

  const clearErrors = useCallback(() => {
    setErrors({});
  }, []);

  const clearFieldError = useCallback((fieldName: string) => {
    setErrors(prev => {
      const newErrors = { ...prev };
      delete newErrors[fieldName];
      return newErrors;
    });
  }, []);

  return {
    errors,
    validateForm,
    validateSingleField,
    clearErrors,
    clearFieldError
  };
};