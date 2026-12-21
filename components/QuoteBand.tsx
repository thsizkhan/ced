import BeaconLink from './BeaconLink';
import { DISCLOSURE } from '@/lib/site';

interface Props {
  service: string;
  title: string;
  body: string;
  button?: string;
}

export default function QuoteBand({ service, title, body, button = 'Compare free quotes →' }: Props) {
  return (
    <div className="band">
      <h2>{title}</h2>
      <p>{body}</p>
      <BeaconLink service={service} className="btn btn-amber">{button}</BeaconLink>
      <p className="disclosure">{DISCLOSURE}</p>
    </div>
  );
}
