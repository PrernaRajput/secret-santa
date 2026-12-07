import React, {lazy, Suspense, useEffect, useMemo, useState} from "react";
import {motion} from "motion/react";
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Clock,
  Edit3,
  PackageCheck,
  RefreshCw,
  Sparkles,
  Gift,
  Eye,
  Megaphone,
  Truck,
  Wallet,
} from "lucide-react";
import {
  DeliveryAcknowledgmentRecord,
  DeliveryProgressRecord,
  IncomingAssignment,
  MatchAssignment,
  ParticipantProfile,
  SantaIdentityReveal,
  SecretSantaEvent,
  ThemeId,
  WorkshopFeatureId,
} from "../../types/secretSanta";
import {THEME_CONFIGS} from "../../components/themes/ThemeConfig";
import {
  FestiveCharacters,
  ThemeCardTrim,
} from "../../components/themes/FestiveCharacters";
import {AvatarGraphic} from "../../components/avatars/AvatarGraphic";
import {
  fetchMyGifteeMatch,
  fetchMySecretSantaIdentity,
} from "../../services/secretSantaService";
import {
  fetchMySantaGuesses,
  subscribeToDeliveryAcknowledgment,
  subscribeToDeliveryProgress,
  subscribeToIncomingAssignment,
} from "../../services/workshopService";
import {WORKSHOP_DATA_RESET_EVENT} from "../../services/adminTestingResetService";
import {SantaDeliveryNote} from "../../components/themes/SantaDeliveryNote";
import {MatchingWaitingView} from "../../components/themes/MatchingWaitingView";
import {DELIVERY_STAGES} from "../../data/workshopContent";
import {playChimeSound, playPopSound} from "../../utils/sound";
import {
  formatBudgetGuide,
  getDeliveryStageInfo,
  hasCorrectSantaGuess,
} from "../../utils/workshopLogic";
import {GoldenSecretEnvelope} from "../../components/secret/GoldenSecretEnvelope";
import {WorkshopScooterLoader} from "../../components/loading/WorkshopScooterLoader";
import {FeatureErrorBoundary} from "../../components/common/ErrorBoundary";
import {
  formatCompactCountdown,
  LiveCountdownBlocks,
} from "./LiveCountdownBlocks";
import {useAnimationQuality} from "../../utils/performanceQuality";
import {scheduleIdlePrefetch} from "../../utils/prefetch";
import {GroupAnnouncement} from "../../types/rbac";
import {listGroupAnnouncements} from "../../services/rbacService";

const loadWorkshopHub = () =>
  import("../workshop/SantasWorkshopHub").then((module) => ({
    default: module.SantasWorkshopHub,
  }));
const SantasWorkshopHub = lazy(loadWorkshopHub);

const ScratchRevealCard = lazy(() =>
  import("../reveal/ScratchRevealCard").then((module) => ({
    default: module.ScratchRevealCard,
  })),
);

const JoinConfettiCanvas = lazy(() =>
  import("../../components/animations/JoinConfettiCanvas").then((module) => ({
    default: module.JoinConfettiCanvas,
  })),
);

const HandbookView = lazy(() =>
  import("../handbook/HandbookView").then((module) => ({
    default: module.HandbookView,
  })),
);

interface CountdownAndRevealHubProps {
  theme: ThemeId;
  event: SecretSantaEvent;
  participant: ParticipantProfile;
  isLiveFirestoreEvent: boolean;
  activeTab: "home" | "workshop" | "handbook";
  onChangeTab: (tab: "home" | "workshop" | "handbook") => void;
  celebrateOnMount?: boolean;
  onCelebrationComplete?: () => void;
  onEditDetails: () => void;
  onOpenGoldenSecretEnvelope?: () => Promise<void> | void;
}

function formatReadableDate(date: Date, timeZone: string): string {
  try {
    return new Intl.DateTimeFormat("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
      timeZone,
    }).format(date);
  } catch {
    return date.toLocaleString();
  }
}

const DEMO_PREVIEW_GIFTEE: MatchAssignment = {
  eventId: "preview",
  giverKey: "preview",
  outgoingAssignmentId: "preview_outgoing_demo",
  recipientName: "Meera Sharma",
  recipientAvatarId: "holly-princess",
  recipientHobbies: ["Reading", "Coffee", "Chocolate", "Baking"],
  recipientAddress: {
    line1: "Flat 804, Emerald Heights, Sector 62",
    line2: "Golf Course Extension Road",
    landmark: "Near WorldMark Mall",
    city: "Gurugram",
    state: "Haryana",
    postalCode: "122011",
    phone: "+91 98112 34091",
  },
  recipientDislikes: {
    dislikedCategories: ["Strong Perfumes", "Mugs"],
    dietaryRestrictions: ["Peanuts"],
    dislikedColors: ["Neon Green"],
    alreadyOwned: ["French Press"],
    nonFoodNotes: "Prefer cozy or handmade touches!",
    generalNotes: "",
  },
};

const DEMO_PREVIEW_SANTA: SantaIdentityReveal = {
  eventId: "preview",
  recipientKey: "preview",
  santaPublicId: "demo-aarav",
  santaName: "Aarav Verma",
  santaAvatarId: "holiday-nerd-boy",
  santaHobbies: ["Gaming", "Technology", "Anime", "Coffee"],
};

