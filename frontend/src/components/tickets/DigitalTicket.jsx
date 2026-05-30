import React from 'react';
import { QRCodeSVG } from 'qrcode.react';

export const DigitalTicket = ({ registration }) => {
  if (!registration || !registration.qrCode) return null;

  return (
    <div className="border border-brand-cyan/30 rounded-xl p-6 bg-black/40 backdrop-blur flex flex-col items-center">
      <h3 className="text-xl font-bold text-white mb-2">{registration.event?.title}</h3>
      <p className="text-brand-muted mb-4">Admit One</p>
      
      <div className="bg-white p-4 rounded-lg mb-4">
        <QRCodeSVG value={registration.qrCode} size={200} />
      </div>
      
      <p className="text-xs text-brand-muted">Ticket ID: {registration.id}</p>
      <div className="flex gap-4 mt-4 w-full">
        <button className="flex-1 py-2 bg-brand-cyan/20 text-brand-cyan rounded font-semibold hover:bg-brand-cyan/30 transition">Download PDF</button>
        <button className="flex-1 py-2 bg-brand-purple/20 text-brand-purple rounded font-semibold hover:bg-brand-purple/30 transition">Email Ticket</button>
      </div>
    </div>
  );
};
