import BeaconLink from './BeaconLink';

export default function StickyCta({ service, label }: { service: string; label: string }) {
  return (
    <div className="sticky-cta">
      <BeaconLink service={service} className="btn btn-amber">{label}</BeaconLink>
    </div>
  );
}
