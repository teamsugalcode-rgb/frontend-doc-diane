import Image from 'next/image';
import { cn } from '@/lib/utils';

/** Logo mark and clinic name, for the dark green side menu. The mark is dark green too, so it sits on a light tile. */
export function BrandMark({ compact = false, className }: { compact?: boolean; className?: string }) {
  return (
    <span className={cn('flex items-center gap-2.5', className)}>
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#FFFAF4] p-1">
        <Image
          src="/brand/logo-mark.png"
          alt={compact ? 'Agravante Adult Health Clinic' : ''}
          width={557}
          height={498}
          sizes="44px"
          className="h-auto w-full"
        />
      </span>
      {!compact && (
        <span className="font-display leading-tight">
          <span className="block text-base font-bold">Agravante</span>
          <span className="block text-[11px] text-white/70">Adult Health Clinic</span>
        </span>
      )}
    </span>
  );
}

/** Full clinic logo. Its background is #FFFAF4: use the same colour behind it. */
export function BrandLogo({ className }: { className?: string }) {
  return (
    <Image
      src="/brand/logo-full.jpg"
      alt="Agravante Adult Health Clinic"
      width={1182}
      height={848}
      sizes="(min-width: 1024px) 448px, 224px"
      priority
      className={cn('h-auto', className)}
    />
  );
}