export const CountdownAndRevealHub: React.FC<CountdownAndRevealHubProps> =
  React.memo(
    ({
      theme,
      event,
      participant,
      isLiveFirestoreEvent,
      activeTab,
      onChangeTab,
      celebrateOnMount = false,
      onCelebrationComplete,
      onEditDetails,
      onOpenGoldenSecretEnvelope,
    }) => {
      const cfg = THEME_CONFIGS[theme];
      const {resolved: animQuality, reducedMotion} = useAnimationQuality();
      // Event dates do not change on the one-second countdown ticks.
      const gifteeDateLabel = useMemo(
        () => formatReadableDate(event.gifteeRevealAt, event.timezone),
        [event.gifteeRevealAt.getTime(), event.timezone],
      );
      const deadlineDateLabel = useMemo(
        () => formatReadableDate(event.giftDeadline, event.timezone),
        [event.giftDeadline.getTime(), event.timezone],
      );
      const santaDateLabel = useMemo(
        () => formatReadableDate(event.santaIdentityRevealAt, event.timezone),
        [event.santaIdentityRevealAt.getTime(), event.timezone],
      );

      const [gifteeMatch, setGifteeMatch] = useState<MatchAssignment | null>(
        null,
      );
      const [santaReveal, setSantaReveal] =
        useState<SantaIdentityReveal | null>(null);
      const [gifteeRevealed, setGifteeRevealed] = useState(false);
      const [santaRevealed, setSantaRevealed] = useState(false);
      const [goldenSecretUnlockedOnHome, setGoldenSecretUnlockedOnHome] =
        useState(false);
      const [goldenEnvelopeOpenedOnHome, setGoldenEnvelopeOpenedOnHome] =
        useState(Boolean(participant.hasGoldenDetectiveCrown));
      const [loadingMatch, setLoadingMatch] = useState(false);
      const [gifteeNotInMatch, setGifteeNotInMatch] = useState(false);
      const [matchRetryTick, setMatchRetryTick] = useState(0);
      const [previewResetTick, setPreviewResetTick] = useState(0);
      const [showGifteeCardInStage3, setShowGifteeCardInStage3] =
        useState(false);
      const [showJoinConfetti, setShowJoinConfetti] =
        useState(celebrateOnMount);
      const [requestedWorkshopFeature, setRequestedWorkshopFeature] =
        useState<WorkshopFeatureId | null>(null);

      // Interactive preview toggle ONLY when event is not yet matched in Firestore
      const [previewStage, setPreviewStage] = useState<
        "live" | "preview-giftee" | "preview-santa"
      >("live");

      // Switch back to live view automatically once Admin runs live matching
      useEffect(() => {
        if (event.isMatched) {
          setPreviewStage("live");
        }
      }, [event.isMatched]);

      const jumpToWorkshopFeature = (feature: WorkshopFeatureId) => {
        setRequestedWorkshopFeature(feature);
        onChangeTab("workshop");
        window.scrollTo({top: 0, behavior: "smooth"});
      };

      useEffect(() => {
        if (celebrateOnMount) {
          setShowJoinConfetti(true);
          playChimeSound();
        }
      }, [celebrateOnMount]);

      // Milestone-only clock: fires ONLY when an event phase boundary is crossed (never every second!)
      const gifteeTargetMs = event.gifteeRevealAt.getTime();
      const deadlineTargetMs = event.giftDeadline.getTime();
      const santaTargetMs = event.santaIdentityRevealAt.getTime();

      const [phaseClockMs, setPhaseClockMs] = useState(() => Date.now());

      useEffect(() => {
        let timer: number | undefined;
        const scheduleNextMilestone = () => {
          window.clearTimeout(timer);
          const now = Date.now();
          setPhaseClockMs(now);
          if (document.hidden) return;
          const upcoming = [gifteeTargetMs, deadlineTargetMs, santaTargetMs]
            .filter((ts) => ts > now)
            .sort((a, b) => a - b);
          if (upcoming.length === 0) return;
          // Cap setTimeout delay to 24h to avoid 32-bit timer overflow
          const delay = Math.min(upcoming[0] - now + 120, 24 * 60 * 60 * 1000);
          timer = window.setTimeout(scheduleNextMilestone, delay);
        };
        scheduleNextMilestone();
        document.addEventListener("visibilitychange", scheduleNextMilestone);
        return () => {
          window.clearTimeout(timer);
          document.removeEventListener(
            "visibilitychange",
            scheduleNextMilestone,
          );
        };
      }, [gifteeTargetMs, deadlineTargetMs, santaTargetMs]);

      // Gently prefetch Workshop chunk during browser idle time when on Home tab
      useEffect(() => {
        if (activeTab !== "home") return;
        return scheduleIdlePrefetch("workshop-hub", loadWorkshopHub);
      }, [activeTab]);

      const gifteeTimer = useMemo(
        () => ({expired: phaseClockMs >= gifteeTargetMs}),
        [phaseClockMs, gifteeTargetMs],
      );
      const giftDeadlineTimer = useMemo(
        () => ({expired: phaseClockMs >= deadlineTargetMs}),
        [phaseClockMs, deadlineTargetMs],
      );
      const santaIdentityTimer = useMemo(
        () => ({expired: phaseClockMs >= santaTargetMs}),
        [phaseClockMs, santaTargetMs],
      );

      // Lifted real-time delivery tracking & incoming channel state (persists across Home <-> Workshop tabs)
      const liveMatchedMode = isLiveFirestoreEvent && event.isMatched;
      const [incomingAssignment, setIncomingAssignment] =
        useState<IncomingAssignment | null>(null);
      const [incomingDelivery, setIncomingDelivery] =
        useState<DeliveryProgressRecord | null>(null);
      const [incomingAck, setIncomingAck] =
        useState<DeliveryAcknowledgmentRecord | null>(null);
      const [outgoingDelivery, setOutgoingDelivery] =
        useState<DeliveryProgressRecord | null>(null);
      const [channelSyncError, setChannelSyncError] = useState<string | null>(
        null,
      );
      const [incomingSyncError, setIncomingSyncError] = useState<string | null>(
        null,
      );
      const [ackSyncError, setAckSyncError] = useState<string | null>(null);
      const [outgoingSyncError, setOutgoingSyncError] = useState<string | null>(
        null,
      );
      const deliverySyncError = [
        channelSyncError,
        incomingSyncError,
        ackSyncError,
        outgoingSyncError,
      ]
        .filter(Boolean)
        .join(" ");
      const [deliveryRetryTick, setDeliveryRetryTick] = useState(0);
      useEffect(() => {
        const onReset = () => {
          setDeliveryRetryTick((tick) => tick + 1);
          setMatchRetryTick((tick) => tick + 1);
        };
        window.addEventListener(WORKSHOP_DATA_RESET_EVENT, onReset);
        return () =>
          window.removeEventListener(WORKSHOP_DATA_RESET_EVENT, onReset);
      }, []);
      const [groupAnnouncements, setGroupAnnouncements] = useState<
        GroupAnnouncement[]
      >([]);

      useEffect(() => {
        let active = true;
        listGroupAnnouncements(event.id)
          .then((list) => {
            if (active) setGroupAnnouncements(list.slice(0, 2));
          })
          .catch(() => {
            if (active) setGroupAnnouncements([]);
          });
        return () => {
          active = false;
        };
      }, [event.id]);

      const gifteeRevealMs = event.gifteeRevealAt.getTime();
      const santaRevealMs = event.santaIdentityRevealAt.getTime();
      const matchedAtMs = event.matchedAt ? event.matchedAt.getTime() : 0;

  // Fetch giftee match from Firestore once gifteeRevealAt arrives
  // Automatically re-checks with bounded backoff & gentle background polling so no manual refresh button is needed
  useEffect(() => {
    if (!isLiveFirestoreEvent || !event.isMatched) {
      setGifteeMatch(null);
      setGifteeNotInMatch(false);
      return;
    }
    if (!gifteeTimer.expired) return;

    let active = true;
    let retryTimer: number | undefined;
    let attempt = 0;

    const scheduleRetry = () => {
      if (!active || document.hidden) return;
      attempt += 1;
      const delayMs = attempt <= 3 ? 2000 : attempt <= 6 ? 4000 : 15000;
      window.clearTimeout(retryTimer);
      retryTimer = window.setTimeout(() => {
        void loadMatch();
      }, delayMs);
    };

    const loadMatch = async () => {
      if (!active) return;
      if (attempt === 0) {
        setGifteeNotInMatch(false);
      }
      try {
        const res = await fetchMyGifteeMatch(participant.id);
        if (!active) return;
        if (!res.locked && res.match) {
          setGifteeMatch(res.match);
          setGifteeNotInMatch(false);
          return;
        }
        if (res.notInMatch) {
          setGifteeMatch(null);
          setGifteeNotInMatch(true);
          return;
        }
        if (res.locked) {
          scheduleRetry();
        }
      } catch {
        scheduleRetry();
      }
    };

    const onVisibilityChange = () => {
      if (!document.hidden && active) {
        void loadMatch();
      }
    };

    document.addEventListener("visibilitychange", onVisibilityChange);
    void loadMatch();
    return () => {
      active = false;
      document.removeEventListener("visibilitychange", onVisibilityChange);
      if (retryTimer !== undefined) window.clearTimeout(retryTimer);
    };
  }, [
    isLiveFirestoreEvent,
    event.isMatched,
    gifteeTimer.expired,
    gifteeRevealMs,
    matchedAtMs,
    participant.id,
    matchRetryTick,
  ]);

  // Fetch Secret Santa identity once santaIdentityRevealAt arrives (auto-syncs without manual refresh)
  useEffect(() => {
    if (!isLiveFirestoreEvent || !event.isMatched) {
      setSantaReveal(null);
      return;
    }
    if (!santaIdentityTimer.expired) return;

        void loadMatch();
        return () => {
          active = false;
          if (retryTimer !== undefined) window.clearTimeout(retryTimer);
        };
      }, [
        isLiveFirestoreEvent,
        event.isMatched,
        gifteeTimer.expired,
        gifteeRevealMs,
        matchedAtMs,
        participant.id,
        matchRetryTick,
      ]);

    const scheduleRetry = () => {
      if (!active || document.hidden) return;
      attempt += 1;
      const delayMs = attempt <= 3 ? 2000 : attempt <= 6 ? 4000 : 15000;
      window.clearTimeout(retryTimer);
      retryTimer = window.setTimeout(() => {
        void loadReveal();
      }, delayMs);
    };

    const loadReveal = async () => {
      if (!active) return;
      try {
        const res = await fetchMySecretSantaIdentity(participant.id);
        if (!active) return;
        if (!res.locked && res.reveal) {
          setSantaReveal(res.reveal);
          return;
        }
        if (res.notInMatch) {
          setSantaReveal(null);
          return;
        }
        if (res.locked) {
          scheduleRetry();
        }
      } catch {
        scheduleRetry();
      }
    };

    const onVisibilityChange = () => {
      if (!document.hidden && active) {
        void loadReveal();
      }
    };

    document.addEventListener("visibilitychange", onVisibilityChange);
    void loadReveal();
    return () => {
      active = false;
      document.removeEventListener("visibilitychange", onVisibilityChange);
      if (retryTimer !== undefined) window.clearTimeout(retryTimer);
    };
  }, [
    isLiveFirestoreEvent,
    event.isMatched,
    santaIdentityTimer.expired,
    santaRevealMs,
    matchedAtMs,
    participant.id,
    matchRetryTick,
  ]);

        const loadReveal = async () => {
          if (!active) return;
          try {
            const res = await fetchMySecretSantaIdentity(participant.id);
            if (!active) return;
            if (!res.locked && res.reveal) {
              setSantaReveal(res.reveal);
              return;
            }
            if (res.notInMatch) {
              setSantaReveal(null);
              return;
            }
            if (res.locked && attempt < 6) {
              attempt += 1;
              const delayMs = attempt <= 3 ? 2000 : 4000;
              retryTimer = window.setTimeout(() => {
                void loadReveal();
              }, delayMs);
            }
          } catch {
            // ignore transient errors
          }
        };

        void loadReveal();
        return () => {
          active = false;
          if (retryTimer !== undefined) window.clearTimeout(retryTimer);
        };
      }, [
        isLiveFirestoreEvent,
        event.isMatched,
        santaIdentityTimer.expired,
        santaRevealMs,
        matchedAtMs,
        participant.id,
        matchRetryTick,
      ]);

      // Real-time subscription to participant's opaque incoming assignment handle
      useEffect(() => {
        setChannelSyncError(null);
        setIncomingAssignment(null);
        return subscribeToIncomingAssignment(
          participant.id,
          liveMatchedMode,
          (assignment) => {
            if (assignment) setChannelSyncError(null);
            setIncomingAssignment(assignment);
          },
          (errMsg) => {
            setChannelSyncError(errMsg);
          },
        );
      }, [
        participant.id,
        event.id,
        matchedAtMs,
        liveMatchedMode,
        deliveryRetryTick,
      ]);

      const incomingAssignmentId = useMemo(() => {
        if (liveMatchedMode) {
          return incomingAssignment?.incomingAssignmentId || "";
        }
        return `preview_in_${participant.id.slice(0, 12)}`;
      }, [
        incomingAssignment?.incomingAssignmentId,
        liveMatchedMode,
        participant.id,
      ]);

      const outgoingAssignmentId = useMemo(() => {
        if (liveMatchedMode) {
          return gifteeMatch?.outgoingAssignmentId || "";
        }
        return `preview_out_${participant.id.slice(0, 12)}`;
      }, [gifteeMatch?.outgoingAssignmentId, liveMatchedMode, participant.id]);

      // Real-time subscription to incoming gift delivery progress & receipt confirmation
      useEffect(() => {
        setIncomingDelivery(null);
        setIncomingAck(null);
        setIncomingSyncError(null);
        setAckSyncError(null);
        if (!event.deliveryTrackingEnabled || !incomingAssignmentId) {
          setIncomingDelivery(null);
          setIncomingAck(null);
          return;
        }
        const unsubProg = subscribeToDeliveryProgress(
          incomingAssignmentId,
          event.id,
          liveMatchedMode,
          (rec) => {
            setIncomingSyncError(null);
            setIncomingDelivery(rec);
          },
          (errMsg) => {
            setIncomingSyncError(errMsg);
            setIncomingDelivery(null);
          },
        );
        const unsubAck = subscribeToDeliveryAcknowledgment(
          incomingAssignmentId,
          event.id,
          liveMatchedMode,
          (rec) => {
            setAckSyncError(null);
            setIncomingAck(rec);
          },
          (errMsg) => {
            setAckSyncError(errMsg);
            setIncomingAck(null);
          },
        );
        return () => {
          unsubProg();
          unsubAck();
        };
      }, [
        event.deliveryTrackingEnabled,
        event.id,
        incomingAssignmentId,
        liveMatchedMode,
        deliveryRetryTick,
      ]);

      // Real-time subscription to outgoing gift delivery progress (once giftee assignment is known)
      useEffect(() => {
        setOutgoingDelivery(null);
        setOutgoingSyncError(null);
        if (!event.deliveryTrackingEnabled || !outgoingAssignmentId) {
          setOutgoingDelivery(null);
          return;
        }
        return subscribeToDeliveryProgress(
          outgoingAssignmentId,
          event.id,
          liveMatchedMode,
          (rec) => {
            setOutgoingSyncError(null);
            setOutgoingDelivery(rec);
          },
          (errMsg) => {
            setOutgoingSyncError(errMsg);
            setOutgoingDelivery(null);
          },
        );
      }, [
        event.deliveryTrackingEnabled,
        event.id,
        outgoingAssignmentId,
        liveMatchedMode,
        deliveryRetryTick,
      ]);

      // Determine active stage
      const showingGifteeReveal =
        previewStage === "preview-giftee" ||
        (previewStage === "live" &&
          event.isMatched &&
          gifteeTimer.expired &&
          !giftDeadlineTimer.expired);

      const showingSantaIdentityCountdown =
        previewStage === "live" &&
        event.isMatched &&
        giftDeadlineTimer.expired &&
        !santaIdentityTimer.expired;

      const showingSantaIdentityReveal =
        previewStage === "preview-santa" ||
        (previewStage === "live" &&
          event.isMatched &&
          santaIdentityTimer.expired);

      const activeGiftee =
        previewStage === "preview-giftee" ? DEMO_PREVIEW_GIFTEE : gifteeMatch;
      const activeSantaIdentity =
        previewStage === "preview-santa" ? DEMO_PREVIEW_SANTA : santaReveal;

      // Check if participant unlocked The 1% Santa Secret (guessed their Santa correctly)
      useEffect(() => {
        let active = true;
        if (!showingSantaIdentityReveal || !activeSantaIdentity) {
          setGoldenSecretUnlockedOnHome(false);
          return;
        }

        const checkSecret = async () => {
          const rec = await fetchMySantaGuesses(
            participant.id,
            event.id,
            liveMatchedMode,
          );
          if (!active) return;
          if (rec && hasCorrectSantaGuess(rec.guesses, activeSantaIdentity)) {
            setGoldenSecretUnlockedOnHome(true);
            setGoldenEnvelopeOpenedOnHome(
              Boolean(
                rec.goldenEnvelopeOpened || participant.hasGoldenDetectiveCrown,
              ),
            );
          } else {
            setGoldenSecretUnlockedOnHome(false);
          }
        };

        void checkSecret();
        const onReset = () => {
          void checkSecret();
        };
        window.addEventListener(WORKSHOP_DATA_RESET_EVENT, onReset);
        return () => {
          active = false;
          window.removeEventListener(WORKSHOP_DATA_RESET_EVENT, onReset);
        };
      }, [
        activeSantaIdentity,
        activeTab,
        event.id,
        liveMatchedMode,
        participant.hasGoldenDetectiveCrown,
        participant.id,
        showingSantaIdentityReveal,
      ]);

      const characterMood =
        gifteeRevealed || santaRevealed
          ? theme === "funny"
            ? "fainting"
            : "celebrating"
          : showJoinConfetti
            ? "celebrating"
            : "checklist";

      return (
        <>
          {showJoinConfetti && (
            <Suspense fallback={null}>
              <JoinConfettiCanvas
                active={showJoinConfetti}
                theme={theme}
                onComplete={() => {
                  setShowJoinConfetti(false);
                  onCelebrationComplete?.();
                }}
              />
            </Suspense>
          )}
          <motion.section
            initial={{opacity: 0, y: 18}}
            animate={{opacity: 1, y: 0}}
            exit={{opacity: 0, y: -14}}
            transition={{duration: 0.35}}
            className='w-full max-w-3xl mx-auto flex flex-col items-center h-full min-h-0'
          >
            {activeTab === "home" ? (
              <>
                <div className='shrink-0'>
                  <FestiveCharacters theme={theme} mood={characterMood} />
                </div>

                <div
                  className={`w-full flex-1 min-h-0 rounded-[28px] overflow-y-auto overscroll-contain -mt-4 ${cfg.cardClass}`}
                >
                  <ThemeCardTrim theme={theme} />

                {/* Group Announcements & Reminders from Head Elf Organiser */}
                {groupAnnouncements.length > 0 && (
                  <div className='space-y-2'>
                    {groupAnnouncements.map((ann) => (
                      <div
                        key={ann.id}
                        className={`rounded-2xl border px-4 py-3 flex items-start gap-2.5 ${
                          theme === "chocolate"
                            ? "bg-[#fff9ef] border-[#d9b38c]"
                            : "bg-white/90 border-rose-200"
                        }`}
                      >
                        <div className='w-8 h-8 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center shrink-0 mt-0.5'>
                          <Megaphone className='w-4 h-4' />
                        </div>
                        <div className='min-w-0'>
                          <p className='font-display font-bold text-sm text-slate-900'>
                            {ann.kind === "reminder" ? "Reminder: " : ""}
                            {ann.title}
                          </p>
                          <p className='text-xs text-slate-600 leading-relaxed mt-0.5'>
                            {ann.body}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* STAGE 2: GIFTEE SCRATCH & SHAKE REVEAL */}
                {showingGifteeReveal ? (
                  <div className='space-y-6 text-center'>
                    <div className='space-y-1.5'>
                      <p className='text-xs font-bold uppercase tracking-wider text-emerald-700'>
                        Reveal Unlocked · Stage 1 of 2
                      </p>
                      <h1
                        className={`font-display text-3xl sm:text-4xl font-bold ${cfg.cardText}`}
                      >
                        It&apos;s reveal time! 🎉
                      </h1>
                      <p className={`text-sm ${cfg.mutedText}`}>
                        Scratch the card or shake your phone to discover who
                        gets your gift!
                      </p>
                    </div>

                    {activeGiftee ? (
                      <FeatureErrorBoundary featureName='Scratch Reveal Card'>
                        <Suspense
                          fallback={
                            <div className='py-8 text-sm font-medium text-slate-600'>
                              Preparing your scratch card…
                            </div>
                          }
                        >
                          <ScratchRevealCard
                            key={`giftee-${previewStage}-${activeGiftee.giverKey}-${activeGiftee.recipientName}-${previewResetTick}`}
                            theme={theme}
                            mode='giftee'
                            personName={activeGiftee.recipientName}
                            personAvatarId={activeGiftee.recipientAvatarId}
                            personHobbies={activeGiftee.recipientHobbies}
                            personAddress={activeGiftee.recipientAddress}
                            personAmazonWishlistUrl={
                              activeGiftee.recipientAmazonWishlistUrl
                            }
                            budgetText={formatBudgetGuide(event.budget)}
                            budgetAnnouncement={event.budget.announcement}
                            recipientDislikes={activeGiftee.recipientDislikes}
                            alreadyRevealed={gifteeRevealed}
                            onRevealed={() => setGifteeRevealed(true)}
                            onOpenMailbox={() =>
                              jumpToWorkshopFeature("mailbox-outgoing")
                            }
                            onOpenDelivery={() =>
                              jumpToWorkshopFeature("delivery-outgoing")
                            }
                          />
                        </Suspense>
                      </FeatureErrorBoundary>
                    ) : (
                      <MatchingWaitingView
                        theme={theme}
                        variant={
                          gifteeNotInMatch ? "not-in-match" : "giftee-syncing"
                        }
                      />
                    )}

                    {/* Gift Sending Deadline Countdown Banner */}
                    <div
                      className={`rounded-2xl border p-4 space-y-3 ${
                        theme === "chocolate"
                          ? "bg-[#f8e7ce] border-[#cfa375]"
                          : "bg-rose-50/90 border-rose-200"
                      }`}
                    >
                      <div className='flex items-center justify-center gap-2 text-sm font-bold text-rose-800'>
                        <Gift className='w-4 h-4' />
                        <span>Send your gift before {deadlineDateLabel}!</span>
                      </div>
                      <LiveCountdownBlocks
                        targetMs={deadlineTargetMs}
                        targetLabel='Gift Deadline'
                        theme={theme}
                      />
                      <p className='text-xs text-rose-900/75'>
                        After the gift deadline passes, the countdown to reveal
                        who YOUR Secret Santa is will begin!
                      </p>
                    </div>
                  </div>
                ) : showingSantaIdentityCountdown ? (
                  /* STAGE 3A: COUNTDOWN TO SECRET SANTA IDENTITY REVEAL */
                  <div className='space-y-6 text-center'>
                    <div className='space-y-1.5'>
                      <p className='text-xs font-bold uppercase tracking-wider text-rose-600'>
                        Gifts Sent · Final Mystery Countdown
                      </p>
                      <h1
                        className={`font-display text-3xl sm:text-4xl font-bold ${cfg.cardText}`}
                      >
                        Who is YOUR Secret Santa? 🎅
                      </h1>
                      <p className={`text-sm ${cfg.mutedText}`}>
                        Hope you loved your surprise! The grand Secret Santa
                        identity reveal unlocks on:
                      </p>
                    </div>

                    <div className='inline-flex items-center gap-2 px-4 py-2 rounded-full bg-amber-100 border border-amber-300 text-amber-950 text-sm font-bold'>
                      <Calendar className='w-4 h-4' />
                      {santaDateLabel}
                    </div>

                    <LiveCountdownBlocks
                      targetMs={santaTargetMs}
                      targetLabel='Secret Santa Identity Reveal'
                      theme={theme}
                    />

                    {activeGiftee && (
                      <div className='pt-3 border-t border-black/10 space-y-3'>
                        <div className='flex flex-wrap items-center justify-center gap-2 text-xs text-slate-600'>
                          <span>
                            You gifted{" "}
                            <span className='font-bold'>
                              {activeGiftee.recipientName}
                            </span>{" "}
                            🎁
                          </span>
                          <button
                            type='button'
                            onClick={() => {
                              playPopSound();
                              setShowGifteeCardInStage3((v) => !v);
                            }}
                            className='font-bold text-rose-700 hover:underline cursor-pointer'
                          >
                            {showGifteeCardInStage3
                              ? "Hide Giftee Card"
                              : "View My Giftee Card →"}
                          </button>
                        </div>
                        {showGifteeCardInStage3 && (
                          <FeatureErrorBoundary featureName='Giftee Card'>
                            <Suspense fallback={null}>
                              <ScratchRevealCard
                                key={`stage3a-giftee-${activeGiftee.giverKey}-${activeGiftee.recipientName}`}
                                theme={theme}
                                mode='giftee'
                                personName={activeGiftee.recipientName}
                                personAvatarId={activeGiftee.recipientAvatarId}
                                personHobbies={activeGiftee.recipientHobbies}
                                personAddress={activeGiftee.recipientAddress}
                                personAmazonWishlistUrl={
                                  activeGiftee.recipientAmazonWishlistUrl
                                }
                                budgetText={formatBudgetGuide(event.budget)}
                                budgetAnnouncement={event.budget.announcement}
                                recipientDislikes={activeGiftee.recipientDislikes}
                                alreadyRevealed={true}
                                onOpenMailbox={() =>
                                  jumpToWorkshopFeature("mailbox-outgoing")
                                }
                                onOpenDelivery={() =>
                                  jumpToWorkshopFeature("delivery-outgoing")
                                }
                              />
                            </Suspense>
                          </FeatureErrorBoundary>
                        )}
                      </div>
                    )}
                  </div>
                ) : showingSantaIdentityReveal ? (
                  /* STAGE 3B: SECRET SANTA IDENTITY REVEAL WITH SCRATCH/SHAKE + FAAAAH */
                  <div className='space-y-6 text-center'>
                    <div className='space-y-1.5'>
                      <p className='text-xs font-bold uppercase tracking-wider text-purple-700'>
                        Grand Finale · Secret Santa Identity Reveal
                      </p>
                      <h1
                        className={`font-display text-3xl sm:text-4xl font-bold ${cfg.cardText}`}
                      >
                        Meet Your Secret Santa! 🎅✨
                      </h1>
                      <p className={`text-sm ${cfg.mutedText}`}>
                        Scratch the card or shake your phone to find out who
                        sent your gift!
                      </p>
                    </div>

                    {activeSantaIdentity ? (
                      <FeatureErrorBoundary featureName='Secret Santa Reveal Card'>
                        <Suspense
                          fallback={
                            <div className='py-8 text-sm font-medium text-slate-600'>
                              Preparing your reveal card…
                            </div>
                          }
                        >
                          <ScratchRevealCard
                            key={`santa-${previewStage}-${activeSantaIdentity.recipientKey}-${activeSantaIdentity.santaName}-${previewResetTick}`}
                            theme={theme}
                            mode='secret-santa'
                            personName={activeSantaIdentity.santaName}
                            personAvatarId={activeSantaIdentity.santaAvatarId}
                            personHobbies={activeSantaIdentity.santaHobbies}
                            alreadyRevealed={santaRevealed}
                            onRevealed={() => setSantaRevealed(true)}
                          />
                        </Suspense>
                      </FeatureErrorBoundary>
                    ) : (
                      <MatchingWaitingView
                        theme={theme}
                        variant='santa-waiting'
                      />
                    )}

                    {activeGiftee && previewStage === "live" && (
                      <div className='pt-3 border-t border-black/10 space-y-3'>
                        <div className='flex flex-wrap items-center justify-center gap-2 text-xs text-slate-600'>
                          <span>
                            You gifted{" "}
                            <span className='font-bold'>
                              {activeGiftee.recipientName}
                            </span>{" "}
                            🎁
                          </span>
                          <button
                            type='button'
                            onClick={() => {
                              playPopSound();
                              setShowGifteeCardInStage3((v) => !v);
                            }}
                            className='font-bold text-rose-700 hover:underline cursor-pointer'
                          >
                            {showGifteeCardInStage3
                              ? "Hide Giftee Card"
                              : "View My Giftee Card →"}
                          </button>
                        </div>
                        {showGifteeCardInStage3 && (
                          <FeatureErrorBoundary featureName='Giftee Card'>
                            <Suspense fallback={null}>
                              <ScratchRevealCard
                                key={`stage3b-giftee-${activeGiftee.giverKey}-${activeGiftee.recipientName}`}
                                theme={theme}
                                mode='giftee'
                                personName={activeGiftee.recipientName}
                                personAvatarId={activeGiftee.recipientAvatarId}
                                personHobbies={activeGiftee.recipientHobbies}
                                personAddress={activeGiftee.recipientAddress}
                                personAmazonWishlistUrl={
                                  activeGiftee.recipientAmazonWishlistUrl
                                }
                                budgetText={formatBudgetGuide(event.budget)}
                                budgetAnnouncement={event.budget.announcement}
                                recipientDislikes={activeGiftee.recipientDislikes}
                                alreadyRevealed={true}
                                onOpenMailbox={() =>
                                  jumpToWorkshopFeature("mailbox-outgoing")
                                }
                                onOpenDelivery={() =>
                                  jumpToWorkshopFeature("delivery-outgoing")
                                }
                              />
                            </Suspense>
                          </FeatureErrorBoundary>
                        )}
                      </div>
                    )}
                  </div>
                ) : (
                  /* STAGE 1: YOU'RE IN! COUNTDOWN TO GIFTEE REVEAL (OR WAITING FOR ORGANIZER MATCHING) */
                  <div className='space-y-6 text-center'>
                    {gifteeTimer.expired && !event.isMatched ? (
                      <MatchingWaitingView
                        theme={theme}
                        variant='waiting-match'
                      />
                    ) : (
                      <>
                        <div className='space-y-1.5'>
                          <h1
                            className={`font-display text-4xl sm:text-5xl font-bold ${cfg.cardText}`}
                          >
                            You&apos;re in! 🎉
                          </h1>
                          <p
                            className={`text-sm sm:text-base font-medium ${cfg.mutedText}`}
                          >
                            Santa is secretly working on your surprise...
                          </p>
                        </div>

                        {/* Target Reveal Date */}
                        <div className='space-y-3'>
                          <div className='inline-flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-950 text-amber-200 text-xs sm:text-sm font-semibold shadow-sm'>
                            <Calendar className='w-4 h-4 text-amber-300' />
                            <span>Giftee Reveal: {gifteeDateLabel}</span>
                          </div>

                          <LiveCountdownBlocks
                            targetMs={gifteeTargetMs}
                            targetLabel='Reveal Time'
                            theme={theme}
                          />
                        </div>

                        {/* Animated Gift Exchange Ring Visual */}
                        <div className='py-2 flex items-center justify-center gap-4 sm:gap-7'>
                          <motion.div
                            animate={
                              reducedMotion || animQuality === "low"
                                ? undefined
                                : {y: [0, -6, 0]}
                            }
                            transition={{repeat: Infinity, duration: 2.8}}
                            className='rounded-2xl bg-white/80 p-1.5 shadow-md'
                          >
                            <AvatarGraphic
                              avatarId={participant.avatarId}
                              size={56}
                              hasGoldenCrown={Boolean(
                                participant.hasGoldenDetectiveCrown,
                              )}
                            />
                          </motion.div>

                          <motion.div
                            animate={{rotate: [0, -8, 8, 0], scale: [1, 1.08, 1]}}
                            transition={{repeat: Infinity, duration: 2.2}}
                            className='w-16 h-16 rounded-2xl bg-gradient-to-b from-rose-500 to-rose-700 text-white shadow-xl flex items-center justify-center text-3xl border-2 border-amber-300'
                          >
                            🎁
                          </motion.div>

                          <motion.div
                            animate={{y: [0, 6, 0]}}
                            transition={{
                              repeat: Infinity,
                              duration: 2.8,
                              delay: 0.4,
                            }}
                            className='w-[68px] h-[68px] rounded-2xl bg-gradient-to-br from-amber-200 to-rose-200 border-2 border-white shadow-md flex items-center justify-center font-display text-3xl font-bold text-rose-700'
                          >
                            ?
                          </motion.div>
                        </div>
                      </>
                    )}

                    {/* Group Announcements & Reminders from Head Elf Organiser */}
                    {groupAnnouncements.length > 0 && (
                      <div className='space-y-2'>
                        {groupAnnouncements.map((ann) => (
                          <div
                            key={ann.id}
                            className={`rounded-2xl border px-4 py-3 flex items-start gap-2.5 ${
                              theme === "chocolate"
                                ? "bg-[#fff9ef] border-[#d9b38c]"
                                : "bg-white/90 border-rose-200"
                            }`}
                          >
                            <div className='w-8 h-8 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center shrink-0 mt-0.5'>
                              <Megaphone className='w-4 h-4' />
                            </div>
                            <div className='min-w-0'>
                              <p className='font-display font-bold text-sm text-slate-900'>
                                {ann.kind === "reminder" ? "Reminder: " : ""}
                                {ann.title}
                              </p>
                              <p className='text-xs text-slate-600 leading-relaxed mt-0.5'>
                                {ann.body}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* STAGE 2: GIFTEE SCRATCH & SHAKE REVEAL */}
                    {showingGifteeReveal ? (
                      <div className='space-y-6 text-center'>
                        <div className='space-y-1.5'>
                          <p className='text-xs font-bold uppercase tracking-wider text-emerald-700'>
                            Reveal Unlocked · Stage 1 of 2
                          </p>
                          <h1
                            className={`font-display text-3xl sm:text-4xl font-bold ${cfg.cardText}`}
                          >
                            It&apos;s reveal time! 🎉
                          </h1>
                          <p className={`text-sm ${cfg.mutedText}`}>
                            Scratch the card or shake your phone to discover who
                            gets your gift!
                          </p>
                        </div>

                        {loadingMatch ? (
                          <div className='py-8 flex flex-col items-center gap-2'>
                            <RefreshCw className='w-5 h-5 animate-spin text-rose-600' />
                            <p
                              className={`text-sm font-medium ${cfg.mutedText}`}
                            >
                              Unlocking your giftee match from Santa&apos;s
                              vault...
                            </p>
                          </div>
                        ) : activeGiftee ? (
                          <FeatureErrorBoundary featureName='Scratch Reveal Card'>
                            <Suspense
                              fallback={
                                <div className='py-8 text-sm font-medium text-slate-600'>
                                  Preparing your scratch card…
                                </div>
                              }
                            >
                              <ScratchRevealCard
                                key={`giftee-${previewStage}-${activeGiftee.giverKey}-${activeGiftee.recipientName}-${previewResetTick}`}
                                theme={theme}
                                mode='giftee'
                                personName={activeGiftee.recipientName}
                                personAvatarId={activeGiftee.recipientAvatarId}
                                personHobbies={activeGiftee.recipientHobbies}
                                personAddress={activeGiftee.recipientAddress}
                                personAmazonWishlistUrl={
                                  activeGiftee.recipientAmazonWishlistUrl
                                }
                                budgetText={formatBudgetGuide(event.budget)}
                                budgetAnnouncement={event.budget.announcement}
                                recipientDislikes={
                                  activeGiftee.recipientDislikes
                                }
                                alreadyRevealed={gifteeRevealed}
                                onRevealed={() => setGifteeRevealed(true)}
                                onOpenMailbox={() =>
                                  jumpToWorkshopFeature("mailbox-outgoing")
                                }
                                onOpenDelivery={() =>
                                  jumpToWorkshopFeature("delivery-outgoing")
                                }
                              />
                            </Suspense>
                          </FeatureErrorBoundary>
                        ) : (
                          <div className='rounded-2xl bg-amber-50 border border-amber-200 p-5 text-sm text-amber-950 space-y-3'>
                            <p>
                              {gifteeNotInMatch
                                ? "Your profile was not included in the current matching round. Ask the organizer to verify your registration or re-run matching."
                                : "Your giftee reveal is syncing with the official reveal clock. Tap below to check again."}
                            </p>
                            <button
                              type='button'
                              onClick={() => {
                                playPopSound();
                                setMatchRetryTick((n) => n + 1);
                              }}
                              className='min-h-[38px] px-4 py-1.5 rounded-full bg-amber-900 hover:bg-amber-800 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer'
                            >
                              <RefreshCw className='w-3.5 h-3.5' />
                              Check Again
                            </button>
                          </div>
                        )}

                        {/* Gift Sending Deadline Countdown Banner */}
                        <div
                          className={`rounded-2xl border p-4 space-y-3 ${
                            theme === "chocolate"
                              ? "bg-[#f8e7ce] border-[#cfa375]"
                              : "bg-rose-50/90 border-rose-200"
                          }`}
                        >
                          <div className='flex items-center justify-center gap-2 text-sm font-bold text-rose-800'>
                            <Gift className='w-4 h-4' />
                            <span>
                              Send your gift before {deadlineDateLabel}!
                            </span>
                          </div>
                          <LiveCountdownBlocks
                            targetMs={deadlineTargetMs}
                            targetLabel='Gift Deadline'
                            theme={theme}
                          />
                          <p className='text-xs text-rose-900/75'>
                            After the gift deadline passes, the countdown to
                            reveal who YOUR Secret Santa is will begin!
                          </p>
                        </div>
                      </div>
                    ) : showingSantaIdentityCountdown ? (
                      /* STAGE 3A: COUNTDOWN TO SECRET SANTA IDENTITY REVEAL */
                      <div className='space-y-6 text-center'>
                        <div className='space-y-1.5'>
                          <p className='text-xs font-bold uppercase tracking-wider text-rose-600'>
                            Gifts Sent · Final Mystery Countdown
                          </p>
                          <h1
                            className={`font-display text-3xl sm:text-4xl font-bold ${cfg.cardText}`}
                          >
                            Who is YOUR Secret Santa? 🎅
                          </h1>
                          <p className={`text-sm ${cfg.mutedText}`}>
                            Hope you loved your surprise! The grand Secret Santa
                            identity reveal unlocks on:
                          </p>
                        </div>

                        <div className='inline-flex items-center gap-2 px-4 py-2 rounded-full bg-amber-100 border border-amber-300 text-amber-950 text-sm font-bold'>
                          <Calendar className='w-4 h-4' />
                          {santaDateLabel}
                        </div>

                        <LiveCountdownBlocks
                          targetMs={santaTargetMs}
                          targetLabel='Secret Santa Identity Reveal'
                          theme={theme}
                        />

                        {activeGiftee && (
                          <div className='pt-3 border-t border-black/10 space-y-3'>
                            <div className='flex flex-wrap items-center justify-center gap-2 text-xs text-slate-600'>
                              <span>
                                You gifted{" "}
                                <span className='font-bold'>
                                  {activeGiftee.recipientName}
                                </span>{" "}
                                🎁
                              </span>
                              <button
                                type='button'
                                onClick={() => {
                                  playPopSound();
                                  setShowGifteeCardInStage3((v) => !v);
                                }}
                                className='font-bold text-rose-700 hover:underline cursor-pointer'
                              >
                                {showGifteeCardInStage3
                                  ? "Hide Giftee Card"
                                  : "View My Giftee Card →"}
                              </button>
                            </div>
                            {showGifteeCardInStage3 && (
                              <FeatureErrorBoundary featureName='Giftee Card'>
                                <Suspense fallback={null}>
                                  <ScratchRevealCard
                                    key={`stage3a-giftee-${activeGiftee.giverKey}-${activeGiftee.recipientName}`}
                                    theme={theme}
                                    mode='giftee'
                                    personName={activeGiftee.recipientName}
                                    personAvatarId={
                                      activeGiftee.recipientAvatarId
                                    }
                                    personHobbies={
                                      activeGiftee.recipientHobbies
                                    }
                                    personAddress={
                                      activeGiftee.recipientAddress
                                    }
                                    personAmazonWishlistUrl={
                                      activeGiftee.recipientAmazonWishlistUrl
                                    }
                                    budgetText={formatBudgetGuide(event.budget)}
                                    budgetAnnouncement={
                                      event.budget.announcement
                                    }
                                    recipientDislikes={
                                      activeGiftee.recipientDislikes
                                    }
                                    alreadyRevealed={true}
                                    onOpenMailbox={() =>
                                      jumpToWorkshopFeature("mailbox-outgoing")
                                    }
                                    onOpenDelivery={() =>
                                      jumpToWorkshopFeature("delivery-outgoing")
                                    }
                                  />
                                </Suspense>
                              </FeatureErrorBoundary>
                            )}
                          </div>
                        )}
                      </div>
                    ) : showingSantaIdentityReveal ? (
                      /* STAGE 3B: SECRET SANTA IDENTITY REVEAL WITH SCRATCH/SHAKE + FAAAAH */
                      <div className='space-y-6 text-center'>
                        <div className='space-y-1.5'>
                          <p className='text-xs font-bold uppercase tracking-wider text-purple-700'>
                            Grand Finale · Secret Santa Identity Reveal
                          </p>
                          <h1
                            className={`font-display text-3xl sm:text-4xl font-bold ${cfg.cardText}`}
                          >
                            Meet Your Secret Santa! 🎅✨
                          </h1>
                          <p className={`text-sm ${cfg.mutedText}`}>
                            Scratch the card or shake your phone to find out who
                            sent your gift!
                          </p>
                        </div>

                        {activeSantaIdentity ? (
                          <FeatureErrorBoundary featureName='Secret Santa Reveal Card'>
                            <Suspense
                              fallback={
                                <div className='py-8 text-sm font-medium text-slate-600'>
                                  Preparing your reveal card…
                                </div>
                              }
                            >
                              <ScratchRevealCard
                                key={`santa-${previewStage}-${activeSantaIdentity.recipientKey}-${activeSantaIdentity.santaName}-${previewResetTick}`}
                                theme={theme}
                                mode='secret-santa'
                                personName={activeSantaIdentity.santaName}
                                personAvatarId={
                                  activeSantaIdentity.santaAvatarId
                                }
                                personHobbies={activeSantaIdentity.santaHobbies}
                                alreadyRevealed={santaRevealed}
                                onRevealed={() => setSantaRevealed(true)}
                              />
                            </Suspense>
                          </FeatureErrorBoundary>
                        ) : (
                          <div className='rounded-2xl bg-amber-50 border border-amber-200 p-5 text-sm text-amber-950 space-y-3'>
                            <p>
                              Your Secret Santa identity is syncing or waiting
                              for the organizer to run matching.
                            </p>
                            <button
                              type='button'
                              onClick={() => {
                                playPopSound();
                                setMatchRetryTick((n) => n + 1);
                              }}
                              className='min-h-[38px] px-4 py-1.5 rounded-full bg-amber-900 hover:bg-amber-800 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer'
                            >
                              <RefreshCw className='w-3.5 h-3.5' />
                              Check Again
                            </button>
                          </div>
                        )}

                        {activeGiftee && previewStage === "live" && (
                          <div className='pt-3 border-t border-black/10 space-y-3'>
                            <div className='flex flex-wrap items-center justify-center gap-2 text-xs text-slate-600'>
                              <span>
                                You gifted{" "}
                                <span className='font-bold'>
                                  {activeGiftee.recipientName}
                                </span>{" "}
                                🎁
                              </span>
                              <button
                                type='button'
                                onClick={() => {
                                  playPopSound();
                                  setShowGifteeCardInStage3((v) => !v);
                                }}
                                className='font-bold text-rose-700 hover:underline cursor-pointer'
                              >
                                {showGifteeCardInStage3
                                  ? "Hide Giftee Card"
                                  : "View My Giftee Card →"}
                              </button>
                            </div>
                            {showGifteeCardInStage3 && (
                              <FeatureErrorBoundary featureName='Giftee Card'>
                                <Suspense fallback={null}>
                                  <ScratchRevealCard
                                    key={`stage3b-giftee-${activeGiftee.giverKey}-${activeGiftee.recipientName}`}
                                    theme={theme}
                                    mode='giftee'
                                    personName={activeGiftee.recipientName}
                                    personAvatarId={
                                      activeGiftee.recipientAvatarId
                                    }
                                    personHobbies={
                                      activeGiftee.recipientHobbies
                                    }
                                    personAddress={
                                      activeGiftee.recipientAddress
                                    }
                                    personAmazonWishlistUrl={
                                      activeGiftee.recipientAmazonWishlistUrl
                                    }
                                    budgetText={formatBudgetGuide(event.budget)}
                                    budgetAnnouncement={
                                      event.budget.announcement
                                    }
                                    recipientDislikes={
                                      activeGiftee.recipientDislikes
                                    }
                                    alreadyRevealed={true}
                                    onOpenMailbox={() =>
                                      jumpToWorkshopFeature("mailbox-outgoing")
                                    }
                                    onOpenDelivery={() =>
                                      jumpToWorkshopFeature("delivery-outgoing")
                                    }
                                  />
                                </Suspense>
                              </FeatureErrorBoundary>
                            )}
                          </div>
                        )}
                      </div>
                    ) : (
                      /* STAGE 1: YOU'RE IN! COUNTDOWN TO GIFTEE REVEAL */
                      <div className='space-y-6 text-center'>
                        <div className='space-y-1.5'>
                          <h1
                            className={`font-display text-4xl sm:text-5xl font-bold ${cfg.cardText}`}
                          >
                            You&apos;re in! 🎉
                          </h1>
                          <p
                            className={`text-sm sm:text-base font-medium ${cfg.mutedText}`}
                          >
                            {gifteeTimer.expired && !event.isMatched
                              ? "Reveal time has arrived! Waiting for the organizer to run matching..."
                              : "Santa is secretly working on your surprise..."}
                          </p>
                        </div>

                        {/* Target Reveal Date */}
                        <div className='space-y-3'>
                          <div className='inline-flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-950 text-amber-200 text-xs sm:text-sm font-semibold shadow-sm'>
                            <Calendar className='w-4 h-4 text-amber-300' />
                            <span>Giftee Reveal: {gifteeDateLabel}</span>
                          </div>

                          <LiveCountdownBlocks
                            targetMs={gifteeTargetMs}
                            targetLabel='Reveal Time'
                            theme={theme}
                          />
                        </div>

                        {/* Animated Gift Exchange Ring Visual */}
                        <div className='py-2 flex items-center justify-center gap-4 sm:gap-7'>
                          <motion.div
                            animate={
                              reducedMotion || animQuality === "low"
                                ? undefined
                                : {y: [0, -6, 0]}
                            }
                            transition={{repeat: Infinity, duration: 2.8}}
                            className='rounded-2xl bg-white/80 p-1.5 shadow-md'
                          >
                            <AvatarGraphic
                              avatarId={participant.avatarId}
                              size={56}
                              hasGoldenCrown={Boolean(
                                participant.hasGoldenDetectiveCrown,
                              )}
                            />
                          </motion.div>

                          <motion.div
                            animate={{
                              rotate: [0, -8, 8, 0],
                              scale: [1, 1.08, 1],
                            }}
                            transition={{repeat: Infinity, duration: 2.2}}
                            className='w-16 h-16 rounded-2xl bg-gradient-to-b from-rose-500 to-rose-700 text-white shadow-xl flex items-center justify-center text-3xl border-2 border-amber-300'
                          >
                            🎁
                          </motion.div>

                          <motion.div
                            animate={{y: [0, 6, 0]}}
                            transition={{
                              repeat: Infinity,
                              duration: 2.8,
                              delay: 0.4,
                            }}
                            className='w-[68px] h-[68px] rounded-2xl bg-gradient-to-br from-amber-200 to-rose-200 border-2 border-white shadow-md flex items-center justify-center font-display text-3xl font-bold text-rose-700'
                          >
                            ?
                          </motion.div>
                        </div>

                        {/* Upcoming Schedule Timeline */}
                        <div className='rounded-2xl bg-black/5 px-4 py-3 text-xs text-left space-y-1.5'>
                          <div
                            className={`flex items-center justify-between ${cfg.mutedText}`}
                          >
                            <span className='inline-flex items-center gap-1.5 font-semibold'>
                              <Clock className='w-3.5 h-3.5' />
                              Send gifts before:
                            </span>
                            <span className='font-mono-tabular font-semibold'>
                              {deadlineDateLabel}
                            </span>
                          </div>
                          <div
                            className={`flex items-center justify-between ${cfg.mutedText}`}
                          >
                            <span className='inline-flex items-center gap-1.5 font-semibold'>
                              <Sparkles className='w-3.5 h-3.5' />
                              Secret Santa identity reveal:
                            </span>
                            <span className='font-mono-tabular font-semibold'>
                              {santaDateLabel}
                            </span>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Live Gift Tracking Status Panel inside the Hub */}
                    {event.deliveryTrackingEnabled &&
                      (() => {
                        const trackerTheme =
                          theme === "chocolate"
                            ? {
                                panel:
                                  "bg-[#f7e7ce]/85 text-[#3d1c06] border-[#cfa375]",
                                iconBox:
                                  "bg-[#5c2d0c] border-[#3d1c06] text-[#fef3c7]",
                                subtitle: "text-[#6b3a19]",
                                retryBtn:
                                  "bg-[#fffaf2] hover:bg-[#f5e3c6] border border-[#c69563] text-[#3d1c06]",
                                errorBox:
                                  "bg-rose-50 border-rose-300 text-rose-900",
                                errorIcon: "text-rose-600",
                                innerCard: "bg-[#fffaf2] border-[#d8b48a]",
                                incomingLabel: "text-[#9a3412]",
                                outgoingLabel: "text-[#6b3410]",
                                stepCount: "text-[#7c4a24]",
                                title: "text-[#3d1c06]",
                                trackBg: "bg-[#ecd3ad]",
                                incomingBar: "from-[#b45309] to-[#f59e0b]",
                                outgoingBar: "from-[#6b3410] to-[#d97706]",
                                noteText: "text-[#6b3a19]",
                                primaryCta:
                                  "bg-[#5c2d0c] hover:bg-[#4a2311] text-[#fef3c7] shadow-sm",
                                secondaryCta: cfg.secondaryBtnClass,
                                receivedBadge: "text-emerald-800",
                                problemBadge: "text-rose-700",
                              }
                            : theme === "funny"
                              ? {
                                  panel:
                                    "bg-amber-50/90 text-[#431407] border-amber-400",
                                  iconBox:
                                    "bg-pink-600 border-pink-700 text-white",
                                  subtitle: "text-[#7c2d12]",
                                  retryBtn:
                                    "bg-white hover:bg-amber-100 border border-amber-400 text-[#431407]",
                                  errorBox:
                                    "bg-rose-50 border-rose-300 text-rose-900",
                                  errorIcon: "text-rose-600",
                                  innerCard: "bg-[#fffdf7] border-amber-300",
                                  incomingLabel: "text-pink-700",
                                  outgoingLabel: "text-amber-800",
                                  stepCount: "text-[#7c2d12]/80",
                                  title: "text-[#431407]",
                                  trackBg: "bg-amber-200/75",
                                  incomingBar: "from-pink-500 to-amber-500",
                                  outgoingBar: "from-amber-500 to-teal-500",
                                  noteText: "text-[#7c2d12]",
                                  primaryCta:
                                    "bg-pink-600 hover:bg-pink-700 text-white shadow-sm",
                                  secondaryCta: cfg.secondaryBtnClass,
                                  receivedBadge: "text-emerald-800",
                                  problemBadge: "text-rose-700",
                                }
                              : {
                                  panel:
                                    "bg-indigo-50/75 text-indigo-950 border-indigo-200/90",
                                  iconBox:
                                    "bg-rose-100 border-rose-200 text-rose-700",
                                  subtitle: "text-indigo-900/70",
                                  retryBtn:
                                    "bg-white hover:bg-indigo-50 border border-indigo-200 text-indigo-900",
                                  errorBox:
                                    "bg-rose-50 border-rose-200 text-rose-900",
                                  errorIcon: "text-rose-600",
                                  innerCard: "bg-white/95 border-indigo-200/80",
                                  incomingLabel: "text-rose-700",
                                  outgoingLabel: "text-indigo-700",
                                  stepCount: "text-indigo-900/65",
                                  title: "text-indigo-950",
                                  trackBg: "bg-indigo-100",
                                  incomingBar: "from-rose-500 to-amber-500",
                                  outgoingBar: "from-indigo-500 to-emerald-500",
                                  noteText: "text-indigo-900/75",
                                  primaryCta:
                                    "bg-rose-600 hover:bg-rose-700 text-white shadow-sm",
                                  secondaryCta: cfg.secondaryBtnClass,
                                  receivedBadge: "text-emerald-700",
                                  problemBadge: "text-rose-700",
                                };

                        return (
                          <div
                            className={`rounded-2xl border p-4 sm:p-5 space-y-3.5 shadow-sm transition-colors ${trackerTheme.panel}`}
                          >
                            <div className='flex flex-wrap items-center justify-between gap-2'>
                              <div className='flex items-center gap-2.5'>
                                <div
                                  className={`w-8 h-8 rounded-xl border flex items-center justify-center shrink-0 ${trackerTheme.iconBox}`}
                                >
                                  <Truck className='w-4 h-4' />
                                </div>
                                <div>
                                  <h2 className='font-display text-base sm:text-lg font-bold leading-tight'>
                                    🎅 Psst... Santa needs a status update! 🛷
                                  </h2>
                                  <p
                                    className={`text-[11px] font-medium ${trackerTheme.subtitle}`}
                                  >
                                    Your recipient is eagerly waiting for some
                                    Christmas magic! 🎁 Keep your gift's
                                    delivery status updated so they can follow
                                    its journey without discovering who's behind
                                    the surprise. 👀✨
                                  </p>
                                </div>
                              </div>
                              {deliverySyncError && (
                                <button
                                  type='button'
                                  onClick={() => {
                                    playPopSound();
                                    setDeliveryRetryTick((n) => n + 1);
                                    setMatchRetryTick((n) => n + 1);
                                  }}
                                  className={`min-h-[34px] px-3 py-1 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${trackerTheme.retryBtn}`}
                                >
                                  <RefreshCw className='w-3.5 h-3.5' />
                                  Retry
                                </button>
                              )}
                            </div>

                            <p
                              className={`text-[11px] font-medium ${trackerTheme.subtitle}`}
                            >
                              Live delivery updates · incoming and outgoing
                              gifts are tracked separately
                            </p>
                            {deliverySyncError && (
                              <div
                                className={`rounded-xl border px-3 py-2 text-xs flex items-center gap-2 ${trackerTheme.errorBox}`}
                              >
                                <AlertCircle
                                  className={`w-4 h-4 shrink-0 ${trackerTheme.errorIcon}`}
                                />
                                <span>{deliverySyncError}</span>
                              </div>
                            )}

                            <div className='grid grid-cols-1 sm:grid-cols-2 gap-3'>
                              {/* Incoming Gift Status Card */}
                              {(() => {
                                const waitingIncoming =
                                  !incomingDelivery ||
                                  incomingDelivery.assignmentId !==
                                    incomingAssignmentId ||
                                  incomingDelivery.eventId !== event.id;
                                const stageInfo = getDeliveryStageInfo(
                                  incomingDelivery?.stage || "preparing",
                                );
                                const stageIdx = Math.max(
                                  0,
                                  DELIVERY_STAGES.findIndex(
                                    (s) => s.id === stageInfo.id,
                                  ),
                                );
                                const pct =
                                  DELIVERY_STAGES.length > 1
                                    ? ((stageIdx + 1) /
                                        DELIVERY_STAGES.length) *
                                      100
                                    : 100;
                                return (
                                  <div
                                    className={`rounded-2xl border p-3.5 flex flex-col justify-between gap-3 shadow-sm ${trackerTheme.innerCard}`}
                                  >
                                    <div className='space-y-1.5'>
                                      <div className='flex items-center justify-between gap-2'>
                                        <span
                                          className={`text-[11px] font-bold uppercase tracking-wider ${trackerTheme.incomingLabel}`}
                                        >
                                          Incoming Surprise
                                        </span>
                                        {incomingAck?.status === "received" ? (
                                          <span
                                            className={`inline-flex items-center gap-1 text-[11px] font-bold ${trackerTheme.receivedBadge}`}
                                          >
                                            <CheckCircle2 className='w-3.5 h-3.5' />
                                            Received
                                          </span>
                                        ) : incomingAck?.status ===
                                          "problem" ? (
                                          <span
                                            className={`inline-flex items-center gap-1 text-[11px] font-bold ${trackerTheme.problemBadge}`}
                                          >
                                            <AlertCircle className='w-3.5 h-3.5' />
                                            Issue Reported
                                          </span>
                                        ) : (
                                          <span
                                            className={`text-[11px] font-mono-tabular font-semibold ${trackerTheme.stepCount}`}
                                          >
                                            {waitingIncoming
                                              ? "..."
                                              : `${stageIdx + 1}/${DELIVERY_STAGES.length}`}
                                          </span>
                                        )}
                                      </div>
                                      <p
                                        className={`font-display text-base font-bold ${trackerTheme.title}`}
                                      >
                                        {waitingIncoming
                                          ? incomingSyncError ||
                                            channelSyncError
                                            ? "Delivery status unavailable"
                                            : "Syncing sleigh channel..."
                                          : `${stageInfo.emoji} ${stageInfo.label}`}
                                      </p>
                                      <div
                                        className={`h-1.5 rounded-full overflow-hidden ${trackerTheme.trackBg}`}
                                      >
                                        <div
                                          className={`h-full rounded-full bg-gradient-to-r ${trackerTheme.incomingBar} transition-all duration-500`}
                                          style={{
                                            width: waitingIncoming
                                              ? "0%"
                                              : `${pct}%`,
                                          }}
                                        />
                                      </div>
                                      {incomingDelivery?.sharedNote ? (
                                        <SantaDeliveryNote
                                          theme={theme}
                                          note={incomingDelivery.sharedNote}
                                        />
                                      ) : (
                                        <p
                                          className={`text-[11px] line-clamp-1 ${trackerTheme.noteText}`}
                                        >
                                          {stageInfo.recipientMessage}
                                        </p>
                                      )}
                                    </div>

                                    <button
                                      type='button'
                                      disabled={waitingIncoming}
                                      onClick={() => {
                                        playPopSound();
                                        jumpToWorkshopFeature(
                                          "delivery-incoming",
                                        );
                                      }}
                                      className={`w-full min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${trackerTheme.primaryCta}`}
                                    >
                                      <PackageCheck className='w-3.5 h-3.5' />
                                      Track &amp; Confirm Gift →
                                    </button>
                                  </div>
                                );
                              })()}

                              {/* Outgoing Gift Status Card (Sender Mission) */}
                              {(() => {
                                const senderReady =
                                  !liveMatchedMode ||
                                  (gifteeTimer.expired && Boolean(gifteeMatch));
                                const waitingOutgoing =
                                  !outgoingDelivery ||
                                  outgoingDelivery.assignmentId !==
                                    outgoingAssignmentId ||
                                  outgoingDelivery.eventId !== event.id;
                                const stageInfo = getDeliveryStageInfo(
                                  outgoingDelivery?.stage || "preparing",
                                );
                                const stageIdx = Math.max(
                                  0,
                                  DELIVERY_STAGES.findIndex(
                                    (s) => s.id === stageInfo.id,
                                  ),
                                );
                                const pct =
                                  DELIVERY_STAGES.length > 1
                                    ? ((stageIdx + 1) /
                                        DELIVERY_STAGES.length) *
                                      100
                                    : 100;
                                return (
                                  <div
                                    className={`rounded-2xl border p-3.5 flex flex-col justify-between gap-3 shadow-sm ${trackerTheme.innerCard}`}
                                  >
                                    <div className='space-y-1.5'>
                                      <div className='flex items-center justify-between gap-2'>
                                        <span
                                          className={`text-[11px] font-bold uppercase tracking-wider ${trackerTheme.outgoingLabel}`}
                                        >
                                          Outgoing Gift Mission
                                        </span>
                                        <span
                                          className={`text-[11px] font-mono-tabular font-semibold ${trackerTheme.stepCount}`}
                                        >
                                          {senderReady
                                            ? waitingOutgoing
                                              ? "..."
                                              : `${stageIdx + 1}/${DELIVERY_STAGES.length}`
                                            : "Locked"}
                                        </span>
                                      </div>
                                      <p
                                        className={`font-display text-base font-bold truncate ${trackerTheme.title}`}
                                      >
                                        {senderReady
                                          ? waitingOutgoing
                                            ? outgoingSyncError
                                              ? "Delivery status unavailable"
                                              : "Syncing sleigh channel..."
                                            : `${stageInfo.emoji} ${stageInfo.label}`
                                          : "🔒 Unlocks After Giftee Reveal"}
                                      </p>
                                      <div
                                        className={`h-1.5 rounded-full overflow-hidden ${trackerTheme.trackBg}`}
                                      >
                                        <div
                                          className={`h-full rounded-full bg-gradient-to-r ${trackerTheme.outgoingBar} transition-all duration-500`}
                                          style={{
                                            width:
                                              senderReady && !waitingOutgoing
                                                ? `${pct}%`
                                                : "0%",
                                          }}
                                        />
                                      </div>
                                      <p
                                        className={`text-[11px] truncate ${trackerTheme.noteText}`}
                                      >
                                        {senderReady
                                          ? `Sending to ${activeGiftee?.recipientName || "Your Giftee"}`
                                          : "Update checkpoints once your giftee is revealed"}
                                      </p>
                                    </div>

                                    <button
                                      type='button'
                                      disabled={!senderReady || waitingOutgoing}
                                      onClick={() => {
                                        playPopSound();
                                        jumpToWorkshopFeature(
                                          "delivery-outgoing",
                                        );
                                      }}
                                      className={`w-full min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors disabled:opacity-45 disabled:cursor-not-allowed ${trackerTheme.secondaryCta}`}
                                    >
                                      <Truck className='w-3.5 h-3.5' />
                                      Update Sleigh Status →
                                    </button>
                                  </div>
                                );
                              })()}
                            </div>
                          </div>
                        );
                      })()}

                    {/* Interactive Demo Stage Switcher (only shown before live admin matching completes, so reviewers can immediately try Scratch + Shake + FAAAAH!) */}
                    {!event.isMatched && (
                      <div className='pt-4 border-t border-black/10 space-y-2.5'>
                        <div className='flex items-center justify-center gap-1.5 text-xs font-semibold text-slate-600'>
                          <Eye className='w-3.5 h-3.5' />
                          <span>
                            Interactive Preview (until Admin runs live
                            matching):
                          </span>
                        </div>
                        <div className='flex flex-wrap items-center justify-center gap-2'>
                          <button
                            type='button'
                            onClick={() => {
                              playPopSound();
                              setPreviewStage("live");
                            }}
                            className={`min-h-[38px] px-3.5 py-1.5 rounded-full text-xs font-semibold border cursor-pointer ${
                              previewStage === "live"
                                ? cfg.chipSelectedClass
                                : cfg.chipIdleClass
                            }`}
                          >
                            Countdown View
                          </button>
                          <button
                            type='button'
                            onClick={() => {
                              playPopSound();
                              setGifteeRevealed(false);
                              setPreviewResetTick((n) => n + 1);
                              setPreviewStage("preview-giftee");
                            }}
                            className={`min-h-[38px] px-3.5 py-1.5 rounded-full text-xs font-semibold border cursor-pointer ${
                              previewStage === "preview-giftee"
                                ? cfg.chipSelectedClass
                                : cfg.chipIdleClass
                            }`}
                          >
                            Try Giftee Scratch &amp; Shake
                          </button>
                          <button
                            type='button'
                            onClick={() => {
                              playPopSound();
                              setSantaRevealed(false);
                              setPreviewResetTick((n) => n + 1);
                              setPreviewStage("preview-santa");
                            }}
                            className={`min-h-[38px] px-3.5 py-1.5 rounded-full text-xs font-semibold border cursor-pointer ${
                              previewStage === "preview-santa"
                                ? cfg.chipSelectedClass
                                : cfg.chipIdleClass
                            }`}
                          >
                            Try Secret Santa Identity Reveal
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </>
            ) : activeTab === "handbook" ? (
              /* Complete Feature & User Guide Tab (Theme-Adapted Handbook) */
              <div className='w-full h-full min-h-0 flex flex-col'>
                <FeatureErrorBoundary featureName={cfg.handbookTabLabel}>
                  <Suspense
                    fallback={
                      <WorkshopScooterLoader
                        variant='card'
                        label={`Loading ${cfg.handbookTabLabel}…`}
                      />
                    }
                  >
                    <HandbookView
                      theme={theme}
                      onGoHome={() => onChangeTab("home")}
                      onGoWorkshop={() => onChangeTab("workshop")}
                      onEditDetails={onEditDetails}
                    />
                  </Suspense>
                </FeatureErrorBoundary>
              </div>
            ) : (
              /* Dedicated Workshop Tab (Mailbox, Sleigh, Advent Calendar & Games) */
              <div className='w-full h-full min-h-0'>
                <FeatureErrorBoundary featureName={cfg.workshopTabLabel}>
                  <Suspense
                    fallback={
                      <WorkshopScooterLoader
                        variant='card'
                        label={`Loading ${cfg.workshopTabLabel}…`}
                      />
                    }
                  >
                    <SantasWorkshopHub
                      theme={theme}
                      event={event}
                      participant={participant}
                      gifteeMatch={activeGiftee}
                      santaReveal={activeSantaIdentity}
                      incomingAssignment={incomingAssignment}
                      incomingDelivery={incomingDelivery}
                      incomingAck={incomingAck}
                      outgoingDelivery={outgoingDelivery}
                      gifteeRevealReady={
                        showingGifteeReveal ||
                        showingSantaIdentityCountdown ||
                        showingSantaIdentityReveal
                      }
                      santaIdentityReady={showingSantaIdentityReveal}
                      countdownSummaryLabel={
                        showingSantaIdentityReveal
                          ? "Meet Your Secret Santa! 🎅"
                          : showingSantaIdentityCountdown
                            ? formatCompactCountdown(santaTargetMs, Date.now())
                            : showingGifteeReveal
                              ? "Giftee Reveal Unlocked! 🎉"
                              : formatCompactCountdown(
                                  gifteeTargetMs,
                                  Date.now(),
                                )
                      }
                      isLiveFirestoreEvent={isLiveFirestoreEvent}
                      requestedFeature={requestedWorkshopFeature}
                      onClearRequestedFeature={() =>
                        setRequestedWorkshopFeature(null)
                      }
                      onOpenGoldenSecretEnvelope={onOpenGoldenSecretEnvelope}
                      onTriggerGrandReveal={() => {
                        if (!event.isMatched) {
                          setPreviewStage("preview-giftee");
                          setGifteeRevealed(false);
                        }
                        onChangeTab("home");
                        window.scrollTo({top: 0, behavior: "smooth"});
                      }}
                    />
                  </Suspense>
                </FeatureErrorBoundary>
              </div>
            )}
          </motion.section>
        </>
      );
    },
  );
