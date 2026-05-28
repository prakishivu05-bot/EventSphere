/**
 * EventSphere AI - Futuristic Certificate Generator
 * High-fidelity client-side canvas renderer for modern cyberpunk credentials.
 */

export const generateCertificate = (canvas, { attendeeName, eventTitle, completionDate, certificateId }) => {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  
  // Set dimensions for standard high-resolution landscape certificate (1920x1080)
  canvas.width = 1920;
  canvas.height = 1080;
  
  // 1. BACKGROUND DRAWING: Deep metallic black with dual-gradient corners
  ctx.fillStyle = '#060608';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  
  // Gradient Glows
  const cyanGlow = ctx.createRadialGradient(0, 0, 50, 0, 0, 700);
  cyanGlow.addColorStop(0, 'rgba(6, 182, 212, 0.12)');
  cyanGlow.addColorStop(1, 'rgba(6, 182, 212, 0)');
  ctx.fillStyle = cyanGlow;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const purpleGlow = ctx.createRadialGradient(canvas.width, canvas.height, 50, canvas.width, canvas.height, 700);
  purpleGlow.addColorStop(0, 'rgba(139, 92, 246, 0.12)');
  purpleGlow.addColorStop(1, 'rgba(139, 92, 246, 0)');
  ctx.fillStyle = purpleGlow;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // 2. CYBER GRIDS AND ACCENT LINES
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.03)';
  ctx.lineWidth = 1;
  const gridSize = 80;
  for (let x = 0; x < canvas.width; x += gridSize) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, canvas.height);
    ctx.stroke();
  }
  for (let y = 0; y < canvas.height; y += gridSize) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(canvas.width, y);
    ctx.stroke();
  }

  // 3. ELEGANT GLASSMORPHIC CARD BORDER & NEON TRIM
  // Outer glowing neon border
  ctx.strokeStyle = '#8b5cf6'; // Brand Purple
  ctx.lineWidth = 4;
  ctx.shadowColor = 'rgba(139, 92, 246, 0.4)';
  ctx.shadowBlur = 20;
  ctx.strokeRect(50, 50, canvas.width - 100, canvas.height - 100);
  
  // Secondary cyan inner accent border
  ctx.strokeStyle = '#06b6d4'; // Brand Cyan
  ctx.lineWidth = 1.5;
  ctx.shadowColor = 'rgba(6, 182, 212, 0.3)';
  ctx.shadowBlur = 10;
  ctx.strokeRect(65, 65, canvas.width - 130, canvas.height - 130);
  ctx.shadowBlur = 0; // Reset shadows for text

  // Corner tech geometric markers
  const drawCornerTech = (x, y, xDir, yDir) => {
    ctx.strokeStyle = '#06b6d4';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x, y + yDir * 40);
    ctx.lineTo(x, y);
    ctx.lineTo(x + xDir * 40, y);
    ctx.stroke();
    
    ctx.fillStyle = '#8b5cf6';
    ctx.fillRect(x + xDir * 8, y + yDir * 8, 4, 4);
  };
  drawCornerTech(65, 65, 1, 1);
  drawCornerTech(canvas.width - 65, 65, -1, 1);
  drawCornerTech(65, canvas.height - 65, 1, -1);
  drawCornerTech(canvas.width - 65, canvas.height - 65, -1, -1);

  // 4. HEADER BRANDING (EventSphere AI)
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 36px sans-serif';
  ctx.letterSpacing = '12px';
  ctx.fillText('E V E N T S P H E R E   A I', canvas.width / 2, 160);

  // Subheader badge text
  ctx.fillStyle = 'rgba(6, 182, 212, 0.85)';
  ctx.font = '600 16px sans-serif';
  ctx.letterSpacing = '4px';
  ctx.fillText('VERIFIED WEB3 & METAVERSE EXPERTISE BADGE', canvas.width / 2, 205);

  // 5. MAIN CERTIFICATE TITLE
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 68px sans-serif';
  ctx.letterSpacing = '2px';
  ctx.fillText('CERTIFICATE OF ACCOMPLISHMENT', canvas.width / 2, 330);

  // Intro text
  ctx.fillStyle = '#71717a'; // Muted color
  ctx.font = 'italic 20px sans-serif';
  ctx.letterSpacing = '1px';
  ctx.fillText('This cryptographic token of attendance is proudly presented to', canvas.width / 2, 420);

  // 6. ATTENDEE NAME (Ultra Glow & Large size)
  ctx.fillStyle = '#ffffff';
  ctx.shadowColor = 'rgba(6, 182, 212, 0.6)';
  ctx.shadowBlur = 25;
  ctx.font = 'bold 76px sans-serif';
  ctx.letterSpacing = '1px';
  ctx.fillText(attendeeName, canvas.width / 2, 520);
  ctx.shadowBlur = 0; // Reset shadow

  // Decorative name underline cyan/purple gradient
  const grad = ctx.createLinearGradient(canvas.width / 2 - 250, 0, canvas.width / 2 + 250, 0);
  grad.addColorStop(0, 'rgba(6, 182, 212, 0)');
  grad.addColorStop(0.2, '#06b6d4');
  grad.addColorStop(0.5, '#ffffff');
  grad.addColorStop(0.8, '#8b5cf6');
  grad.addColorStop(1, 'rgba(139, 92, 246, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(canvas.width / 2 - 350, 550, 700, 3);

  // 7. EVENT DESCRIPTION TEXT
  ctx.fillStyle = '#71717a';
  ctx.font = '300 22px sans-serif';
  ctx.letterSpacing = '0.5px';
  ctx.fillText('for active participation, demonstration of developer competency, and check-in validation at', canvas.width / 2, 605);

  // Event title in high contrast cyan-glow text
  ctx.fillStyle = '#06b6d4';
  ctx.font = 'bold 36px sans-serif';
  ctx.letterSpacing = '1px';
  ctx.fillText(eventTitle, canvas.width / 2, 665);

  // 8. METADATA FOOTER (Date & Verification ID)
  ctx.fillStyle = '#71717a';
  ctx.font = '600 16px sans-serif';
  ctx.letterSpacing = '2px';
  ctx.fillText(`VALIDATION DATE: ${completionDate.toUpperCase()}`, canvas.width / 2, 730);

  // 9. ELEGANT CYBER SEALS & SIGNATURES
  const centerLineY = 880;

  // Left Signature: Organizer signature
  ctx.strokeStyle = 'rgba(255,255,255,0.15)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(250, centerLineY);
  ctx.lineTo(490, centerLineY);
  ctx.stroke();

  // Simulated digital signature drawing
  ctx.strokeStyle = '#06b6d4';
  ctx.lineWidth = 3;
  ctx.font = 'italic 28px sans-serif';
  ctx.fillStyle = 'rgba(6, 182, 212, 0.7)';
  ctx.fillText('EventSphere AI Core', 370, centerLineY - 18);

  ctx.fillStyle = '#71717a';
  ctx.font = '600 13px sans-serif';
  ctx.letterSpacing = '1px';
  ctx.fillText('VERIFYING COMPILER', 370, centerLineY + 24);

  // Center Premium Golden Cyber Seal Badge
  const sealX = canvas.width / 2;
  const sealY = centerLineY - 10;
  
  // Seal outer glow radial
  const sealGlow = ctx.createRadialGradient(sealX, sealY, 5, sealX, sealY, 90);
  sealGlow.addColorStop(0, 'rgba(234, 179, 8, 0.15)');
  sealGlow.addColorStop(1, 'rgba(234, 179, 8, 0)');
  ctx.fillStyle = sealGlow;
  ctx.beginPath();
  ctx.arc(sealX, sealY, 90, 0, Math.PI * 2);
  ctx.fill();

  // Seal outer golden gear rings
  ctx.strokeStyle = '#eab308'; // Gold
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(sealX, sealY, 50, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(234, 179, 8, 0.4)';
  ctx.lineWidth = 1;
  ctx.setLineDash([6, 6]);
  ctx.beginPath();
  ctx.arc(sealX, sealY, 60, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]); // reset

  // Seal center icon (Cyber sphere mesh)
  ctx.fillStyle = '#eab308';
  ctx.beginPath();
  ctx.arc(sealX, sealY, 8, 0, Math.PI * 2);
  ctx.fill();
  
  ctx.font = 'bold 9px sans-serif';
  ctx.letterSpacing = '1.5px';
  ctx.fillText('OFFICIAL SECURE CREDENTIAL', sealX, sealY + 82);

  // Right Signature: Cryptographic Checksum / QR validation info
  ctx.strokeStyle = 'rgba(255,255,255,0.15)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(canvas.width - 490, centerLineY);
  ctx.lineTo(canvas.width - 250, centerLineY);
  ctx.stroke();

  // Hex Checksum simulation
  ctx.fillStyle = '#8b5cf6';
  ctx.font = 'normal 13px monospace';
  ctx.fillText(`SHA256:${certificateId.substring(0, 16)}...`, canvas.width - 370, centerLineY - 18);

  ctx.fillStyle = '#71717a';
  ctx.font = '600 13px sans-serif';
  ctx.letterSpacing = '1px';
  ctx.fillText('BLOCKCHAIN HASH TOKEN', canvas.width - 370, centerLineY + 24);

  // Top badge with QR anchor block
  ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
  ctx.fillRect(canvas.width - 150, 80, 70, 70);
  ctx.strokeStyle = '#06b6d4';
  ctx.lineWidth = 1;
  ctx.strokeRect(canvas.width - 150, 80, 70, 70);
  // Grid pattern inside placeholder
  ctx.strokeRect(canvas.width - 140, 90, 50, 50);
  ctx.fillStyle = '#06b6d4';
  ctx.fillRect(canvas.width - 145, 85, 10, 10);
  ctx.fillRect(canvas.width - 105, 85, 10, 10);
  ctx.fillRect(canvas.width - 145, 125, 10, 10);
};

