import { MessageCircle } from 'lucide-react';
import { WA_ACCESS_URL } from '../lib/constants';

// CTA-ul mare de WhatsApp (acces conturi / contact) — structură comună:
// link extern sigur + iconiță + text. Clasele de așezare rămân la locul de
// folosire (variantele vizuale existente: mb-5 / mt-4 / gap-2.5 text-base).
// Variantele mici (pastila „WhatsApp", linkurile text) rămân separate — au
// responsabilități de afișare diferite.
export function WaCta({
  href = WA_ACCESS_URL,
  className = '',
  children,
}: {
  href?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`toy-wa flex items-center justify-center py-3.5 px-4 ${className}`}
    >
      <MessageCircle className="w-5 h-5 shrink-0" />
      <span>{children}</span>
    </a>
  );
}
