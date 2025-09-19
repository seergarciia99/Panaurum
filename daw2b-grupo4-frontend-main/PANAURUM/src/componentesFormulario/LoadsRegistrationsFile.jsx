// components/LoadRegistrationsFile.js
import React from 'react';
import { Button, Input } from '@mui/material';

function LoadRegistrationsFile({ onFileUpload }) {
    const handleFileChange = (event) => {
        const file = event.target.files[0];
        onFileUpload(file);
    };

    return (
        <div>
            <Input
                accept="text/csv"
                style={{ display: 'none' }}
                id="upload-file"
                type="file"
                onChange={handleFileChange}
            />
            <label htmlFor="upload-file">
                <Button variant="contained" color="primary" component="span">
                    Load registrations file
                </Button>
            </label>
            <p>Total de participantes: 567</p>
        </div>
    );
}

export default LoadRegistrationsFile;
