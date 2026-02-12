import { PropertyView } from '../../../backend';
import { MapPin, Edit, Trash2, Calendar } from 'lucide-react';

interface PropertyCardProps {
  property: PropertyView;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
}

export default function PropertyCard({ property, onEdit, onDelete }: PropertyCardProps) {
  const statusColors = {
    pending: 'bg-amber-500/10 text-amber-700 dark:text-amber-400',
    approved: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400',
    verified: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400',
    rejected: 'bg-rose-500/10 text-rose-700 dark:text-rose-400',
  };

  const statusColor = statusColors[property.status.status.toLowerCase() as keyof typeof statusColors] || 'bg-muted text-muted-foreground';

  const formatPrice = (amount: bigint, currency: string) => {
    const value = Number(amount) / 100;
    return `${currency} ${value.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;
  };

  return (
    <div className="overflow-hidden rounded-lg border border-border bg-card transition-all hover:shadow-lg">
      {/* Image */}
      <div className="relative aspect-video w-full overflow-hidden bg-muted">
        {property.images && property.images.length > 0 ? (
          <img
            src={property.images[0]}
            alt={property.name}
            className="h-full w-full object-cover"
          />
        ) : (
          <img
            src="/assets/generated/property-placeholder.dim_1200x675.png"
            alt={property.name}
            className="h-full w-full object-cover"
          />
        )}
        <div className="absolute right-2 top-2">
          <span className={`rounded-full px-3 py-1 text-xs font-medium ${statusColor}`}>
            {property.status.status}
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="p-4">
        <h3 className="mb-2 text-lg font-semibold text-foreground line-clamp-1">
          {property.name}
        </h3>
        
        <p className="mb-3 text-sm text-muted-foreground line-clamp-2">
          {property.description}
        </p>

        <div className="mb-3 flex items-center gap-2 text-sm text-muted-foreground">
          <MapPin className="h-4 w-4" />
          <span className="line-clamp-1">
            {property.location.city}, {property.location.country}
          </span>
        </div>

        <div className="mb-4 flex items-center gap-2 text-sm text-muted-foreground">
          <Calendar className="h-4 w-4" />
          <span className="capitalize">{property._type}</span>
        </div>

        <div className="mb-4 border-t border-border pt-3">
          <div className="text-lg font-bold text-primary">
            {formatPrice(property.price.amount, property.price.currency)}
          </div>
          <div className="text-xs text-muted-foreground">
            per {property._type === 'stay' ? 'night' : 'event'}
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-2">
          <button
            onClick={() => onEdit(property.id)}
            className="flex flex-1 items-center justify-center gap-2 rounded-md border border-border bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted"
          >
            <Edit className="h-4 w-4" />
            Edit
          </button>
          <button
            onClick={() => onDelete(property.id)}
            className="flex flex-1 items-center justify-center gap-2 rounded-md border border-destructive/50 bg-destructive/10 px-4 py-2 text-sm font-medium text-destructive transition-colors hover:bg-destructive/20"
          >
            <Trash2 className="h-4 w-4" />
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}
