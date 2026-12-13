import { MapPin, Navigation } from 'lucide-react';

export function PickupMap({ address, latitude, longitude }: {
  address: string;
  latitude?: string;
  longitude?: string;
}) {
  const lat = Number(latitude);
  const lon = Number(longitude);
  const located = !!latitude?.trim() && !!longitude?.trim() && Number.isFinite(lat) && Number.isFinite(lon) &&
    Math.abs(lat) <= 85 && Math.abs(lon) <= 180;
  const destination = located ? `${lat},${lon}` : address;
  const bounds = [Math.max(-180, lon - .008), Math.max(-85, lat - .005),
    Math.min(180, lon + .008), Math.min(85, lat + .005)].join(',');

  return <div className="pickup-map">
    {located ? <iframe
      title={'Carte du retrait · ' + address}
      src={`https://www.openstreetmap.org/export/embed.html?bbox=${encodeURIComponent(bounds)}&layer=mapnik&marker=${lat},${lon}`}
      loading="lazy"
      referrerPolicy="no-referrer"
    /> : <div className="pickup-map-empty"><MapPin size={28} aria-hidden="true" />
      <p>Ajoutez les coordonnées du lieu pour afficher son emplacement.</p>
    </div>}
    <div className="pickup-map-caption"><span><MapPin size={16} aria-hidden="true" />{address || 'Lieu à renseigner'}</span>
      {destination && <a href={'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(destination)}
        target="_blank" rel="noreferrer"><Navigation size={16} aria-hidden="true" />Itinéraire</a>}
    </div>
  </div>;
}
