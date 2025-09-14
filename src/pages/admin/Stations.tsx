import React, { useEffect, useState } from "react";
import {
  Plus,
  Edit,
  Trash2,
  MapPin,
  Building,
  CheckCircle,
  XCircle,
  AlertCircle,
  Filter,
  Search,
  RefreshCw,
  Download,
  Eye,
  ChevronDown,
  ChevronUp
} from "lucide-react";
import { stationService } from '../../services/adminservices/stationService';
import { serviceService } from '../../services/service';
import { Station, StationFormData, Service } from '../../types/admin';

const StationsAdmin: React.FC = () => {
  const [stations, setStations] = useState<Station[]>([]);
  const [filteredStations, setFilteredStations] = useState<Station[]>([]);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<StationFormData>({
    name: "",
    address: "",
    city: "",
    service_ids: [],
  });
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [sortConfig, setSortConfig] = useState<{key: string, direction: 'asc'|'desc'}>({
    key: 'name',
    direction: 'asc'
  });

  // Charger les données depuis l'API
  useEffect(() => {
    fetchStations();
    fetchServices();
  }, []);

  const fetchStations = async () => {
    try {
      setLoading(true);
      const response = await stationService.getAll();
      setStations(response.data);
      setFilteredStations(response.data);
    } catch (err) {
      setError("Erreur lors du chargement des stations");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchServices = async () => {
    try {
      const response = await serviceService.getAll();
      setServices(response.data);
    } catch (err) {
      console.error("Erreur lors du chargement des services", err);
    }
  };

  // Filtrer et trier les stations
  useEffect(() => {
    let filtered = stations;

    if (searchTerm) {
      filtered = filtered.filter(station =>
        station.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        station.address.toLowerCase().includes(searchTerm.toLowerCase()) ||
        station.city.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Trier les résultats
    if (sortConfig.key) {
      filtered.sort((a, b) => {
        const aValue = a[sortConfig.key as keyof Station];
        const bValue = b[sortConfig.key as keyof Station];
        if (aValue === undefined || bValue === undefined) return 0;
        if (aValue < bValue) {
          return sortConfig.direction === 'asc' ? -1 : 1;
        }
        if (aValue > bValue) {
          return sortConfig.direction === 'asc' ? 1 : -1;
        }
        return 0;
      });
    }

    setFilteredStations(filtered);
  }, [stations, searchTerm, sortConfig]);

  const handleSort = (key: string) => {
    let direction: 'asc'|'desc' = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");

    try {
      if (editingId !== null) {
        // Modification
        await stationService.update(editingId.toString(), form);
        setSuccess("Station modifiée avec succès");
      } else {
        // Ajout
        await stationService.create(form);
        setSuccess("Station ajoutée avec succès");
      }

      // Recharger les données
      await fetchStations();
      resetForm();
    } catch (err: unknown) {
      if (err && typeof err === 'object' && 'response' in err && err.response && typeof err.response === 'object' && 'data' in err.response && err.response.data && typeof err.response.data === 'object' && 'errors' in err.response.data && err.response.data.errors) {
        const messages = Object.values(err.response.data.errors).flat();
        setError(messages.join(" "));
      } else if (err && typeof err === 'object' && 'message' in err && typeof err.message === 'string') {
        setError(err.message);
      } else {
        setError("Erreur lors de l'enregistrement de la station");
      }
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (station: Station) => {
    setEditingId(station.id);
    setForm({
      name: station.name,
      address: station.address,
      city: station.city,
      service_ids: [], // TODO: populate from station services if available
    });
    setShowForm(true);
    setError("");
    setSuccess("");
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm("Voulez-vous vraiment supprimer cette station ?")) return;
