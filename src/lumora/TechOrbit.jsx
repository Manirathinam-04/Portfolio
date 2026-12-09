import { Database, Network, ScanText } from 'lucide-react';
import { AndroidBrandIcon, DartBrandIcon, FigmaBrandIcon, FirebaseBrandIcon, FlutterBrandIcon, GitBrandIcon, PostmanBrandIcon, PythonBrandIcon } from './BrandIcons';

const Lucide = (I) => function L({ size }) { return <I size={size} color="#1A1818" strokeWidth={1.8} />; };
const INNER = [['Flutter', FlutterBrandIcon], ['Python', PythonBrandIcon], ['Dart', DartBrandIcon]];
const MID = [['Git', GitBrandIcon], ['REST API', Lucide(Network)], ['Firebase', FirebaseBrandIcon], ['Figma', FigmaBrandIcon]];
const OUTER = [['Postman', PostmanBrandIcon], ['Android', AndroidBrandIcon], ['SQLite', Lucide(Database)], ['OCR', Lucide(ScanText)]];

/** Tech icons that circle behind the portrait. Decorative (aria-hidden). */
export default function TechOrbit() {
  const ring = (items, cls) => (
    <div className={`orbit ${cls}`}>
      {items.map(([name, Icon], i) => (
        <span key={name} className="orb" style={{ '--a': `${(360 / items.length) * i}deg` }} title={name}>
          <span className="orb-in"><Icon size={26} /></span>
        </span>
      ))}
    </div>
  );
  return <div className="orbits" aria-hidden="true">{ring(INNER, 'o1')}{ring(MID, 'o2')}{ring(OUTER, 'o3')}</div>;
}
