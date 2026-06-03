import ServiceCard from './ServiceCard';

interface ServiceItem {
  icon: string;
  label: string;
  colorClass: string;
  bgClass: string;
  highlighted?: boolean;
  actionId: string;
}

const SERVICES_DATA: ServiceItem[] = [
  {
    icon: 'description',
    label: 'Digital Documents',
    colorClass: 'text-m3-primary',
    bgClass: 'bg-m3-primary-container/20',
    actionId: 'documents',
  },
  {
    icon: 'payments',
    label: 'Pay Utilities',
    colorClass: 'text-m3-secondary',
    bgClass: 'bg-m3-secondary-container/20',
    actionId: 'utilities',
  },
  {
    icon: 'report',
    label: 'Report Issue',
    colorClass: 'text-saffron',
    bgClass: 'bg-saffron/20',
    highlighted: true,
    actionId: 'report',
  },
  {
    icon: 'directions_bus',
    label: 'Transport',
    colorClass: 'text-m3-tertiary',
    bgClass: 'bg-m3-tertiary-container/20',
    actionId: 'transport',
  },
];

interface QuickServicesProps {
  onServiceClick?: (actionId: string) => void;
}

export default function QuickServices({ onServiceClick }: QuickServicesProps) {
  return (
    <section className="w-full">
      <h2 className="font-title-md text-title-md text-m3-on-surface mb-6 tracking-tight">
        Quick Services
      </h2>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {SERVICES_DATA.map((service) => (
          <ServiceCard
            key={service.actionId}
            icon={service.icon}
            label={service.label}
            colorClass={service.colorClass}
            bgClass={service.bgClass}
            highlighted={service.highlighted}
            onClick={() => onServiceClick?.(service.actionId)}
          />
        ))}
      </div>
    </section>
  );
}
