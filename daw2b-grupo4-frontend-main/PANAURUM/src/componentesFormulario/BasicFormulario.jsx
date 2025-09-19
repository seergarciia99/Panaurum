import { TextField, Grid, Button } from '@mui/material';

function BasicFormulario({ formData, handleChange, handleSubmit, handleImageChange }) {
    return (
        <form onSubmit={handleSubmit}>
            <Grid container spacing={2}>
                <Grid item xs={12}>
                    <TextField
                        label="Name"
                        fullWidth
                        value={formData.name}
                        onChange={handleChange('name')}
                        sx={{
                            '& .MuiOutlinedInput-root': {
                                color: '#FFD700',
                                '& fieldset': {
                                    borderColor: '#FFD700',
                                    borderWidth: '2px'
                                },
                                '&:hover fieldset': {
                                    borderColor: '#FFD700',
                                },
                                '&.Mui-focused fieldset': {
                                    borderColor: '#FFD700',
                                }
                            },
                            '& .MuiInputLabel-root': {
                                color: '#FFD700',
                                '&.Mui-focused': {
                                    color: '#FFD700',
                                }
                            },
                            '& .MuiInputBase-input': {
                                color: '#ECF0F1'
                            }
                        }}
                    />
                </Grid>
                <Grid item xs={12}>
                    <TextField
                        label="Logo"
                        fullWidth
                        type="file"
                        InputLabelProps={{
                            shrink: true,
                        }}
                        onChange={handleImageChange}
                        sx={{
                            '& .MuiOutlinedInput-root': {
                                color: '#FFD700',
                                '& fieldset': {
                                    borderColor: '#FFD700',
                                    borderWidth: '2px'
                                },
                                '&:hover fieldset': {
                                    borderColor: '#FFD700',
                                },
                                '&.Mui-focused fieldset': {
                                    borderColor: '#FFD700',
                                }
                            },
                            '& .MuiInputLabel-root': {
                                color: '#FFD700',
                                '&.Mui-focused': {
                                    color: '#FFD700',
                                }
                            },
                            '& .MuiInputBase-input': {
                                color: '#ECF0F1'
                            }
                        }}
                    />
                </Grid>
                <Grid item xs={12}>
                    <TextField
                        label="Description"
                        fullWidth
                        multiline
                        rows={4}
                        value={formData.description}
                        onChange={handleChange('description')}
                        sx={{
                            '& .MuiOutlinedInput-root': {
                                color: '#FFD700',
                                '& fieldset': {
                                    borderColor: '#FFD700',
                                    borderWidth: '2px'
                                },
                                '&:hover fieldset': {
                                    borderColor: '#FFD700',
                                },
                                '&.Mui-focused fieldset': {
                                    borderColor: '#FFD700',
                                }
                            },
                            '& .MuiInputLabel-root': {
                                color: '#FFD700',
                                '&.Mui-focused': {
                                    color: '#FFD700',
                                }
                            },
                            '& .MuiInputBase-input': {
                                color: '#ECF0F1'
                            }
                        }}
                    />
                </Grid>
                <Grid item xs={6}>
                    <TextField
                        label="Start date"
                        fullWidth
                        type="date"
                        InputLabelProps={{
                            shrink: true,
                        }}
                        value={formData.startDate}
                        onChange={handleChange('startDate')}
                        sx={{
                            '& .MuiOutlinedInput-root': {
                                color: '#FFD700',
                                '& fieldset': {
                                    borderColor: '#FFD700',
                                    borderWidth: '2px'
                                },
                                '&:hover fieldset': {
                                    borderColor: '#FFD700',
                                },
                                '&.Mui-focused fieldset': {
                                    borderColor: '#FFD700',
                                }
                            },
                            '& .MuiInputLabel-root': {
                                color: '#FFD700',
                                '&.Mui-focused': {
                                    color: '#FFD700',
                                }
                            },
                            '& .MuiInputBase-input': {
                                color: '#ECF0F1'
                            }
                        }}
                    />
                </Grid>
                <Grid item xs={6}>
                    <TextField
                        label="End date"
                        fullWidth
                        type="date"
                        InputLabelProps={{
                            shrink: true,
                        }}
                        value={formData.endDate}
                        onChange={handleChange('endDate')}
                        sx={{
                            '& .MuiOutlinedInput-root': {
                                color: '#FFD700',
                                '& fieldset': {
                                    borderColor: '#FFD700',
                                    borderWidth: '2px'
                                },
                                '&:hover fieldset': {
                                    borderColor: '#FFD700',
                                },
                                '&.Mui-focused fieldset': {
                                    borderColor: '#FFD700',
                                }
                            },
                            '& .MuiInputLabel-root': {
                                color: '#FFD700',
                                '&.Mui-focused': {
                                    color: '#FFD700',
                                }
                            },
                            '& .MuiInputBase-input': {
                                color: '#ECF0F1'
                            }
                        }}
                    />
                </Grid>
                <Grid item xs={6}>
                    <TextField
                        label="Start time"
                        fullWidth
                        type="time"
                        InputLabelProps={{
                            shrink: true,
                        }}
                        value={formData.startTime}
                        onChange={handleChange('startTime')}
                        sx={{
                            '& .MuiOutlinedInput-root': {
                                color: '#FFD700',
                                '& fieldset': {
                                    borderColor: '#FFD700',
                                    borderWidth: '2px'
                                },
                                '&:hover fieldset': {
                                    borderColor: '#FFD700',
                                },
                                '&.Mui-focused fieldset': {
                                    borderColor: '#FFD700',
                                }
                            },
                            '& .MuiInputLabel-root': {
                                color: '#FFD700',
                                '&.Mui-focused': {
                                    color: '#FFD700',
                                }
                            },
                            '& .MuiInputBase-input': {
                                color: '#ECF0F1'
                            }
                        }}
                    />
                </Grid>
                <Grid item xs={6}>
                    <TextField
                        label="End time"
                        fullWidth
                        type="time"
                        InputLabelProps={{
                            shrink: true,
                        }}
                        value={formData.endTime}
                        onChange={handleChange('endTime')}
                        sx={{
                            '& .MuiOutlinedInput-root': {
                                color: '#FFD700',
                                '& fieldset': {
                                    borderColor: '#FFD700',
                                    borderWidth: '2px'
                                },
                                '&:hover fieldset': {
                                    borderColor: '#FFD700',
                                },
                                '&.Mui-focused fieldset': {
                                    borderColor: '#FFD700',
                                }
                            },
                            '& .MuiInputLabel-root': {
                                color: '#FFD700',
                                '&.Mui-focused': {
                                    color: '#FFD700',
                                }
                            },
                            '& .MuiInputBase-input': {
                                color: '#ECF0F1'
                            }
                        }}
                    />
                </Grid>
                <Grid item xs={6}>
                    <TextField
                        label="Number of claims"
                        fullWidth
                        type="number"
                        value={formData.numClaims}
                        onChange={handleChange('numClaims')}
                        sx={{
                            '& .MuiOutlinedInput-root': {
                                color: '#FFD700',
                                '& fieldset': {
                                    borderColor: '#FFD700',
                                    borderWidth: '2px'
                                },
                                '&:hover fieldset': {
                                    borderColor: '#FFD700',
                                },
                                '&.Mui-focused fieldset': {
                                    borderColor: '#FFD700',
                                }
                            },
                            '& .MuiInputLabel-root': {
                                color: '#FFD700',
                                '&.Mui-focused': {
                                    color: '#FFD700',
                                }
                            },
                            '& .MuiInputBase-input': {
                                color: '#ECF0F1'
                            }
                        }}
                    />
                </Grid>
                <Grid item xs={6}>
                    <TextField
                        label="Heat duration"
                        fullWidth
                        type="text"
                        value={formData.heatDuration}
                        onChange={handleChange('heatDuration')}
                        sx={{
                            '& .MuiOutlinedInput-root': {
                                color: '#FFD700',
                                '& fieldset': {
                                    borderColor: '#FFD700',
                                    borderWidth: '2px'
                                },
                                '&:hover fieldset': {
                                    borderColor: '#FFD700',
                                },
                                '&.Mui-focused fieldset': {
                                    borderColor: '#FFD700',
                                }
                            },
                            '& .MuiInputLabel-root': {
                                color: '#FFD700',
                                '&.Mui-focused': {
                                    color: '#FFD700',
                                }
                            },
                            '& .MuiInputBase-input': {
                                color: '#ECF0F1'
                            }
                        }}
                    />
                </Grid>
                <Grid item xs={6}>
                    <TextField
                        label="Penalización por pepita no encontrada"
                        fullWidth
                        type="number"
                        value={formData.penalty}
                        onChange={handleChange('penalty')}
                        sx={{
                            '& .MuiOutlinedInput-root': {
                                color: '#FFD700',
                                '& fieldset': {
                                    borderColor: '#FFD700',
                                    borderWidth: '2px'
                                },
                                '&:hover fieldset': {
                                    borderColor: '#FFD700',
                                },
                                '&.Mui-focused fieldset': {
                                    borderColor: '#FFD700',
                                }
                            },
                            '& .MuiInputLabel-root': {
                                color: '#FFD700',
                                '&.Mui-focused': {
                                    color: '#FFD700',
                                }
                            },
                            '& .MuiInputBase-input': {
                                color: '#ECF0F1'
                            }
                        }}
                    />
                </Grid>
            </Grid>
        </form>
    );
}

export default BasicFormulario;
