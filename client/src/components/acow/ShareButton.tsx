import { useState } from 'react';
import { Share } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

const ShareButton = ({ roomId }: { roomId: string | null }) => {
  const [copied, setCopied] = useState(false);

  const handleShare = async () => {
    try {
      if (roomId) {
        await navigator.clipboard.writeText(roomId);
        setCopied(true);
      } else {
        throw new Error("roomId is null");
      }
      toast("ID copié!", {
        description: "L'ID de la room a été copié dans le presse-papier.",
        duration: 3000,
      });

      // Reset the copied state after 2 seconds
      setTimeout(() => setCopied(false), 8000);
    } catch (err) {
      console.error("Erreur lors de la copie:", err);
      toast("Erreur", {
        description: "Impossible de copier l'ID de la room.",
      });
    }
  };

  return (
    <Button
      onClick={handleShare}
      variant="outline"
      size="sm"
      className={`
        items-center gap-2 px-4 py-2 rounded-full
        border border-slate-200 shadow-sm
        ${copied ? 'bg-green-50 border-green-200' : 'bg-white'}
        hover:bg-slate-50 hover:shadow
        transition-all duration-300 ease-in-out
        focus:ring-2 focus:ring-slate-300 focus:outline-none
      `}
      aria-label="Partager l'ID de la room"
    >
      <Share
        size={18}
        className={`${copied ? 'text-green-600' : 'text-slate-700'}`}
      />
      <span className={`text-sm font-medium ${copied ? 'text-green-600' : 'text-slate-700'}`}>
        {copied ? 'Room ID Copié' : 'Partager la room'}
      </span>
    </Button>
  );
};

export default ShareButton;