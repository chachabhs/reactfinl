// src/pages/employees/EditEmployeeProfile.tsx
import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { employeeService } from "../services/employee"; // ✅ Corrigé chemin
import { Employee } from "../types/api"; // ✅ Corrigé chemin
import Button from "../components/ui/Button";
import Input from "../components/ui/Input";
import Card from "../components/ui/Card";

const EditEmployeeProfile: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [employee, setEmployee] = useState<Partial<Employee>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchEmployee = async () => {
      try {
        if (id) {
          const response = await employeeService.getById(Number(id));
          const maybeWrapped = response as unknown as { data?: Employee };
          setEmployee(maybeWrapped?.data ?? (response as unknown as Employee));
        }
      } catch (error) {
        console.error("Erreur chargement employé :", error);
        setError("Impossible de charger l'employé (500)");
      } finally {
        setLoading(false);
      }
    };
    fetchEmployee();
  }, [id]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setEmployee((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id) return;
    try {
      setSaving(true);
      setError("");
      await employeeService.update(Number(id), employee);
      navigate("/employees");
    } catch (error) {
      console.error("Erreur mise à jour :", error);
      setError("Mise à jour échouée (500)");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <p className="text-center mt-6">Chargement...</p>;

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <Card className="shadow-lg rounded-2xl p-6">
        <h2 className="text-xl font-bold mb-4">Modifier le profil employé</h2>

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded flex items-center justify-between">
            <span className="text-sm">{error}</span>
            <button onClick={() => window.location.reload()} className="ml-3 px-3 py-1.5 text-sm rounded bg-red-600 text-white hover:bg-red-700">Réessayer</button>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input name="nom" value={employee.nom || ""} onChange={handleChange} placeholder="Nom" />
          <Input name="prenom" value={employee.prenom || ""} onChange={handleChange} placeholder="Prénom" />
          <Input name="epouse" value={employee.epouse || ""} onChange={handleChange} placeholder="Nom épouse" />
          <Input name="telephone" value={employee.telephone || ""} onChange={handleChange} placeholder="Téléphone" />
          <Input name="adresse" value={employee.adresse || ""} onChange={handleChange} placeholder="Adresse" />
          <Input type="date" name="date_naissance" value={employee.date_naissance || ""} onChange={handleChange} />
          <Input type="date" name="date_recrutement" value={employee.date_recrutement || ""} onChange={handleChange} />

          <label htmlFor="status" className="block text-sm font-medium text-gray-700">
            Statut
          </label>
          <select
            id="status"
            name="status"
            value={employee.status || "actif"}
            onChange={handleChange}
            className="w-full border rounded-md p-2"
          >
            <option value="actif">Actif</option>
            <option value="inactif">Inactif</option>
          </select>

          <div className="flex justify-between mt-6">
            <Button type="button" onClick={() => navigate("/employees")} variant="secondary">
              Annuler
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? "Enregistrement..." : "Sauvegarder"}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
};

export default EditEmployeeProfile;
