import { motion, useReducedMotion } from 'motion/react';
import { Heart } from 'lucide-react';
import type { ThemeId } from '../../types/secretSanta';

export function SantaDeliveryNote({ theme, note }: { theme: ThemeId; note: string }) {
  const reduced = useReducedMotion();
  return <motion.aside aria-label="Santa's delivery note"
    initial={reduced ? false : { opacity: 0, y: 8, scale: .98 }}
    animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: .3 }}
    className="mt-4 min-w-0 rounded-3xl bg-[#292147] p-3 sm:p-4">
    {theme === 'funny' ? <div className="flex items-center gap-3">
      <motion.span aria-hidden="true" className="shrink-0 text-3xl" initial={false}
        animate={reduced ? undefined : { rotate: [0, -9, 9, 0] }} transition={{ duration: .6 }}>🎅</motion.span>
      <div className="relative min-w-0 flex-1 rounded-3xl bg-[#fff2fa] p-4 sm:p-5 text-[#70264f]">
        <span aria-hidden="true" className="absolute -left-2 top-1/2 h-4 w-4 rotate-45 bg-[#fff2fa]" />
        <p className="text-xs font-bold uppercase tracking-wide text-[#ac2475]">Santa has something to say…</p>
        <p className="mt-2 whitespace-pre-wrap break-words text-lg sm:text-xl font-bold">“{note}” <span aria-hidden="true">😉</span></p>
      </div>
    </div> : theme === 'santa' ? <div className="text-center">
      <p className="mb-3 text-xs font-bold uppercase tracking-wide text-[#f1cc60]">✦ A secret from Santa ✦</p>
      <div className="rounded-2xl border-y-4 border-[#e6bf67] bg-gradient-to-b from-[#fff0bd] to-[#f8e4ac] px-5 py-5 text-[#704321] shadow-inner">
        <p className="whitespace-pre-wrap break-words text-lg sm:text-xl font-bold">“{note}”</p>
        <p className="mt-3 text-xs sm:text-sm text-[#91602c]">🎁 Sealed with Christmas mischief</p>
      </div>
    </div> : <div className="rounded-2xl bg-[#fff1d6] p-4 sm:p-5 text-[#794438]">
      <div className="flex items-center justify-between gap-3"><p className="text-sm font-semibold">A little note from your Santa</p><Heart aria-hidden="true" className="h-5 w-5 shrink-0 text-[#bd5667]" /></div>
      <p className="my-5 whitespace-pre-wrap break-words font-serif text-xl sm:text-2xl font-semibold italic">“{note}”</p>
      <p className="text-right text-xs sm:text-sm text-[#9a6250]">— Your mysterious Santa 🎅</p>
    </div>}
  </motion.aside>;
}
