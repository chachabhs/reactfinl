// Transfers.tsx
import React, { useEffect, useState } from 'react';
import { Transfer } from '../types/api';
import { transferService } from '../services/transfer';
import {
   Building, Calendar, FileText, CheckCircle,
  XCircle, Clock, ArrowRight, Search, Filter, Download,
  ChevronDown, ChevronUp, User, MapPin, FileBarChart,
  FileDown
} from 'lucide-react';

const Transfers: React.FC = () => {
  const [transfers, setTransfers] = useState<Transfer[]>([]);
  const [paginationMeta, setPaginationMeta] = useState<{
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
  } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedTransfer, setSelectedTransfer] = useState<Transfer | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [sortConfig, setSortConfig] = useState<{key: string, direction: 'asc' | 'desc'}>({key: 'date_demande', direction: 'desc'});
  const [exporting, setExporting] = useState<number | null>(null);
  const [page, setPage] = useState(1);
  const perPage = 15;


  useEffect(() => {
    const fetchTransfers = async () => {
      setLoading(true);
      setError('');

      try {
        const response = await transferService.getAll({
          etat: statusFilter,
          searchTerm,
          page,
          perPage,
        });
        setTransfers(response.data);
        setPaginationMeta(response.meta);
      } catch (err) {
        console.error('Erreur:', err);
        setError('Erreur lors du chargement des transferts');
        setTransfers([]);
        setPaginationMeta(null);
      } finally {
        setLoading(false);
      }
    };

    fetchTransfers();
  }, [statusFilter, searchTerm, page]);

  // Handle sorting
  const handleSort = (key: string) => {
    let direction: 'asc' | 'desc' = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  // Sort transfers
  const sortedTransfers = React.useMemo(() => {
    if (!sortConfig.key) return transfers;
    
    return [...transfers].sort((a, b) => {
      // Handle nested properties
      const getNestedValue = (obj: unknown, path: string) => {
        return path.split('.').reduce((acc, part) => (acc && typeof acc === 'object' ? (acc as Record<string, unknown>)[part] : undefined), obj);
      };
      
      const aValue = getNestedValue(a, sortConfig.key);
      const bValue = getNestedValue(b, sortConfig.key);

      // Convert to strings for comparison if values are not undefined
      const aStr = aValue ? String(aValue) : '';
      const bStr = bValue ? String(bValue) : '';

      if (aStr < bStr) {
        return sortConfig.direction === 'asc' ? -1 : 1;
      }
      if (aStr > bStr) {
        return sortConfig.direction === 'asc' ? 1 : -1;
      }
      return 0;
    });
  }, [transfers, sortConfig]);

  // Remove client-side filtering since server handles it
  // const filteredTransfers = sortedTransfers.filter(transfer => {
  //   const matchesSearch =
  //     (transfer.employe?.nom?.toLowerCase().includes(searchTerm.toLowerCase()) ||
  //      transfer.employe?.prenom?.toLowerCase().includes(searchTerm.toLowerCase()) ||
  //      transfer.motif?.toLowerCase().includes(searchTerm.toLowerCase()) ||
  //      transfer.station_source?.nom_station?.toLowerCase().includes(searchTerm.toLowerCase()) ||
  //      transfer.station_destination?.nom_station?.toLowerCase().includes(searchTerm.toLowerCase()));

  //   const matchesStatus = statusFilter === 'all' || transfer.etat === statusFilter;

  //   return matchesSearch && matchesStatus;
  // });

  const filteredTransfers = sortedTransfers; // Use sortedTransfers directly

  // Fonction pour formater la date
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    });
  };

  // Get status icon and color
  const getStatusInfo = (status: string) => {
    switch (status) {
      case 'approuvée':
        return {
          icon: <CheckCircle size={16} />,
          color: 'bg-green-100 text-green-800 border-green-200',
          iconColor: 'text-green-500',
          label: 'Approuvée'
        };
      case 'refusée':
        return {
          icon: <XCircle size={16} />,
          color: 'bg-red-100 text-red-800 border-red-200',
          iconColor: 'text-red-500',
          label: 'Refusée'
        };
      case 'en_attente':
      default:
        return {
          icon: <Clock size={16} />,
          color: 'bg-amber-100 text-amber-800 border-amber-200',
          iconColor: 'text-amber-500',
          label: 'en attente'
        };
    }
  };

  // Stats counters - optimized with useMemo for better performance
  const stats = React.useMemo(() => {
    const total = transfers.length;
    const approved = transfers.reduce((count, t) => count + (t.etat === 'approuvée' ? 1 : 0), 0);
    const pending = transfers.reduce((count, t) => count + (t.etat === 'en_attente' ? 1 : 0), 0);
    const rejected = transfers.reduce((count, t) => count + (t.etat === 'refusée' ? 1 : 0), 0);
    return { total, approved, pending, rejected };
  }, [transfers]);

  // Handle details
  const handleDetails = (transfer: Transfer) => {
    setSelectedTransfer(transfer);
    setShowModal(true);
  };

  // Handle download all transfers
  const handleDownloadAll = async () => {
    try {
      const blob = await transferService.export();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'transferts.xlsx';
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error('Erreur lors du téléchargement:', error);
      setError('Erreur lors du téléchargement des transferts');
    }
  };

  // Handle download single transfer
  const handleDownloadSingle = async (transferId: number) => {
    setExporting(transferId);
    try {
      // Assuming there is an API endpoint to download single transfer PDF by ID
      const response = await fetch(`/api/mutations/${transferId}/exporter`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/pdf',
        },
      });
      if (!response.ok) {
        throw new Error('Erreur lors du téléchargement du transfert');
      }
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `transfert-${transferId}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error('Erreur lors du téléchargement:', error);
      setError('Erreur lors du téléchargement du transfert');
    } finally {
      setExporting(null);
    }
  };

  // Close modal
  const closeModal = () => {
    setShowModal(false);
    setSelectedTransfer(null);
  };

  // Render sort indicator
  const renderSortIndicator = (key: string) => {
    if (sortConfig.key !== key) return null;
    return sortConfig.direction === 'asc' ? 
      <ChevronUp size={14} className="inline ml-1" /> : 
      <ChevronDown size={14} className="inline ml-1" />;
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto mt-8 p-6">
        <div className="flex justify-center items-center h-96">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Chargement des transferts...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-7xl mx-auto mt-8 p-6">
        <div className="bg-red-50 border border-red-200 rounded-xl p-6 shadow-sm">
          <div className="flex">
            <XCircle className="h-6 w-6 text-red-400 mt-0.5" />
            <div className="ml-3">
              <h3 className="text-lg font-medium text-red-800">Erreur</h3>
              <div className="mt-2 text-md text-red-700">{error}</div>
              <button
                onClick={() => window.location.reload()}
                className="mt-4 px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors"
              >
                Réessayer
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto mt-8 p-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 flex items-center">
          <FileBarChart className="mr-3 text-blue-600" size={32} />
          Gestion des Transferts
        </h1>
        <p className="mt-2 text-gray-600">Consultez et gérez toutes les demandes de transfert</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white p-6 rounded-xl shadow-sm border flex flex-col justify-center items-center">
          <div className="text-2xl font-bold text-gray-900">{stats.total}</div>
          <div className="text-gray-600">Total des transferts</div>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border flex flex-col justify-center items-center">
          <div className="text-2xl font-bold text-green-600">{stats.approved}</div>
          <div className="text-gray-600">Approuvés</div>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border flex flex-col justify-center items-center">
          <div className="text-2xl font-bold text-amber-600">{stats.pending}</div>
          <div className="text-gray-600">En attente</div>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border flex flex-col justify-center items-center">
          <div className="text-2xl font-bold text-red-600">{stats.rejected}</div>
          <div className="text-gray-600">Refusés</div>
        </div>
      </div>

      {/* Filters and Actions */}
      <div className="bg-white p-6 rounded-xl shadow-sm border mb-6">
        <div className="flex flex-col md:flex-row gap-4 items-center">
          <div className="flex-1 w-full">
            <div className="relative">
              <Search className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
              <input
                type="text"
                placeholder="Rechercher par nom, prénom, motif, station..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 w-full"
              />
            </div>
          </div>
          <div className="md:w-48 w-full">
            <div className="relative">
              <Filter className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 w-full appearance-none"
              >
                <option value="all">Tous les statuts</option>
                <option value="en attente">En attente</option>
                <option value="approuvée">Approuvée</option>
                <option value="refusée">Refusée</option>
              </select>
            </div>
          </div>
          <button
            onClick={handleDownloadAll}
            className="flex items-center justify-center px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors w-full md:w-auto"
          >
            <Download className="h-5 w-5 mr-2" />
            Exporter tout
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
          <h3 className="text-lg font-medium text-gray-900">Liste des transferts</h3>
          <span className="text-sm text-gray-500">
            {filteredTransfers.length} {filteredTransfers.length === 1 ? 'résultat' : 'résultats'}
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th 
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
                  onClick={() => handleSort('employe.nom')}
                >
                  <div className="flex items-center">
                    <User className="h-4 w-4 mr-1" />
                    Employé
                    {renderSortIndicator('employe.nom')}
                  </div>
                </th>
                <th 
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
                  onClick={() => handleSort('station_source.nom_station')}
                >
                  <div className="flex items-center">
                    <MapPin className="h-4 w-4 mr-1" />
                    Station Source
                    {renderSortIndicator('station_source.nom_station')}
                  </div>
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  <div className="flex items-center">
                    <ArrowRight className="h-4 w-4 mr-1" />
                    Destination
                  </div>
                </th>
                <th 
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
                  onClick={() => handleSort('date_demande')}
                >
                  <div className="flex items-center">
                    <Calendar className="h-4 w-4 mr-1" />
                    Date
                    {renderSortIndicator('date_demande')}
                  </div>
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Statut
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredTransfers.map((transfer) => {
                const statusInfo = getStatusInfo(transfer.etat);
                return (
                  <tr key={transfer.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-10 w-10 bg-blue-100 rounded-full flex items-center justify-center">
                          <User className="h-5 w-5 text-blue-600" />
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">
                            {transfer.employe?.nom} {transfer.employe?.prenom}
                          </div>
                          <div className="text-xs text-gray-500">
                            ID: #{transfer.id}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <Building className="h-4 w-4 text-gray-400 mr-2" />
                        <span className="text-sm text-gray-900">
                          {transfer.station_source?.nom_station}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <ArrowRight className="h-4 w-4 text-gray-400 mr-2" />
                        <span className="text-sm text-gray-900">
                          {transfer.station_destination?.nom_station}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <Calendar className="h-4 w-4 text-gray-400 mr-2" />
                        <span className="text-sm text-gray-900">
                          {formatDate(transfer.date_demande)}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className={`inline-flex items-center px-3 py-1.5 rounded-full text-xs font-medium border ${statusInfo.color}`}>
                        <span className={`mr-1 ${statusInfo.iconColor}`}>
                          {statusInfo.icon}
                        </span>
                        {statusInfo.label}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex items-center space-x-3">
                        <button
                          className="text-blue-600 hover:text-blue-900 transition-colors flex items-center"
                          onClick={() => handleDetails(transfer)}
                        >
                          <FileText className="h-4 w-4 mr-1" />
                          Détails
                        </button>
                        <button
                          className="text-green-600 hover:text-green-900 transition-colors flex items-center"
                          onClick={() => handleDownloadSingle(transfer.id)}
                          disabled={exporting === transfer.id}
                        >
                          {exporting === transfer.id ? (
                            <>
                              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-green-600 mr-1"></div>
                              Export...
                            </>
                          ) : (
                            <>
                              <FileDown className="h-4 w-4 mr-1" />
                              Exporter
                            </>
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {filteredTransfers.length === 0 && (
          <div className="text-center py-16 bg-gray-50">
            <FileText className="mx-auto h-12 w-12 text-gray-400 opacity-50" />
            <h3 className="mt-4 text-lg font-medium text-gray-500">Aucun transfert trouvé</h3>
            <p className="mt-2 text-sm text-gray-400">
              Aucun transfert ne correspond à vos critères de recherche.
            </p>
            {(searchTerm || statusFilter !== 'all') && (
              <button
                onClick={() => {
                  setSearchTerm('');
                  setStatusFilter('all');
                }}
                className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Réinitialiser les filtres
              </button>
            )}
          </div>
        )}
      </div>

      {/* Pagination */}
      {paginationMeta && paginationMeta.last_page > 1 && (
        <div className="bg-white px-6 py-4 border-t border-gray-200 flex items-center justify-between">
          <div className="text-sm text-gray-700">
            Affichage de {((paginationMeta.current_page - 1) * paginationMeta.per_page) + 1} à {Math.min(paginationMeta.current_page * paginationMeta.per_page, paginationMeta.total)} sur {paginationMeta.total} résultats
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setPage(Math.max(1, page - 1))}
              disabled={page === 1}
              className="px-3 py-2 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Précédent
            </button>
            <span className="text-sm text-gray-700">
              Page {paginationMeta.current_page} sur {paginationMeta.last_page}
            </span>
            <button
              onClick={() => setPage(Math.min(paginationMeta.last_page, page + 1))}
              disabled={page === paginationMeta.last_page}
              className="px-3 py-2 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Suivant
            </button>
          </div>
        </div>
      )}

      {/* Modal for Details */}
      {showModal && selectedTransfer && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50 flex items-center justify-center p-4">
          <div className="relative bg-white rounded-xl shadow-lg max-w-2xl w-full mx-auto">
            <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
              <h3 className="text-xl font-semibold text-gray-900 flex items-center">
                <FileText className="mr-2 text-blue-600" size={20} />
                Détails du transfert
              </h3>
              <button
                onClick={closeModal}
                className="text-gray-400 hover:text-gray-600 transition-colors rounded-full p-1 hover:bg-gray-100"
              >
                <XCircle size={24} />
              </button>
            </div>
            <div className="p-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-gray-50 p-4 rounded-lg">
                  <label className="block text-sm font-medium text-gray-500 mb-1">ID</label>
                  <p className="text-md font-semibold text-gray-900">#{selectedTransfer.id}</p>
                </div>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <label className="block text-sm font-medium text-gray-500 mb-1">Statut</label>
                  <div className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium border ${getStatusInfo(selectedTransfer.etat).color}`}>
                    <span className={`mr-1 ${getStatusInfo(selectedTransfer.etat).iconColor}`}>
                      {getStatusInfo(selectedTransfer.etat).icon}
                    </span>
                    {getStatusInfo(selectedTransfer.etat).label}
                  </div>
                </div>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <label className="block text-sm font-medium text-gray-500 mb-1">Employé</label>
                  <p className="text-md font-semibold text-gray-900">
                    {selectedTransfer.employe?.nom} {selectedTransfer.employe?.prenom}
                  </p>
                </div>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <label className="block text-sm font-medium text-gray-500 mb-1">Date de demande</label>
                  <p className="text-md font-semibold text-gray-900">{formatDate(selectedTransfer.date_demande)}</p>
                </div>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <label className="block text-sm font-medium text-gray-500 mb-1">Station Source</label>
                  <p className="text-md font-semibold text-gray-900">{selectedTransfer.station_source?.nom_station}</p>
                </div>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <label className="block text-sm font-medium text-gray-500 mb-1">Station Destination</label>
                  <p className="text-md font-semibold text-gray-900">{selectedTransfer.station_destination?.nom_station}</p>
                </div>
              </div>
              <div className="bg-gray-50 p-4 rounded-lg">
                <label className="block text-sm font-medium text-gray-500 mb-2">Motif</label>
                <p className="text-md text-gray-900">{selectedTransfer.motif || 'Aucun motif spécifié'}</p>
              </div>
            </div>
            <div className="px-6 py-4 border-t border-gray-200 bg-gray-50 rounded-b-xl flex justify-end space-x-3">
              <button
                onClick={() => handleDownloadSingle(selectedTransfer.id)}
                className="flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                disabled={exporting === selectedTransfer.id}
              >
                {exporting === selectedTransfer.id ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Export en cours...
                  </>
                ) : (
                  <>
                    <FileDown className="h-4 w-4 mr-2" />
                    Exporter ce transfert
                  </>
                )}
              </button>
              <button
                onClick={closeModal}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Transfers;