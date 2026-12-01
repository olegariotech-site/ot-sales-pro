import { writeFile } from 'node:fs/promises';
import QRCode from 'qrcode';
import { profile } from '../assets/js/profile.js';
import { approvedUrl } from '../assets/js/utils.js';

const url = approvedUrl(profile.publicUrl);
if (!url) {
  console.error('QR Code não gerado: configure profile.publicUrl somente após homologação da URL pública.');
  process.exitCode = 1;
} else {
  const svg = await QRCode.toString(url, { type: 'svg', errorCorrectionLevel: 'M', margin: 4, color: { dark: '#080b10', light: '#ffffff' } });
  await writeFile(new URL('../assets/images/profile-qr.svg', import.meta.url), svg);
  console.log('QR Code gerado para o endereço homologado:', url);
}
