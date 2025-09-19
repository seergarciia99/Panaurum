import React, { createContext, useContext, useState } from 'react';

const HeatsContext = createContext();

export const useHeatsContext = () => useContext(HeatsContext);

export const HeatsProvider = ({ children }) => {
  const [heatsSummary, setHeatsSummary] = useState({
    numHeats: 0,
    fullHeatsParticipants: 0,
    leftoverParticipants: 0,
    heats: []
  });

  const calculateHeatsSummary = (totalParticipants) => {
    const maxParticipantsPerHeat = 30;
    let numHeats = Math.floor(totalParticipants / maxParticipantsPerHeat);
    let participantsRestant = totalParticipants % maxParticipantsPerHeat;

    if (participantsRestant > 0) {
      numHeats++;
    }

    let participantsPerHeat = Math.floor(totalParticipants / numHeats);
    let leftoverParticipants = totalParticipants % numHeats;

    const heats = Array(numHeats).fill(participantsPerHeat);

    for (let i = 0; i < leftoverParticipants; i++) {
      heats[i]++;
    }

    const summary = {
      numHeats,
      fullHeatsParticipants: numHeats * participantsPerHeat + leftoverParticipants,
      leftoverParticipants,
      heats,
    };

    setHeatsSummary(summary);
    return summary;
  };

  return (
    <HeatsContext.Provider value={{ heatsSummary, calculateHeatsSummary }}>
      {children}
    </HeatsContext.Provider>
  );
};
