import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { database } from '../db/firebase.js';
import { ref, push } from 'firebase/database';
import {
  FaUser,
  FaPhoneAlt,
  FaEnvelope,
  FaMapMarkerAlt,
  FaIdCard,
  FaBriefcase,
  FaSave,
  FaTimes,
  FaChevronDown,
  FaChevronUp,
  FaMoneyBillWave,
  FaChartLine,
  FaCalendarAlt,
  FaFileInvoiceDollar,
} from 'react-icons/fa';

const AddClient = () => {
  const navigate = useNavigate();
  const [isAdvancedOptionsOpen, setIsAdvancedOptionsOpen] = useState(false);
  const [clientData, setClientData] = useState({
    name: '',
    mobile: '',
    email: '',
    aadhaarNumber: '',
    panNumber: '',
    location: '',
    occupation: '',
    companyName: '',
    monthlyIncome: '',
    loanAmount: '',
    loanPurpose: '',
    interestRate: '',
    loanTenure: '',
    employmentType: '',
    creditScore: '',
    existingLoans: '',
    firstTimeApproach: [],
    findClientSource: '',
    status: 'inquiry',
    date: new Date().toISOString(),
    notes: '',
    clientResponse: '',
  });

  // Loan purpose options
  const LOAN_PURPOSE_OPTIONS = [
    { value: 'personal', label: 'Personal Loan' },
    { value: 'business', label: 'Business Loan' },
    { value: 'home', label: 'Home Loan' },
    { value: 'car', label: 'Car Loan' },
    { value: 'education', label: 'Education Loan' },
    { value: 'medical', label: 'Medical Expenses' },
    { value: 'debt-consolidation', label: 'Debt Consolidation' },
    { value: 'wedding', label: 'Wedding Expenses' },
    { value: 'home-renovation', label: 'Home Renovation' },
    { value: 'other', label: 'Other' },
  ];

  // Employment type options
  const EMPLOYMENT_OPTIONS = [
    'Salaried',
    'Self-Employed',
    'Business',
    'Professional',
    'Freelancer',
    'Student',
    'Retired',
    'Unemployed',
  ];

  // First time approach options
  const APPROACH_OPTIONS = [
    'Call',
    'Message',
    'WhatsApp',
    'Email',
    'Walk-in',
    'Referral',
    'Other',
  ];

  // Find client source options
  const FIND_CLIENT_SOURCE_OPTIONS = [
    'Website',
    'Referral',
    'Walk-in',
    'Telecaller',
    'Social Media',
    'Email Campaign',
    'SMS Campaign',
    'Existing Customer',
    'Other',
  ];

  // Client response options
  const CLIENT_RESPONSE_OPTIONS = [
    { value: 'interested', label: 'Interested', icon: <FaChartLine className="text-green-500" /> },
    { value: 'considering', label: 'Considering', icon: <FaCalendarAlt className="text-blue-500" /> },
    { value: 'not-interested', label: 'Not Interested', icon: <FaTimes className="text-red-500" /> },
    { value: 'callback-later', label: 'Callback', icon: <FaPhoneAlt className="text-yellow-500" /> },
  ];

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;

    // Handle checkbox group for first time approach
    if (name === 'firstTimeApproach') {
      setClientData((prev) => {
        const currentApproaches = prev.firstTimeApproach || [];
        if (checked) {
          return { ...prev, firstTimeApproach: [...currentApproaches, value] };
        } else {
          return {
            ...prev,
            firstTimeApproach: currentApproaches.filter((approach) => approach !== value),
          };
        }
      });
    } else {
      setClientData((prev) => ({
        ...prev,
        [name]: value,
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const clientsRef = ref(database, 'clients');
      await push(clientsRef, clientData);

      alert('Client inquiry added successfully!');
      navigate('/');
    } catch (error) {
      console.error('Error adding client:', error);
      alert('Failed to add client inquiry. Please try again.');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-blue-100 p-4 flex justify-center items-center">
      <div className="bg-white shadow-2xl rounded-2xl w-full max-w-4xl p-6 border border-blue-100">
        <div className="mb-6 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-blue-600">Add New Loan Inquiry</h1>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Basic Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block mb-2 text-gray-700 flex items-center">
                <FaUser className="mr-2 text-blue-500" />
                Client Name *
              </label>
              <input
                type="text"
                name="name"
                value={clientData.name}
                onChange={handleInputChange}
                placeholder="Enter client name"
                className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>

            <div>
              <label className="block mb-2 text-gray-700 flex items-center">
                <FaPhoneAlt className="mr-2 text-blue-500" />
                Mobile Number *
              </label>
              <input
                type="tel"
                name="mobile"
                value={clientData.mobile}
                onChange={handleInputChange}
                placeholder="Enter mobile number"
                className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
          </div>

          {/* Loan Details */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block mb-2 text-gray-700 flex items-center">
                <FaMoneyBillWave className="mr-2 text-blue-500" />
                Desired Loan Amount *
              </label>
              <input
                type="number"
                name="loanAmount"
                value={clientData.loanAmount}
                onChange={handleInputChange}
                placeholder="Enter loan amount"
                className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>

            <div>
              <label className="block mb-2 text-gray-700">Loan Purpose *</label>
              <select
                name="loanPurpose"
                value={clientData.loanPurpose}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              >
                <option value="">Select Loan Purpose</option>
                {LOAN_PURPOSE_OPTIONS.map((purpose) => (
                  <option key={purpose.value} value={purpose.value}>
                    {purpose.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Client Response */}
          <div>
            <label className="block mb-2 text-gray-700">Client Response</label>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
              {CLIENT_RESPONSE_OPTIONS.map((response) => (
                <label
                  key={response.value}
                  className="flex items-center justify-center p-3 border rounded-lg cursor-pointer hover:bg-blue-50 transition"
                >
                  <input
                    type="radio"
                    name="clientResponse"
                    value={response.value}
                    checked={clientData.clientResponse === response.value}
                    onChange={handleInputChange}
                    className="hidden"
                  />
                  <div
                    className={`flex flex-col items-center ${
                      clientData.clientResponse === response.value ? 'text-blue-500' : 'text-gray-500'
                    }`}
                  >
                    {response.icon}
                    <span className="mt-1 text-sm">{response.label}</span>
                  </div>
                </label>
              ))}
            </div>
          </div>

          {/* Advanced Options Toggle */}
          <div
            onClick={() => setIsAdvancedOptionsOpen(!isAdvancedOptionsOpen)}
            className="flex items-center justify-between cursor-pointer bg-blue-50 p-3 rounded-lg"
          >
            <span className="font-semibold text-blue-600">Advanced Options</span>
            {isAdvancedOptionsOpen ? <FaChevronUp /> : <FaChevronDown />}
          </div>

          {/* Advanced Options */}
          {isAdvancedOptionsOpen && (
            <div className="space-y-4 bg-blue-50 p-4 rounded-lg">
              {/* Personal Information */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block mb-2 text-gray-700 flex items-center">
                    <FaEnvelope className="mr-2 text-blue-500" />
                    Email Address
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={clientData.email}
                    onChange={handleInputChange}
                    placeholder="Enter email address"
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block mb-2 text-gray-700 flex items-center">
                    <FaIdCard className="mr-2 text-blue-500" />
                    Aadhaar Number
                  </label>
                  <input
                    type="text"
                    name="aadhaarNumber"
                    value={clientData.aadhaarNumber}
                    onChange={handleInputChange}
                    placeholder="Enter Aadhaar number"
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block mb-2 text-gray-700 flex items-center">
                    <FaIdCard className="mr-2 text-blue-500" />
                    PAN Number
                  </label>
                  <input
                    type="text"
                    name="panNumber"
                    value={clientData.panNumber}
                    onChange={handleInputChange}
                    placeholder="Enter PAN number"
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block mb-2 text-gray-700 flex items-center">
                    <FaMapMarkerAlt className="mr-2 text-blue-500" />
                    Location
                  </label>
                  <input
                    type="text"
                    name="location"
                    value={clientData.location}
                    onChange={handleInputChange}
                    placeholder="Enter client location"
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              {/* Employment Details */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block mb-2 text-gray-700">Employment Type</label>
                  <select
                    name="employmentType"
                    value={clientData.employmentType}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Select Employment Type</option>
                    {EMPLOYMENT_OPTIONS.map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block mb-2 text-gray-700 flex items-center">
                    <FaBriefcase className="mr-2 text-blue-500" />
                    Company Name
                  </label>
                  <input
                    type="text"
                    name="companyName"
                    value={clientData.companyName}
                    onChange={handleInputChange}
                    placeholder="Enter company name"
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block mb-2 text-gray-700">Monthly Income (₹)</label>
                  <input
                    type="number"
                    name="monthlyIncome"
                    value={clientData.monthlyIncome}
                    onChange={handleInputChange}
                    placeholder="Enter monthly income"
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block mb-2 text-gray-700">Credit Score</label>
                  <input
                    type="number"
                    name="creditScore"
                    value={clientData.creditScore}
                    onChange={handleInputChange}
                    placeholder="Enter credit score"
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    min="300"
                    max="900"
                  />
                </div>
              </div>

              {/* Loan Specific Details */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block mb-2 text-gray-700">Interest Rate (%)</label>
                  <input
                    type="number"
                    name="interestRate"
                    value={clientData.interestRate}
                    onChange={handleInputChange}
                    placeholder="Expected interest rate"
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    step="0.1"
                  />
                </div>

                <div>
                  <label className="block mb-2 text-gray-700">Loan Tenure (Months)</label>
                  <input
                    type="number"
                    name="loanTenure"
                    value={clientData.loanTenure}
                    onChange={handleInputChange}
                    placeholder="Enter loan tenure"
                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block mb-2 text-gray-700">Existing Loans (₹)</label>
                <input
                  type="number"
                  name="existingLoans"
                  value={clientData.existingLoans}
                  onChange={handleInputChange}
                  placeholder="Enter existing loan amount"
                  className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* First Time Approach */}
              <div>
                <label className="block mb-2 text-gray-700">First Contact Approach</label>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                  {APPROACH_OPTIONS.map((approach) => (
                    <label key={approach} className="inline-flex items-center">
                      <input
                        type="checkbox"
                        name="firstTimeApproach"
                        value={approach}
                        checked={clientData.firstTimeApproach.includes(approach)}
                        onChange={handleInputChange}
                        className="form-checkbox text-blue-500"
                      />
                      <span className="ml-2">{approach}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Find Client Source */}
              <div>
                <label className="block mb-2 text-gray-700">Lead Source</label>
                <select
                  name="findClientSource"
                  value={clientData.findClientSource}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Select Source</option>
                  {FIND_CLIENT_SOURCE_OPTIONS.map((source) => (
                    <option key={source} value={source}>
                      {source}
                    </option>
                  ))}
                </select>
              </div>

              {/* Notes */}
              <div>
                <label className="block mb-2 text-gray-700">Additional Notes</label>
                <textarea
                  name="notes"
                  value={clientData.notes}
                  onChange={handleInputChange}
                  placeholder="Any additional information about the client or loan requirements"
                  className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  rows="3"
                />
              </div>
            </div>
          )}

          {/* Buttons */}
          <div className="flex justify-end space-x-4 mt-6">
            <button
              type="button"
              onClick={() => navigate('/')}
              className="bg-gray-500 text-white px-4 py-2 rounded-lg hover:bg-gray-600 transition flex items-center"
            >
              <FaTimes className="mr-2" /> Cancel
            </button>
            <button
              type="submit"
              className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition flex items-center"
            >
              <FaSave className="mr-2" /> Save Inquiry
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddClient;