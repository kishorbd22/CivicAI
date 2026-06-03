import GlassCard from '../ui/GlassCard';
import MaterialIcon from '../ui/MaterialIcon';

interface ServiceCardProps {
  icon: string;
  label: string;
  colorClass: string; // e.g. "text-m3-primary" or "text-saffron"
  bgClass: string;    // e.g. "bg-m3-primary-container/20" or "bg-saffron/20"
  highlighted?: boolean; // if true, applies highlighted border (saffron border)
  onClick?: () => void;
}

export default function ServiceCard({
  icon,
  label,
  colorClass,
  bgClass,
  highlighted = false,
  onClick,
}: ServiceCardProps) {
  return (
    <button
      onClick={onClick}
      className="w-full text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-m3-primary focus-visible:ring-offset-2 focus-visible:ring-offset-m3-surface rounded-xl group"
    >
      <GlassCard
        whileHover={{ y: -4, scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        glowing={highlighted}
        className={`flex flex-col items-center justify-center p-6 h-full text-center transition-colors cursor-pointer ${
          highlighted ? 'saffron-border' : ''
        }`}
      >
        <div
          className={`w-12 h-12 rounded-full flex items-center justify-center transition-transform duration-300 group-hover:scale-110 ${bgClass} ${colorClass}`}
        >
          <MaterialIcon name={icon} filled className="text-current" />
        </div>
        <span className="mt-4 font-label-md text-label-md text-m3-on-surface select-none">
          {label}
        </span>
      </GlassCard>
    </button>
  );
}
