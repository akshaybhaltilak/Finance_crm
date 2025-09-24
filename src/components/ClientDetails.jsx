import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { database } from '../db/firebase.js';
import { get, ref, remove, update } from 'firebase/database';
import {
  FaUser,
  FaPhoneAlt,
  FaEnvelope,
  FaMapMarkerAlt,
  FaIdCard,
  FaBriefcase,
  FaMoneyBillWave,
  FaCalendar,
  FaEdit,
  FaTrash,
  FaSave,
  FaTimes,
  FaChartLine,
  FaClock,
  FaArrowLeft,
  FaWhatsapp,
  FaCommentAlt,
  FaSms,
  FaHandshake,
  FaHistory,
  FaCreditCard,
  FaUniversity,
  FaChartBar,
  FaFileInvoiceDollar,
  FaCalculator,
  FaPercentage,
  FaBusinessTime,
} from 'react-icons/fa';

const ClientDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [client, setClient] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editedClient, setEditedClient] = useState({});
  const [loading, setLoading] = useState(true);
  const [messageType, setMessageType] = useState('');
  const [showMessageTemplates, setShowMessageTemplates] = useState(false);

  useEffect(() => {
    const fetchClientDetails = async () => {
      try {
        const clientRef = ref(database, `clients/${id}`);
        const snapshot = await get(clientRef);

        if (snapshot.exists()) {
          const clientData = snapshot.val();
          setClient({ id, ...clientData });
          setEditedClient({ id, ...clientData });
        } else {
          console.error('No client found');
          navigate('/');
        }
        setLoading(false);
      } catch (error) {
        console.error('Error fetching client details:', error);
        setLoading(false);
      }
    };

    fetchClientDetails();
  }, [id, navigate]);

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this loan inquiry?')) {
      try {
        const clientRef = ref(database, `clients/${id}`);
        await remove(clientRef);
        navigate('/');
      } catch (error) {
        console.error('Error deleting client:', error);
      }
    }
  };

  const handleEdit = () => {
    setIsEditing(true);
  };

  const handleSave = async () => {
    try {
      const clientRef = ref(database, `clients/${id}`);
      await update(clientRef, editedClient);
      setClient({ ...editedClient });
      setIsEditing(false);
    } catch (error) {
      console.error('Error updating client:', error);
    }
  };

  const handleCancel = () => {
    setEditedClient(client);
    setIsEditing(false);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setEditedClient((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleBack = () => {
    navigate('/');
  };

  const handleCall = () => {
    if (client.mobile) {
      window.location.href = `tel:${client.mobile}`;
    }
  };

  const handleWhatsApp = () => {
    if (client.mobile) {
      window.open(`https://wa.me/${client.mobile.replace(/\D/g, '')}`, '_blank');
    }
    setMessageType('whatsapp');
    setShowMessageTemplates(true);
  };

  const handleEmail = () => {
    if (client.email) {
      window.location.href = `mailto:${client.email}`;
    }
    setMessageType('email');
    setShowMessageTemplates(true);
  };

  const handleSMS = () => {
    if (client.mobile) {
      window.location.href = `sms:${client.mobile}`;
    }
    setMessageType('sms');
    setShowMessageTemplates(true);
  };

  // Finance-specific message templates
  const messageTemplates = {
    whatsapp: [
      "Hi ${client.name}, thank you for your interest in our loan services. We'd like to discuss your ${client.loanPurpose} requirement of ₹${client.loanAmount}.",
      "Hello ${client.name}, following up on your loan inquiry. Your application for ${client.loanPurpose} loan is being processed.",
      "Hi ${client.name}, we have great news! Your loan application has been pre-approved. Please contact us for next steps."
    ],
    email: [
      "Subject: Loan Application Update\n\nDear ${client.name},\n\nThank you for your loan inquiry for ${client.loanPurpose}. We are processing your application for ₹${client.loanAmount} and will update you shortly.\n\nBest regards,\nLoan Department",
      "Subject: Document Requirements for Loan Application\n\nDear ${client.name},\n\nTo proceed with your ${client.loanPurpose} loan application, we require the following documents...\n\nThank you,\nLoan Processing Team",
      "Subject: Loan Offer\n\nDear ${client.name},\n\nWe are pleased to offer you a loan of ₹${client.loanAmount} for ${client.loanPurpose} at ${client.interestRate}% interest rate.\n\nSincerely,\nLoan Approval Team"
    ],
    sms: [
      "Hi ${client.name}, your loan application is under process. We'll contact you soon. Thank you for choosing us.",
      "${client.name}, your loan application requires additional documents. Please visit our branch or contact us.",
      "Congratulations ${client.name}! Your loan of ₹${client.loanAmount} has been approved. Contact us for disbursement."
    ]
  };

  const sendTemplate = (template) => {
    const processedTemplate = template.replace(/\${client\.([^}]+)}/g, (match, prop) => {
      return client[prop] || '';
    });

    switch (messageType) {
      case 'whatsapp':
        window.open(`https://wa.me/${client.mobile.replace(/\D/g, '')}?text=${encodeURIComponent(processedTemplate)}`, '_blank');
        break;
      case 'email':
        const subject = processedTemplate.match(/Subject: ([^\n]*)/)?.[1] || 'Loan Application Update';
        const body = processedTemplate.replace(/Subject: [^\n]*\n\n/, '');
        window.location.href = `mailto:${client.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
        break;
      case 'sms':
        window.location.href = `sms:${client.mobile}?body=${encodeURIComponent(processedTemplate)}`;
        break;
      default:
        console.error('Unknown message type');
    }

    setShowMessageTemplates(false);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-gradient-to-r from-blue-50 to-blue-100">
        <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-blue-500"></div>
      </div>
    );
  }

  if (!client) {
    return <div>Client not found</div>;
  }

  // Finance-specific options
  const CLIENT_RESPONSE_OPTIONS = [
    { value: 'interested', label: 'Interested', icon: <FaChartLine className="text-green-500" /> },
    { value: 'considering', label: 'Considering', icon: <FaClock className="text-yellow-500" /> },
    { value: 'not-interested', label: 'Not Interested', icon: <FaTimes className="text-red-500" /> },
    { value: 'document-pending', label: 'Docs Pending', icon: <FaFileInvoiceDollar className="text-orange-500" /> },
  ];

  const LOAN_PURPOSE_OPTIONS = [
    { value: 'personal', label: 'Personal Loan' },
    { value: 'business', label: 'Business Loan' },
    { value: 'home', label: 'Home Loan' },
    { value: 'car', label: 'Car Loan' },
    { value: 'education', label: 'Education Loan' },
    { value: 'medical', label: 'Medical Expenses' },
    { value: 'debt-consolidation', label: 'Debt Consolidation' },
  ];

  const EMPLOYMENT_OPTIONS = [
    'Salaried',
    'Self-Employed',
    'Business',
    'Professional',
    'Freelancer',
    'Student',
    'Retired',
  ];

  const CLIENT_SOURCE_OPTIONS = [
    { value: 'website', label: 'Website', icon: <FaUniversity className="text-blue-500" /> },
    { value: 'referral', label: 'Referral', icon: <FaHandshake className="text-green-600" /> },
    { value: 'walk-in', label: 'Walk-in', icon: <FaUser className="text-purple-600" /> },
    { value: 'telecaller', label: 'Telecaller', icon: <FaPhoneAlt className="text-blue-400" /> },
    { value: 'social-media', label: 'Social Media', icon: <FaChartBar className="text-red-500" /> },
    { value: 'email-campaign', label: 'Email Campaign', icon: <FaEnvelope className="text-gray-600" /> },
  ];

  const APPROACH_OPTIONS = [
    { value: 'call', label: 'Phone Call', icon: <FaPhoneAlt className="text-green-600" /> },
    { value: 'whatsapp', label: 'WhatsApp', icon: <FaWhatsapp className="text-green-600" /> },
    { value: 'email', label: 'Email', icon: <FaEnvelope className="text-blue-600" /> },
    { value: 'in-person', label: 'In Person', icon: <FaHandshake className="text-orange-600" /> },
  ];

  const getSourceIcon = (source) => {
    const option = CLIENT_SOURCE_OPTIONS.find(opt => opt.value === source);
    return option ? option.icon : <FaUniversity className="text-gray-500" />;
  };

  const getApproachIcon = (approach) => {
    const option = APPROACH_OPTIONS.find(opt => opt.value === approach);
    return option ? option.icon : null;
  };

  // Calculate EMI (simplified calculation)
  const calculateEMI = (principal, rate, tenure) => {
    if (!principal || !rate || !tenure) return 0;
    const monthlyRate = rate / 12 / 100;
    const emi = principal * monthlyRate * Math.pow(1 + monthlyRate, tenure) / 
               (Math.pow(1 + monthlyRate, tenure) - 1);
    return Math.round(emi);
  };

  const emi = calculateEMI(
    parseFloat(client.loanAmount) || 0,
    parseFloat(client.interestRate) || 0,
    parseFloat(client.loanTenure) || 0
  );

  return (
    <div className="min-h-screen bg-gradient-to-r from-blue-50 to-blue-100 p-3 md:p-6">
      <div className="bg-white shadow-2xl rounded-2xl w-full max-w-6xl mx-auto p-4 md:p-6 border border-blue-100">
        <div className="flex justify-between items-center mb-4">
          <button
            onClick={handleBack}
            className="bg-blue-500 text-white p-2 rounded-full hover:bg-blue-600 transition flex items-center justify-center"
          >
            <FaArrowLeft className="text-lg" />
          </button>
          <h1 className="text-xl md:text-2xl font-bold text-blue-600">Loan Inquiry Details</h1>
          <div className="flex space-x-2">
            {!isEditing ? (
              <>
                <button
                  onClick={handleEdit}
                  className="bg-blue-500 text-white p-2 rounded-full hover:bg-blue-600 transition flex items-center justify-center"
                  title="Edit"
                >
                  <FaEdit className="text-lg" />
                </button>
                <button
                  onClick={handleDelete}
                  className="bg-red-500 text-white p-2 rounded-full hover:bg-red-600 transition flex items-center justify-center"
                  title="Delete"
                >
                  <FaTrash className="text-lg" />
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={handleSave}
                  className="bg-green-500 text-white p-2 rounded-full hover:bg-green-600 transition flex items-center justify-center"
                  title="Save"
                >
                  <FaSave className="text-lg" />
                </button>
                <button
                  onClick={handleCancel}
                  className="bg-gray-500 text-white p-2 rounded-full hover:bg-gray-600 transition flex items-center justify-center"
                  title="Cancel"
                >
                  <FaTimes className="text-lg" />
                </button>
              </>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap justify-center gap-3 mb-6 p-3 bg-blue-50 rounded-xl">
          <button
            onClick={handleCall}
            className="bg-green-500 text-white px-4 py-2 rounded-full hover:bg-green-600 transition flex items-center shadow-md transform hover:scale-105"
            disabled={!client.mobile}
          >
            <FaPhoneAlt className="mr-2" /> Call
          </button>
          <button
            onClick={handleWhatsApp}
            className="bg-green-600 text-white px-4 py-2 rounded-full hover:bg-green-700 transition flex items-center shadow-md transform hover:scale-105"
            disabled={!client.mobile}
          >
            <FaWhatsapp className="mr-2" /> WhatsApp
          </button>
          <button
            onClick={handleEmail}
            className="bg-blue-500 text-white px-4 py-2 rounded-full hover:bg-blue-600 transition flex items-center shadow-md transform hover:scale-105"
            disabled={!client.email}
          >
            <FaEnvelope className="mr-2" /> Email
          </button>
          <button
            onClick={handleSMS}
            className="bg-blue-400 text-white px-4 py-2 rounded-full hover:bg-blue-500 transition flex items-center shadow-md transform hover:scale-105"
            disabled={!client.mobile}
          >
            <FaSms className="mr-2" /> SMS
          </button>
        </div>

        {/* Client Info Card */}
        <div className="bg-white rounded-xl shadow-md p-4 mb-6 border-l-4 border-blue-500">
          <div className="flex items-center space-x-3 mb-3">
            <div className="bg-blue-100 p-3 rounded-full">
              <FaUser className="text-blue-500 text-xl" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-800">{client.name}</h2>
              <div className="flex items-center flex-wrap gap-2">
                <span
                  className={`px-2 py-1 rounded-full text-xs font-medium ${
                    client.status === 'inquiry' 
                      ? 'bg-yellow-100 text-yellow-800'
                      : client.status === 'approved'
                      ? 'bg-green-100 text-green-800'
                      : 'bg-red-100 text-red-800'
                  }`}
                >
                  {client.status === 'inquiry' ? 'Inquiry' : client.status === 'approved' ? 'Approved' : 'Rejected'}
                </span>
                <span className="text-sm text-gray-500">
                  {new Date(client.date).toLocaleDateString('en-IN', {
                    day: '2-digit',
                    month: 'short',
                    year: 'numeric',
                  })}
                </span>
                {client.findClientSource && (
                  <div className="flex items-center">
                    <span className="text-xs text-gray-600">Source:</span>
                    <div className="ml-1">
                      {getSourceIcon(client.findClientSource)}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Message Templates Modal */}
        {showMessageTemplates && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-xl w-full max-w-md p-5">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-bold">
                  {messageType === 'whatsapp' && "WhatsApp Templates"}
                  {messageType === 'email' && "Email Templates"}
                  {messageType === 'sms' && "SMS Templates"}
                </h3>
                <button
                  onClick={() => setShowMessageTemplates(false)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <FaTimes />
                </button>
              </div>

              <div className="space-y-3 max-h-96 overflow-y-auto">
                {messageTemplates[messageType]?.map((template, index) => (
                  <div
                    key={index}
                    className="p-3 border rounded-lg hover:bg-blue-50 cursor-pointer"
                    onClick={() => sendTemplate(template)}
                  >
                    <p className="text-sm whitespace-pre-line">{template.replace(/\${client\.([^}]+)}/g, (match, prop) => {
                      return client[prop] || '';
                    })}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Loan Details Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4">
          {/* Loan Summary */}
          <div className="bg-blue-50 p-4 rounded-xl border border-blue-200">
            <h3 className="text-md font-bold text-blue-700 mb-3 flex items-center">
              <FaMoneyBillWave className="mr-2" />
              Loan Summary
            </h3>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Loan Amount:</span>
                <span className="font-semibold">₹{client.loanAmount || '0'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Interest Rate:</span>
                <span className="font-semibold">{client.interestRate || '0'}%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Tenure:</span>
                <span className="font-semibold">{client.loanTenure || '0'} months</span>
              </div>
              <div className="flex justify-between border-t pt-2">
                <span className="text-sm text-gray-600">Estimated EMI:</span>
                <span className="font-bold text-blue-700">₹{emi.toLocaleString()}</span>
              </div>
            </div>
          </div>

          {/* Personal Information */}
          <div className="bg-white p-4 rounded-xl shadow-md border border-gray-100">
            <h3 className="text-md font-bold text-blue-600 mb-3 border-b pb-2">Personal Information</h3>
            
            <div className="space-y-3">
              <div className="flex items-center space-x-3">
                <FaPhoneAlt className="text-blue-500" />
                {isEditing ? (
                  <input
                    type="tel"
                    name="mobile"
                    value={editedClient.mobile || ''}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 text-sm"
                    placeholder="Mobile Number"
                  />
                ) : (
                  <span className="text-sm text-gray-800">{client.mobile}</span>
                )}
              </div>

              <div className="flex items-center space-x-3">
                <FaEnvelope className="text-blue-500" />
                {isEditing ? (
                  <input
                    type="email"
                    name="email"
                    value={editedClient.email || ''}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 text-sm"
                    placeholder="Email Address"
                  />
                ) : (
                  <span className="text-sm text-gray-800 break-all">{client.email}</span>
                )}
              </div>

              <div className="flex items-center space-x-3">
                <FaIdCard className="text-blue-500" />
                {isEditing ? (
                  <input
                    type="text"
                    name="aadhaarNumber"
                    value={editedClient.aadhaarNumber || ''}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 text-sm"
                    placeholder="Aadhaar Number"
                  />
                ) : (
                  <span className="text-sm text-gray-800">{client.aadhaarNumber}</span>
                )}
              </div>

              <div className="flex items-center space-x-3">
                <FaMapMarkerAlt className="text-blue-500" />
                {isEditing ? (
                  <input
                    type="text"
                    name="location"
                    value={editedClient.location || ''}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 text-sm"
                    placeholder="Location"
                  />
                ) : (
                  <span className="text-sm text-gray-800">{client.location}</span>
                )}
              </div>
            </div>
          </div>

          {/* Employment & Financial Details */}
          <div className="bg-white p-4 rounded-xl shadow-md border border-gray-100">
            <h3 className="text-md font-bold text-blue-600 mb-3 border-b pb-2">Employment & Financial</h3>
            
            <div className="space-y-3">
              <div className="flex items-center space-x-3">
                <FaBriefcase className="text-blue-500" />
                {isEditing ? (
                  <select
                    name="employmentType"
                    value={editedClient.employmentType || ''}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 text-sm"
                  >
                    <option value="">Select Employment</option>
                    {EMPLOYMENT_OPTIONS.map((type) => (
                      <option key={type} value={type}>{type}</option>
                    ))}
                  </select>
                ) : (
                  <span className="text-sm text-gray-800">{client.employmentType}</span>
                )}
              </div>

              <div className="flex items-center space-x-3">
                <FaUniversity className="text-blue-500" />
                {isEditing ? (
                  <input
                    type="text"
                    name="companyName"
                    value={editedClient.companyName || ''}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 text-sm"
                    placeholder="Company Name"
                  />
                ) : (
                  <span className="text-sm text-gray-800">{client.companyName}</span>
                )}
              </div>

              <div className="flex items-center space-x-3">
                <FaChartBar className="text-blue-500" />
                {isEditing ? (
                  <input
                    type="number"
                    name="monthlyIncome"
                    value={editedClient.monthlyIncome || ''}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 text-sm"
                    placeholder="Monthly Income"
                  />
                ) : (
                  <span className="text-sm text-gray-800">₹{client.monthlyIncome}</span>
                )}
              </div>

              <div className="flex items-center space-x-3">
                <FaCreditCard className="text-blue-500" />
                {isEditing ? (
                  <input
                    type="number"
                    name="creditScore"
                    value={editedClient.creditScore || ''}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 text-sm"
                    placeholder="Credit Score"
                    min="300"
                    max="900"
                  />
                ) : (
                  <span className="text-sm text-gray-800">{client.creditScore}</span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Loan Specific Details */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          {/* Loan Purpose & Details */}
          <div className="bg-white p-4 rounded-xl shadow-md border border-gray-100">
            <h3 className="text-md font-bold text-blue-600 mb-3 border-b pb-2">Loan Details</h3>
            
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Loan Purpose</label>
                {isEditing ? (
                  <select
                    name="loanPurpose"
                    value={editedClient.loanPurpose || ''}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 text-sm"
                  >
                    <option value="">Select Purpose</option>
                    {LOAN_PURPOSE_OPTIONS.map((purpose) => (
                      <option key={purpose.value} value={purpose.value}>
                        {purpose.label}
                      </option>
                    ))}
                  </select>
                ) : (
                  <span className="text-sm text-gray-800">
                    {LOAN_PURPOSE_OPTIONS.find(p => p.value === client.loanPurpose)?.label || 'Not specified'}
                  </span>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Loan Amount (₹)</label>
                  {isEditing ? (
                    <input
                      type="number"
                      name="loanAmount"
                      value={editedClient.loanAmount || ''}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 text-sm"
                    />
                  ) : (
                    <span className="text-sm text-gray-800">₹{client.loanAmount}</span>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Interest Rate (%)</label>
                  {isEditing ? (
                    <input
                      type="number"
                      name="interestRate"
                      value={editedClient.interestRate || ''}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 text-sm"
                      step="0.1"
                    />
                  ) : (
                    <span className="text-sm text-gray-800">{client.interestRate}%</span>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Tenure (Months)</label>
                  {isEditing ? (
                    <input
                      type="number"
                      name="loanTenure"
                      value={editedClient.loanTenure || ''}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 text-sm"
                    />
                  ) : (
                    <span className="text-sm text-gray-800">{client.loanTenure} months</span>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Existing Loans (₹)</label>
                  {isEditing ? (
                    <input
                      type="number"
                      name="existingLoans"
                      value={editedClient.existingLoans || ''}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 text-sm"
                    />
                  ) : (
                    <span className="text-sm text-gray-800">₹{client.existingLoans || '0'}</span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Client Response & Source */}
          <div className="bg-white p-4 rounded-xl shadow-md border border-gray-100">
            <h3 className="text-md font-bold text-blue-600 mb-3 border-b pb-2">Inquiry Details</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Client Response</label>
                {isEditing ? (
                  <select
                    name="clientResponse"
                    value={editedClient.clientResponse || ''}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 text-sm"
                  >
                    <option value="">Select Response</option>
                    {CLIENT_RESPONSE_OPTIONS.map((response) => (
                      <option key={response.value} value={response.value}>
                        {response.label}
                      </option>
                    ))}
                  </select>
                ) : (
                  <div className="flex items-center">
                    {CLIENT_RESPONSE_OPTIONS.find((r) => r.value === client.clientResponse)?.icon}
                    <span className="ml-2 text-sm text-gray-800">
                      {CLIENT_RESPONSE_OPTIONS.find((r) => r.value === client.clientResponse)?.label || 'Not specified'}
                    </span>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Lead Source</label>
                {isEditing ? (
                  <select
                    name="findClientSource"
                    value={editedClient.findClientSource || ''}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 text-sm"
                  >
                    <option value="">Select Source</option>
                    {CLIENT_SOURCE_OPTIONS.map((source) => (
                      <option key={source.value} value={source.value}>
                        {source.label}
                      </option>
                    ))}
                  </select>
                ) : (
                  <div className="flex items-center">
                    {getSourceIcon(client.findClientSource)}
                    <span className="ml-2 text-sm text-gray-800">
                      {CLIENT_SOURCE_OPTIONS.find(s => s.value === client.findClientSource)?.label || 'Not specified'}
                    </span>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">First Contact</label>
                {isEditing ? (
                  <select
                    name="firstTimeApproach"
                    value={editedClient.firstTimeApproach || ''}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 text-sm"
                  >
                    <option value="">Select Approach</option>
                    {APPROACH_OPTIONS.map((approach) => (
                      <option key={approach.value} value={approach.value}>
                        {approach.label}
                      </option>
                    ))}
                  </select>
                ) : (
                  <div className="flex items-center">
                    {getApproachIcon(client.firstTimeApproach)}
                    <span className="ml-2 text-sm text-gray-800">
                      {APPROACH_OPTIONS.find(a => a.value === client.firstTimeApproach)?.label || 'Not specified'}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Additional Notes */}
        <div className="bg-white p-4 rounded-xl shadow-md border border-gray-100">
          <h3 className="text-md font-bold text-blue-600 mb-3 border-b pb-2">
            <div className="flex items-center">
              <FaCommentAlt className="mr-2 text-blue-500" />
              <span>Additional Notes</span>
            </div>
          </h3>

          {isEditing ? (
            <textarea
              name="notes"
              value={editedClient.notes || ''}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 text-sm"
              placeholder="Add any additional notes about the loan inquiry..."
              rows="4"
            />
          ) : (
            <p className="text-sm text-gray-800 whitespace-pre-line">
              {client.notes || 'No additional notes provided.'}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default ClientDetails;