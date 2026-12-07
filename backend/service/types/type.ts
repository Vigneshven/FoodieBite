export type OpeningHour = {
  day: string;
  isClosed: boolean;
  openTime: string;
  closeTime: string;
  is24Hours: boolean;
};

// sendmessage ai progress

export type AIProgressCallback = (message: string) => void;
