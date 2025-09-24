import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { ref as dbRef, onValue, update } from 'firebase/database';
import { database } from '../db/firebase';
import { 
    CheckCircle, 
    Circle, 
    AlertCircle, 
    Send, 
    User, 
    Phone, 
    FileText, 
    Download,
    Bell
} from 'lucide-react';

const Document = () => {
    const { id: clientIdParam } = useParams();
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState('');
    const [clientPhone, setClientPhone] = useState('');
    const [clientName, setClientName] = useState('');
    const [clients, setClients] = useState([]);
    const [documentStatus, setDocumentStatus] = useState({});
    const [isLoading, setIsLoading] = useState(false);

    // Document types with icons
    const documentTypes = [
        { name: 'Aadhaar Card', icon: '🆔' },
        { name: 'PAN Card', icon: '💳' },
        { name: 'Bank Statement', icon: '🏦' },
        { name: 'Income Proof', icon: '💰' },
        { name: 'Address Proof', icon: '🏠' },
        { name: 'Business Proof', icon: '💼' },
        { name: 'Property Documents', icon: '📄' },
        { name: 'Guarantor Documents', icon: '👥' },
        { name: 'Photograph', icon: '📸' },
        { name: 'Signature', icon: '✍️' },
        { name: 'Loan Application', icon: '📝' },
        { name: 'KYC Form', icon: '✅' }
    ];

    // Fetch clients from database
    useEffect(() => {
        const clientsRef = dbRef(database, 'clients');
        const unsubscribe = onValue(clientsRef, (snapshot) => {
            const clientsData = snapshot.val();
            if (clientsData) {
                const clientsList = Object.keys(clientsData).map(key => ({
                    id: key,
                    ...clientsData[key]
                }));
                setClients(clientsList);
                if (clientIdParam) {
                    const found = clientsList.find(c => c.id === clientIdParam);
                    if (found) {
                        setClientName(found.name || '');
                        setClientPhone(found.mobile || found.phone || '');
                    }
                }
            }
        });
        return () => unsubscribe();
    }, [clientIdParam]);

    // Fetch document status for this client
    useEffect(() => {
        if (!clientIdParam) return;
        const clientRef = dbRef(database, `clients/${clientIdParam}/documentsStatus`);
        const unsubscribe = onValue(clientRef, (snapshot) => {
            const status = snapshot.val() || {};
            setDocumentStatus(status);
        });
        return () => unsubscribe();
    }, [clientIdParam]);

    // Handle checkbox change for document status
    const handleStatusChange = async (type, checked) => {
        if (!clientIdParam) return;
        setIsLoading(true);
        try {
            const clientRef = dbRef(database, `clients/${clientIdParam}/documentsStatus`);
            await update(clientRef, { [type]: checked });
            setSuccess(true);
            setTimeout(() => setSuccess(false), 2000);
        } catch (err) {
            setError('Failed to update document status.');
            setTimeout(() => setError(''), 3000);
        } finally {
            setIsLoading(false);
        }
    };

    const getCompletionStats = () => {
        const total = documentTypes.length;
        const completed = documentTypes.filter(type => documentStatus[type.name]).length;
        const percentage = Math.round((completed / total) * 100);
        return { total, completed, percentage };
    };

    const getPendingDocuments = () => {
        return documentTypes.filter(type => !documentStatus[type.name]);
    };

    const sendWhatsAppReminder = () => {
        const missingDocs = getPendingDocuments().map(doc => doc.name);
        if (clientPhone && missingDocs.length > 0) {
            const message = `Dear ${clientName || 'Customer'}, please submit your pending documents for your microfinance application. Required: ${missingDocs.join(', ')}. Thank you!`;
            const whatsappUrl = `https://wa.me/${clientPhone}?text=${encodeURIComponent(message)}`;
            window.open(whatsappUrl, '_blank');
        }
    };

    const stats = getCompletionStats();
    const pendingDocuments = getPendingDocuments();

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-8 px-4">
            <div className="max-w-6xl mx-auto">
                {/* Header */}
                <div className="text-center mb-8">
                    <h1 className="text-4xl font-bold text-gray-900 mb-3 flex items-center justify-center gap-3">
                        <FileText className="w-10 h-10 text-blue-600" />
                        Document Management
                    </h1>
                    <p className="text-lg text-gray-600">Track and manage client document submissions</p>
                </div>

                {clientIdParam ? (
                    <div className="space-y-6">
                        {/* Client Info Card */}
                        <div className="bg-white rounded-2xl shadow-lg p-6 border border-blue-100">
                            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
                                <div className="flex items-center space-x-4 mb-4 lg:mb-0">
                                    <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                                        <User className="w-8 h-8 text-white" />
                                    </div>
                                    <div>
                                        <h2 className="text-2xl font-bold text-gray-900">{clientName || 'Unnamed Client'}</h2>
                                        <div className="flex items-center space-x-2 text-gray-600 mt-1">
                                            <Phone className="w-4 h-4" />
                                            <span>{clientPhone || 'No phone number'}</span>
                                        </div>
                                    </div>
                                </div>
                                
                                {/* Progress Stats */}
                                <div className="bg-gradient-to-r from-green-50 to-emerald-100 rounded-xl p-4 min-w-[200px]">
                                    <div className="text-center">
                                        <div className="text-3xl font-bold text-green-700">{stats.percentage}%</div>
                                        <div className="text-sm text-green-600">
                                            {stats.completed} of {stats.total} documents
                                        </div>
                                    </div>
                                    <div className="w-full bg-green-200 rounded-full h-2 mt-2">
                                        <div 
                                            className="bg-green-600 h-2 rounded-full transition-all duration-500"
                                            style={{ width: `${stats.percentage}%` }}
                                        ></div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Action Bar */}
                        <div className="flex flex-col sm:flex-row gap-4 justify-between items-center">
                            {pendingDocuments.length > 0 && (
                                <button
                                    onClick={sendWhatsAppReminder}
                                    disabled={!clientPhone}
                                    className="flex items-center space-x-2 bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white px-6 py-3 rounded-xl font-semibold transition-all duration-200 shadow-lg hover:shadow-xl disabled:cursor-not-allowed"
                                >
                                    <Send className="w-5 h-5" />
                                    <span>Send WhatsApp Reminder</span>
                                </button>
                            )}
                            
                            {pendingDocuments.length === 0 && (
                                <div className="flex items-center space-x-2 bg-emerald-100 text-emerald-800 px-6 py-3 rounded-xl font-semibold">
                                    <CheckCircle className="w-5 h-5" />
                                    <span>All documents received!</span>
                                </div>
                            )}
                        </div>

                        {/* Documents Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {documentTypes.map(({ name, icon }) => (
                                <div
                                    key={name}
                                    className={`bg-white rounded-xl p-4 border-2 transition-all duration-300 hover:shadow-lg ${
                                        documentStatus[name] 
                                            ? 'border-green-500 bg-green-50' 
                                            : 'border-gray-200 hover:border-blue-300'
                                    }`}
                                >
                                    <div className="flex items-center justify-between mb-3">
                                        <div className="flex items-center space-x-3">
                                            <span className="text-2xl">{icon}</span>
                                            <h3 className="font-semibold text-gray-800">{name}</h3>
                                        </div>
                                        <button
                                            onClick={() => handleStatusChange(name, !documentStatus[name])}
                                            disabled={isLoading}
                                            className={`p-2 rounded-lg transition-all duration-200 ${
                                                documentStatus[name] 
                                                    ? 'bg-green-100 text-green-700 hover:bg-green-200' 
                                                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                            } disabled:opacity-50 disabled:cursor-not-allowed`}
                                        >
                                            {documentStatus[name] ? (
                                                <CheckCircle className="w-6 h-6" />
                                            ) : (
                                                <Circle className="w-6 h-6" />
                                            )}
                                        </button>
                                    </div>
                                    <div className={`text-sm font-medium ${
                                        documentStatus[name] ? 'text-green-700' : 'text-amber-700'
                                    }`}>
                                        {documentStatus[name] ? 'Received' : 'Pending'}
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Status Messages */}
                        <div className="fixed bottom-4 right-4 space-y-2">
                            {success && (
                                <div className="bg-green-500 text-white px-6 py-3 rounded-xl shadow-lg flex items-center space-x-2 animate-fade-in">
                                    <CheckCircle className="w-5 h-5" />
                                    <span>Document status updated successfully!</span>
                                </div>
                            )}
                            {error && (
                                <div className="bg-red-500 text-white px-6 py-3 rounded-xl shadow-lg flex items-center space-x-2 animate-fade-in">
                                    <AlertCircle className="w-5 h-5" />
                                    <span>{error}</span>
                                </div>
                            )}
                        </div>
                    </div>
                ) : (
                    /* No Client Selected State */
                    <div className="bg-white rounded-2xl shadow-lg p-8 text-center border-2 border-dashed border-gray-300">
                        <div className="w-24 h-24 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                            <User className="w-12 h-12 text-blue-600" />
                        </div>
                        <h3 className="text-2xl font-bold text-gray-900 mb-2">No Client Selected</h3>
                        <p className="text-gray-600 mb-6">Please select a client from the clients list to view and update their document status.</p>
                        <div className="bg-blue-50 rounded-xl p-4 inline-block">
                            <div className="flex items-center space-x-2 text-blue-700">
                                <Bell className="w-5 h-5" />
                                <span className="font-semibold">Select a client to get started</span>
                            </div>
                        </div>
                    </div>
                )}

                {/* Document Types Reference */}
                <div className="mt-8 bg-white rounded-2xl shadow-lg p-6 border border-blue-100">
                    <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center space-x-2">
                        <FileText className="w-6 h-6 text-blue-600" />
                        <span>Required Document Types</span>
                    </h3>
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                        {documentTypes.map(({ name, icon }) => (
                            <div key={name} className="flex items-center space-x-2 bg-blue-50 rounded-lg p-3 border border-blue-200">
                                <span className="text-lg">{icon}</span>
                                <span className="text-sm font-medium text-gray-700">{name}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Add some custom animations */}
            <style jsx>{`
                @keyframes fade-in {
                    from { opacity: 0; transform: translateY(10px); }
                    to { opacity: 1; transform: translateY(0); }
                }
                .animate-fade-in {
                    animation: fade-in 0.3s ease-out;
                }
            `}</style>
        </div>
    );
};

export default Document;