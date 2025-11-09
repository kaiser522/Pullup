"use client";
import { useState, useEffect } from "react";
import { createClient } from '@supabase/supabase-js';
import { Download, Mail, Eye, CheckCircle, Clock, XCircle } from "lucide-react";
import Button from "@/components/ui/global/Button";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

interface QRCodeRequest {
  id: string;
  driver_id: string;
  driver_name: string;
  driver_email: string;
  profile_url: string;
  status: 'pending' | 'processed' | 'sent';
  requested_at: string;
  processed_at: string | null;
  admin_notes: string | null;
}

const QRRequestsContent = () => {
  const [requests, setRequests] = useState<QRCodeRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedRequest, setSelectedRequest] = useState<QRCodeRequest | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    fetchQRRequests();
  }, []);

  const fetchQRRequests = async () => {
    try {
      const { data, error } = await supabase
        .from('qr_code_requests')
        .select('*')
        .order('requested_at', { ascending: false });

      if (error) throw error;
      setRequests(data || []);
    } catch (error) {
      console.error('Error fetching QR requests:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadQR = async (request: QRCodeRequest, format: 'png' | 'pdf') => {
    try {
      const response = await fetch(`/api/qr-code?driverId=${request.driver_id}&format=${format}`);
      
      if (!response.ok) throw new Error('Failed to download QR code');
      
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `qr-code-${request.driver_id}.${format}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error downloading QR code:', error);
      alert('Failed to download QR code. Please try again.');
    }
  };

  const handleUpdateStatus = async (requestId: string, status: 'processed' | 'sent', notes?: string) => {
    setProcessing(true);
    try {
      const { error } = await supabase
        .from('qr_code_requests')
        .update({
          status,
          processed_at: new Date().toISOString(),
          admin_notes: notes || null
        })
        .eq('id', requestId);

      if (error) throw error;

      // Refresh the list
      await fetchQRRequests();
      setShowModal(false);
      setSelectedRequest(null);
    } catch (error) {
      console.error('Error updating status:', error);
      alert('Failed to update status. Please try again.');
    } finally {
      setProcessing(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending':
        return <Clock className="w-4 h-4 text-yellow-500" />;
      case 'processed':
        return <CheckCircle className="w-4 h-4 text-blue-500" />;
      case 'sent':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      default:
        return <XCircle className="w-4 h-4 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'text-yellow-600 bg-yellow-100';
      case 'processed':
        return 'text-blue-600 bg-blue-100';
      case 'sent':
        return 'text-green-600 bg-green-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  };

  if (loading) {
    return (
      <div className="p-6">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">QR Code Requests</h1>
        <p className="text-gray-600">Manage driver QR code requests and downloads</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-white rounded-lg shadow p-4">
          <div className="flex items-center">
            <Clock className="w-8 h-8 text-yellow-500 mr-3" />
            <div>
              <p className="text-sm text-gray-600">Pending</p>
              <p className="text-2xl font-bold">{requests.filter(r => r.status === 'pending').length}</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow p-4">
          <div className="flex items-center">
            <CheckCircle className="w-8 h-8 text-blue-500 mr-3" />
            <div>
              <p className="text-sm text-gray-600">Processed</p>
              <p className="text-2xl font-bold">{requests.filter(r => r.status === 'processed').length}</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow p-4">
          <div className="flex items-center">
            <Mail className="w-8 h-8 text-green-500 mr-3" />
            <div>
              <p className="text-sm text-gray-600">Sent</p>
              <p className="text-2xl font-bold">{requests.filter(r => r.status === 'sent').length}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Requests Table */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Driver
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Email
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Requested
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {requests.map((request) => (
                <tr key={request.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">
                      {request.driver_name}
                    </div>
                    <div className="text-sm text-gray-500">
                      ID: {request.driver_id}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{request.driver_email}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(request.status)}`}>
                      {getStatusIcon(request.status)}
                      <span className="ml-1 capitalize">{request.status}</span>
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {new Date(request.requested_at).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex space-x-2">
                      <button
                        onClick={() => handleDownloadQR(request, 'png')}
                        className="text-blue-600 hover:text-blue-900"
                        title="Download PNG"
                      >
                        <Download className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDownloadQR(request, 'pdf')}
                        className="text-green-600 hover:text-green-900"
                        title="Download PDF"
                      >
                        <Download className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => {
                          setSelectedRequest(request);
                          setShowModal(true);
                        }}
                        className="text-purple-600 hover:text-purple-900"
                        title="View Details"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Details Modal */}
      {showModal && selectedRequest && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-semibold mb-4">QR Code Request Details</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Driver Name</label>
                <p className="mt-1 text-sm text-gray-900">{selectedRequest.driver_name}</p>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700">Email</label>
                <p className="mt-1 text-sm text-gray-900">{selectedRequest.driver_email}</p>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700">Profile URL</label>
                <p className="mt-1 text-sm text-blue-600 break-all">{selectedRequest.profile_url}</p>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700">Status</label>
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(selectedRequest.status)}`}>
                  {getStatusIcon(selectedRequest.status)}
                  <span className="ml-1 capitalize">{selectedRequest.status}</span>
                </span>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700">Requested At</label>
                <p className="mt-1 text-sm text-gray-900">
                  {new Date(selectedRequest.requested_at).toLocaleString()}
                </p>
              </div>
              
              {selectedRequest.processed_at && (
                <div>
                  <label className="block text-sm font-medium text-gray-700">Processed At</label>
                  <p className="mt-1 text-sm text-gray-900">
                    {new Date(selectedRequest.processed_at).toLocaleString()}
                  </p>
                </div>
              )}
              
              {selectedRequest.admin_notes && (
                <div>
                  <label className="block text-sm font-medium text-gray-700">Admin Notes</label>
                  <p className="mt-1 text-sm text-gray-900">{selectedRequest.admin_notes}</p>
                </div>
              )}
            </div>

            <div className="mt-6 flex justify-between">
              <div className="flex space-x-2">
                <Button
                  variant="secondary"
                  onClick={() => handleDownloadQR(selectedRequest, 'png')}
                >
                  Download PNG
                </Button>
                <Button
                  variant="secondary"
                  onClick={() => handleDownloadQR(selectedRequest, 'pdf')}
                >
                  Download PDF
                </Button>
              </div>
              
              <div className="flex space-x-2">
                {selectedRequest.status === 'pending' && (
                  <Button
                    variant="primary"
                    onClick={() => handleUpdateStatus(selectedRequest.id, 'processed')}
                    disabled={processing}
                  >
                    Mark as Processed
                  </Button>
                )}
                {selectedRequest.status === 'processed' && (
                  <Button
                    variant="primary"
                    onClick={() => handleUpdateStatus(selectedRequest.id, 'sent')}
                    disabled={processing}
                  >
                    Mark as Sent
                  </Button>
                )}
                <Button
                  variant="secondary"
                  onClick={() => {
                    setShowModal(false);
                    setSelectedRequest(null);
                  }}
                >
                  Close
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default QRRequestsContent;
