import { Bot, Database, FileCode, ScanText } from 'lucide-react';
import MobileDeviceMockup from '../components/MobileDeviceMockup';

/** Cover visual for a project: phone mockup for Flutter apps, a stack diagram for the Python one,
 *  or a real screenshot when `p.screenshots[0]` is set. */
export default function ProjectCover({ p }) {
  if (p.screenshots?.length) return <img className="cv-shot" src={p.screenshots[0]} alt={`${p.title} screenshot`} loading="lazy" />;
  if (p.mockupType) return <div className="cv-phone"><MobileDeviceMockup type={p.mockupType} /></div>;
  const nodes = [[FileCode, 'Python'], [ScanText, 'OCR'], [Bot, 'Agents'], [Database, 'SQLite']];
  return (
    <div className="cv-stack" aria-hidden="true">
      {nodes.map(([Icon, label], i) => (<span key={label} style={{ '--i': i }}><Icon size={22} />{label}</span>))}
    </div>
  );
}
