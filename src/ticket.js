const status = document.querySelector('#ticket-status');
const content = document.querySelector('#ticket-content');
const title = document.querySelector('#page-title');
const description = document.querySelector('#page-description');
let verifiedTicket = null;

function showError(message) {
  status.textContent = message;
  status.classList.add('error');
  title.innerHTML = 'Your ticket isn’t ready<span class="pink">.</span>';
  description.textContent = 'We can only issue a ticket after Stripe confirms a completed payment.';
}

function drawTicket(ticket) {
  const canvas = document.createElement('canvas');
  canvas.width = 1400;
  canvas.height = 820;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const gradient = ctx.createLinearGradient(0, 0, 490, 820);
  gradient.addColorStop(0, '#ee744d');
  gradient.addColorStop(.46, '#d33f80');
  gradient.addColorStop(1, '#472666');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 480, 820);
  ctx.strokeStyle = '#ffffff88';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(180, 350, 340, 190, -.45, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#fff';
  ctx.font = '900 83px Arial, sans-serif';
  ctx.fillText('GOOD', 48, 575);
  ctx.fillText('NIGHTS', 48, 662);
  ctx.fillStyle = '#ffdf74';
  ctx.font = 'italic 38px Georgia, serif';
  ctx.fillText('hit different.', 52, 723);

  ctx.fillStyle = '#171717';
  ctx.font = '800 23px Arial, sans-serif';
  ctx.fillText('DESI EVENTS  ·  PARIS', 540, 82);
  ctx.fillStyle = '#aa1d5a';
  ctx.font = '800 23px Arial, sans-serif';
  ctx.fillText(`${ticket.ticketType.toUpperCase()} TICKET`, 540, 143);
  ctx.fillStyle = '#171717';
  ctx.font = '900 83px Arial, sans-serif';
  ctx.fillText('20 December', 535, 280);
  ctx.fillStyle = '#da3d7b';
  ctx.font = 'italic 86px Georgia, serif';
  ctx.fillText('Party.', 535, 375);
  ctx.fillStyle = '#555';
  ctx.font = '26px Arial, sans-serif';
  ctx.fillText('Bollywood sounds. Paris energy. Your invitation.', 540, 425);

  ctx.fillStyle = '#777';
  ctx.font = '800 18px Arial, sans-serif';
  ctx.fillText('DATE & TIME', 540, 500);
  ctx.fillText('VENUE ADDRESS', 540, 585);
  ctx.fillText('TICKET HOLDER', 540, 700);
  ctx.fillStyle = '#171717';
  ctx.font = '700 25px Arial, sans-serif';
  ctx.fillText('20 December 2026 · Time TBA', 540, 532);
  ctx.fillText('7–11 Allée Gabriel Zirnhelt', 540, 620);
  ctx.fillText('93110 Rosny-sous-Bois', 540, 652);
  ctx.fillText(fitText(ctx, ticket.holder, 780), 540, 735);

  ctx.setLineDash([9, 9]);
  ctx.strokeStyle = '#c8c1bc';
  ctx.beginPath();
  ctx.moveTo(540, 770);
  ctx.lineTo(1350, 770);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = '#666';
  ctx.font = '700 14px Arial, sans-serif';
  ctx.fillText('PAYMENT VERIFIED BY STRIPE', 540, 799);
  ctx.textAlign = 'right';
  ctx.fillText(`REF ${ticket.reference.slice(-12).toUpperCase()}`, 1350, 799);
  return canvas;
}

function fitText(ctx, value, maxWidth) {
  const clean = String(value || 'Guest');
  if (ctx.measureText(clean).width <= maxWidth) return clean;
  let shortened = clean;
  while (shortened.length && ctx.measureText(`${shortened}…`).width > maxWidth) {
    shortened = shortened.slice(0, -1);
  }
  return `${shortened}…`;
}

document.querySelector('#download-ticket').addEventListener('click', async () => {
  if (!verifiedTicket) return;
  const canvas = drawTicket(verifiedTicket);
  const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
  if (!blob) {
    status.textContent = 'The download could not be created. Please use Print / save as PDF instead.';
    status.hidden = false;
    return;
  }
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `desi-events-ticket-${verifiedTicket.reference.slice(-12)}.png`;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});

document.querySelector('#print-ticket').addEventListener('click', () => {
  if (verifiedTicket) window.print();
});

async function loadTicket() {
  const sessionId = new URLSearchParams(location.search).get('session_id');
  if (!sessionId) {
    showError('Open this page using the link Stripe provides after payment.');
    return;
  }
  try {
    const response = await fetch(`/api/ticket?session_id=${encodeURIComponent(sessionId)}`, {
      headers: { Accept: 'application/json' },
      cache: 'no-store',
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || 'Payment verification failed.');
    verifiedTicket = result;
    document.querySelector('#ticket-type').textContent = `${result.ticketType.toUpperCase()} TICKET`;
    document.querySelector('#ticket-holder').textContent = result.holder;
    document.querySelector('#ticket-reference').textContent = `REF ${result.reference.slice(-12).toUpperCase()}`;
    title.innerHTML = 'Your ticket is ready<span class="pink">.</span>';
    description.textContent = 'Your payment is confirmed. Download your ticket card and keep it with your Stripe receipt.';
    status.hidden = true;
    content.hidden = false;
  } catch (error) {
    showError(error.message);
  }
}

loadTicket();
