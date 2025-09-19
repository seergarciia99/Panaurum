import { Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, Typography } from '@mui/material';

function ParticipantsByProvinceTable({ participantes }) {
  return (
    <TableContainer component={Paper}>
      <Typography variant="h6" gutterBottom>
        Tabla de participantes por provincia
      </Typography>
      <Table>
        <TableHead>
          <TableRow>
            <TableCell>Provincia</TableCell>
            <TableCell align="right">Cantidad</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {participantes.map((participante, index) => (
            <TableRow key={index}>
              <TableCell>{participante.region}</TableCell>
              <TableCell align="right">{participante.total_participantes}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}

export default ParticipantsByProvinceTable;