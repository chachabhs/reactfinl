// import React, { useState, useEffect } from "react";
// import { employeeService } from "../../services/employeeService";
// import type { Employee } from "../../types/admin";

// interface EmployeeFormProps {
//   employee?: Employee | null;
//   onClose: () => void;
//   onSave: () => void;
// }

// const EmployeeForm: React.FC<EmployeeFormProps> = ({ employee, onClose, onSave }) => {
//   const [formData, setFormData] = useState({
//     nom: "",
//     prenom: "",
//     etat_civil: "",
//     telephone: "",
//     adresse: "",
//     date_naissance: "",
//     date_recrutement: "",
//     statut: "actif",
//     station_id: "",
//     poste_id: "",
//   });
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState<string | null>(null);

//   useEffect(() => {
//     if (employee) {
//       setFormData({
//         nom: employee.nom || "",
//         prenom: employee.prenom || "",
//         etat_civil: employee.etat_civil || "",
//         telephone: employee.telephone || "",
//         adresse: employee.adresse || "",
//         date_naissance: employee.date_naissance || "",
//         date_recrutement: employee.date_recrutement || "",
//         statut: employee.statut || "actif",
//         station_id: employee.station_id?.toString() || "",
//         poste_id: employee.poste_id?.toString() || "",
//       });
//     }
//   }, [employee]);

//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();
//     setLoading(true);
//     setError(null);

//     try {
//       const data = {
//         ...formData,
//         station_id: parseInt(formData.station_id),
//         poste_id: parseInt(formData.poste_id),
//       };

//       if (employee && employee.id) {
//         await employeeService.update(employee.id, data);
//       } else {
//         await employeeService.create(data);
//       }

//       onSave();
//     } catch (error: any) {
//       console.error("Erreur lors de l'enregistrement:", error);
//       setError(error.response?.data?.message || "Erreur lors de l'enregistrement");
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
//     const { name, value } = e.target;
//     setFormData(prev => ({ ...prev, [name]: value }));
//   };

//   return (
//     <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
//       <div className="bg-white rounded-lg shadow-lg w-full max-w-2xl max-h-screen overflow-y-auto">
//         <div className="p-6">
//           <div className="flex justify-between items-center mb-4">
//             <h3 className="text-xl font-semibold">
//               {employee ? "Modifier l'employé" : "Ajouter un employé"}
//             </h3>
//             <button
//               onClick={onClose}
//               className="text-gray-500 hover:text-gray-700"
//             >
//               ✕
//             </button>
//           </div>

//           {error && (
//             <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
//               {error}
//             </div>
//           )}

//           <form onSubmit={handleSubmit} className="space-y-4">
//             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//               <div>
//                 <label className="block text-sm font-medium text-gray-700 mb-1">
//                   Nom *
//                 </label>
//                 <input
//                   type="text"
//                   name="nom"
//                   value={formData.nom}
//                   onChange={handleChange}
//                   className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
//                   required
//                 />
//               </div>

//               <div>
//                 <label className="block text-sm font-medium text-gray-700 mb-1">
//                   Prénom *
//                 </label>
//                 <input
//                   type="text"
//                   name="prenom"
//                   value={formData.prenom}
//                   onChange={handleChange}
//                   className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
//                   required
//                 />
//               </div>

//               <div>
//                 <label className="block text-sm font-medium text-gray-700 mb-1">
//                   État civil
//                 </label>
//                 <select
//                   name="etat_civil"
//                   value={formData.etat_civil}
//                   onChange={handleChange}
//                   className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
//                 >
//                   <option value="">Sélectionner</option>
//                   <option value="Célibataire">Célibataire</option>
//                   <option value="Marié(e)">Marié(e)</option>
//                   <option value="Divorcé(e)">Divorcé(e)</option>
//                   <option value="Veuf/Veuve">Veuf/Veuve</option>
//                 </select>
//               </div>

//               <div>
//                 <label className="block text-sm font-medium text-gray-700 mb-1">
//                   Téléphone
//                 </label>
//                 <input
//                   type="text"
//                   name="telephone"
//                   value={formData.telephone}
//                   onChange={handleChange}
//                   className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
//                 />
//               </div>

//               <div className="md:col-span-2">
//                 <label className="block text-sm font-medium text-gray-700 mb-1">
//                   Adresse
//                 </label>
//                 <textarea
//                   name="adresse"
//                   value={formData.adresse}
//                   onChange={handleChange}
//                   rows={2}
//                   className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
//                 />
//               </div>

//               <div>
//                 <label className="block text-sm font-medium text-gray-700 mb-1">
//                   Date de naissance
//                 </label>
//                 <input
//                   type="date"
//                   name="date_naissance"
//                   value={formData.date_naissance}
//                   onChange={handleChange}
//                   className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
//                 />
//               </div>

//               <div>
//                 <label className="block text-sm font-medium text-gray-700 mb-1">
//                   Date de recrutement *
//                 </label>
//                 <input
//                   type="date"
//                   name="date_recrutement"
//                   value={formData.date_recrutement}
//                   onChange={handleChange}
//                   className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
//                   required
//                 />
//               </div>

//               <div>
//                 <label className="block text-sm font-medium text-gray-700 mb-1">
//                   Statut
//                 </label>
//                 <select
//                   name="statut"
//                   value={formData.statut}
//                   onChange={handleChange}
//                   className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
//                 >
//                   <option value="actif">Actif</option>
//                   <option value="inactif">Inactif</option>
//                   <option value="retraite">Retraité</option>
//                   <option value="en_conge">En congé</option>
//                   <option value="en_formation">En formation</option>
//                 </select>
//               </div>

//               <div>
//                 <label className="block text-sm font-medium text-gray-700 mb-1">
//                   ID Station *
//                 </label>
//                 <input
//                   type="number"
//                   name="station_id"
//                   value={formData.station_id}
//                   onChange={handleChange}
//                   className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
//                   required
//                   min="1"
//                 />
//               </div>

//               <div>
//                 <label className="block text-sm font-medium text-gray-700 mb-1">
//                   ID Poste *
//                 </label>
//                 <input
//                   type="number"
//                   name="poste_id"
//                   value={formData.poste_id}
//                   onChange={handleChange}
//                   className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
//                   required
//                   min="1"
//                 />
//               </div>
//             </div>

//             <div className="flex justify-end space-x-3 pt-4">
//               <button
//                 type="button"
//                 onClick={onClose}
//                 className="px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400 transition-colors"
//               >
//                 Annuler
//               </button>
//               <button
//                 type="submit"
//                 disabled={loading}
//                 className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors disabled:opacity-50"
//               >
//                 {loading ? "Enregistrement..." : employee ? "Modifier" : "Ajouter"}
//               </button>
//             </div>
//           </form>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default EmployeeForm;