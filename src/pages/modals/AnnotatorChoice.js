// AnnotatorChoice.js
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import ChoiceModal from '../../pages/modals/ChoiceModel';
import { getAuthUser } from '../../auth/auth';

const AnnotatorChoice = () => {
  const [showModal, setShowModal] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    // Show modal immediately when component mounts
    setShowModal(true);
  }, []);

  const handleSelect = (choice) => {
    setShowModal(false);
    if (choice === 'dashboard') {
      navigate('/annotator');
    } else if (choice === 'validation') {
      navigate('/segment-validation');
    }
  };

  // Check if user is actually an annotator
  useEffect(() => {
    const userData = getAuthUser();
    if (userData?.role !== 'annotator') {
      navigate('/login');
    }
  }, [navigate]);

  return (
    <div style={{ 
      display: 'flex', 
      justifyContent: 'center', 
      alignItems: 'center', 
      height: '100vh',
      background: '#f0f2f5'
    }}>
      <ChoiceModal visible={showModal} onSelect={handleSelect} />
    </div>
  );
};

export default AnnotatorChoice;