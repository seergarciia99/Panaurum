import React from 'react';
import { Stepper, Step, StepLabel, Box, Button } from '@mui/material';
import './Gestion2.css'; // Import your CSS

function Menu({ steps, activeStep = 0, handleNext, handleBack }) {
  return (
    <Box sx={{ width: "100%", padding: "20px" }}>
      <div className="custom-stepper">
        <Stepper 
          activeStep={activeStep} 
          alternativeLabel
          sx={{
            '& .MuiStepLabel-root .Mui-completed': {
              color: 'var(--gold-primary)', // Custom variable from your CSS
            },
            '& .MuiStepLabel-root .Mui-active': {
              color: 'var(--gold-primary)',
            },
            '& .MuiStepConnector-line': {
              borderColor: 'var(--gold-primary)',
            },
          }}
        >
          {steps.map((label) => (
            <Step key={label}>
              <StepLabel sx={{ 
                color: 'var(--text-light)',
                '& .MuiStepLabel-label': {
                  color: 'var(--text-light)',
                },
                '& .MuiStepLabel-label.Mui-active': {
                  color: 'var(--gold-primary)',
                  fontWeight: 'bold',
                },
                '& .MuiStepLabel-label.Mui-completed': {
                  color: 'var(--gold-primary)',
                },
              }}>
                {label}
              </StepLabel>
            </Step>
          ))}
        </Stepper>
        <Box sx={{ mt: 2, mb: 1 }}>
          <Box>
            <Box sx={{ display: "flex", flexDirection: "row", pt: 2 }}>
              <Button
                className="action-button"
                color="inherit"
                disabled={activeStep === 0}
                onClick={handleBack}
                sx={{ 
                  mr: 1,
                  border: '2px solid var(--gold-primary)',
                  color: 'var(--gold-primary)',
                  '&:hover': {
                    background: 'var(--gold-primary)',
                    color: 'var(--text-dark)',
                    transform: 'translateY(-2px)',
                  },
                  '&.Mui-disabled': {
                    borderColor: 'rgba(255, 215, 0, 0.3)',
                    color: 'rgba(255, 215, 0, 0.3)',
                  }
                }}
              >
                Atrás
              </Button>
              <Button 
                className="action-button"
                variant="contained" 
                onClick={handleNext}
                sx={{ 
                  background: 'linear-gradient(145deg, var(--bg-secondary), #34495E)',
                  border: '2px solid var(--gold-primary)',
                  color: 'var(--gold-primary)',
                  '&:hover': {
                    background: 'var(--gold-primary)',
                    color: 'var(--text-dark)',
                    transform: 'translateY(-2px)',
                  }
                }}
              >
                Siguiente
              </Button>
            </Box>
          </Box>
        </Box>
      </div>
    </Box>
  );
}

export default Menu;