// Export to file system download utility
export const downloadCertificateAsPNG = (canvas, attendeeName) => {
  if (!canvas) return;
  const link = document.createElement('a');
  const formattedName = attendeeName.toLowerCase().replace(/\s+/g, '-');
  link.download = `eventsphere-certificate-${formattedName}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
};

export const downloadCertificateAsPDF = (canvas, attendeeName) => {
  if (!canvas) return;
  // A clean browser utility that loads the canvas in an isolated iframe and runs print to PDF,
  // which works flawlessly cross-platform without massive library imports.
  const dataUrl = canvas.toDataURL('image/png');
  const printWindow = window.open('', '_blank');
  
  if (printWindow) {
    printWindow.document.write(`
      <html>
        <head>
          <title>Certificate - ${attendeeName}</title>
          <style>
            @page {
              size: landscape;
              margin: 0;
            }
            body {
              margin: 0;
              background-color: #030303;
              display: flex;
              align-items: center;
              justify-content: center;
              height: 100vh;
              overflow: hidden;
            }
            img {
              max-width: 100%;
              max-height: 100%;
              object-fit: contain;
            }
          </style>
        </head>
        <body>
          <img src="${dataUrl}" onload="window.print(); window.close();" />
        </body>
      </html>
    `);
    printWindow.document.close();
  }
};
