import { Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, Typography } from '@mui/material';

function ParticipantsByCountryTable({ participantes }) {
  return (
    <TableContainer component={Paper}>
      <Typography variant="h6" gutterBottom>
        Tabla de participantes por país
      </Typography>
      <Table>
        <TableHead>
          <TableRow>
            <TableCell>País</TableCell>
            <TableCell align="right">Cantidad</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {participantes.map((participante, index) => (
            <TableRow key={index}>
              <TableCell>{participante.pais}</TableCell>
              <TableCell align="right">{participante.total_participantes}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}

export default ParticipantsByCountryTable;