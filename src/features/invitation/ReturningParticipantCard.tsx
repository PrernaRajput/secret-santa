import React from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Sparkles, UserCog } from 'lucide-react';
import type { ParticipantProfile, SecretSantaEvent, ThemeId } from '../../types/secretSanta';
import { THEME_CONFIGS } from '../../components/themes/ThemeConfig';
import { FestiveCharacters, ThemeCardTrim } from '../../components/themes/FestiveCharacters';
import { AvatarGraphic } from '../../components/avatars/AvatarGraphic';
import { playChimeSound, playPopSound } from '../../utils/sound';

interface ReturningParticipantCardProps {
  theme: ThemeId;
  event: SecretSantaEvent;
  participant: ParticipantProfile;
  onEnterWorkshop: () => void;
  onViewDetails: () => void;
  onSwitchAccount?: () => void;
}

export const ReturningParticipantCard: React.FC<ReturningParticipantCardProps> = ({
  theme,
  event,
  participant,
  onEnterWorkshop,
  onViewDetails,
  onSwitchAccount,
}) => {
  const cfg = THEME_CONFIGS[theme];
  const now = Date.now();
  const isRevealed = event.isMatched && now >= event.gifteeRevealAt.getTime();
  const statusSummary = !event.isMatched
    ? 'Registered · Waiting for Gift Match'
    : isRevealed
      ? 'Matched · Giftee Reveal Unlocked!'
      : 'Matched · Countdown Underway!';

  return (
    <motion.section
      initial={{ opacity: 0, y: 20, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      className="w-full max-w-xl mx-auto"
      aria-label="Welcome Back Secret Santa"
    >
      <div
        className={`relative rounded-[32px] p-6 sm:p-9 overflow-hidden text-center ${cfg.cardClass} ${cfg.cardText}`}
      >
        <ThemeCardTrim theme={theme} />
        <div className="mb-3">
          <FestiveCharacters theme={theme} mood="celebrating" compact />
        </div>

        <div className="relative z-10 flex flex-col items-center space-y-5">
          <div className="space-y-1.5">
            <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-rose-700">
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              {event.name}
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight">
              Ho Ho Hold Up! 🎅
            </h1>
            <p className="font-display text-lg sm:text-xl font-bold text-rose-700">
              Santa remembers you!
            </p>
            <p className={`text-sm ${cfg.mutedText}`}>
              Welcome back to the Christmas magic! ✨
            </p>
          </div>

          <div className="w-full rounded-2xl bg-white/80 border border-slate-200/90 p-4 flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left shadow-sm">
            <AvatarGraphic
              avatarId={participant.avatarId}
              size={84}
              hasGoldenCrown={Boolean(participant.hasGoldenDetectiveCrown)}
              className="shrink-0"
            />
            <div className="min-w-0 flex-1 space-y-1">
              <div className="font-display text-xl font-bold text-slate-900 truncate">
                {participant.name}
              </div>
              <div className="text-xs font-semibold text-emerald-800">
                {statusSummary}
              </div>
              {participant.address?.city && (
                <div className="text-xs text-slate-500 truncate">
                  Deliveries to {participant.address.city}
                  {participant.address.state ? `, ${participant.address.state}` : ''}
                </div>
              )}
            </div>
          </div>

          <div className="w-full space-y-2.5 pt-1">
            <button
              type="button"
              onClick={() => {
                playChimeSound();
                onEnterWorkshop();
              }}
              className="btn-3d-red snow-button w-full min-h-[54px] px-6 py-3 rounded-2xl text-white font-display font-bold text-base sm:text-lg inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Enter Santa&apos;s Workshop 🎁</span>
              <ArrowRight className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={() => {
                playPopSound();
                onViewDetails();
              }}
              className="w-full min-h-[46px] px-5 py-2.5 rounded-2xl bg-white hover:bg-slate-50 border border-slate-300 text-slate-800 font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <UserCog className="w-4 h-4 text-slate-600" />
              View My Details
            </button>
          </div>

          {onSwitchAccount && (
            <button
              type="button"
              onClick={onSwitchAccount}
              className="text-xs font-medium text-slate-500 hover:text-slate-800 underline underline-offset-2 cursor-pointer"
            >
              Not {participant.name}? Open a different invitation link
            </button>
          )}
        </div>
      </div>
    </motion.section>
  );
};
