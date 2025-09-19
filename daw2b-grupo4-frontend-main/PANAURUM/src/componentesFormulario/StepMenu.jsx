import React from "react";
import { Stepper, Step, StepLabel } from "@mui/material";
import { styled } from '@mui/material/styles';

// Estilos personalizados para el Stepper
const GoldenStepper = styled(Stepper)(({ theme }) => ({
  '& .MuiStepLabel-label': {
    color: '#ECF0F1',
    '&.Mui-active': {
      color: '#FFD700',
      fontWeight: 'bold',
    },
    '&.Mui-completed': {
      color: '#D4AF37',
    }
  },
  '& .MuiStepIcon-root': {
    color: '#2C3E50',
    '&.Mui-active': {
      color: '#FFD700',
    },
    '&.Mui-completed': {
      color: '#D4AF37',
    }
  },
  '& .MuiStepConnector-line': {
    borderColor: 'rgba(255, 215, 0, 0.3)',
  }
}));

// Componente StepLabel personalizado con cursor pointer
const ClickableStepLabel = styled(StepLabel)({
  cursor: 'pointer',
  transition: 'transform 0.2s ease',
  '&:hover': {
    transform: 'translateY(-2px)',
  }
});

function StepMenu({ activeStep, setActiveStep }) {
  const steps = [
    "Basic information",
    "Registration data",
    "Customization",
    "Make it real",
  ];

  // Permite ir directamente al paso seleccionado
  const handleStepClick = (index) => {
    setActiveStep(index);
  };

  return (
    <GoldenStepper activeStep={activeStep}>
      {steps.map((label, index) => (
        <Step key={label} onClick={() => handleStepClick(index)}>
          <ClickableStepLabel>{label}</ClickableStepLabel>
        </Step>
      ))}
    </GoldenStepper>
  );
}

export default StepMenu;
