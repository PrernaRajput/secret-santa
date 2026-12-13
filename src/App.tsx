import {Suspense, useCallback, useEffect, useRef, useState} from "react";
import {AnimatePresence, motion} from "motion/react";
import {
  BookOpen,
  Check,
  Home,
  MoreVertical,
  Shield,
  SlidersHorizontal,
  Sparkles,
  Users,
  Volume2,
  VolumeX,
} from "lucide-react";
import {
  AppStep,
  GenderCategory,
  ParticipantAddress,
  ParticipantProfile,
  SecretSantaEvent,
  ThemeId,
} from "./types/secretSanta";
import {auth, DEFAULT_EVENT_ID} from "./services/firebase";
import {
  buildDefaultEventTemplate,
  fetchEvent,
  fetchParticipantProfile,
  saveParticipantProfile,
  subscribeToEvent,
  updateParticipantTheme,
  validateAndClaimInvitation,
} from "./services/secretSantaService";
import {generateSecureTokenHex, sha256Hex} from "./utils/crypto";
import {playPopSound, setSoundMuted} from "./utils/sound";
import {
  ErrorBoundary,
  FeatureErrorBoundary,
} from "./components/common/ErrorBoundary";
import {DesiSantaLoader} from "./components/loading/DesiSantaLoader";
import {WorkshopScooterLoader} from "./components/loading/WorkshopScooterLoader";
import {THEME_CONFIGS} from "./components/themes/ThemeConfig";
import {ThemeBackdrop} from "./components/themes/ThemeBackdrop";
import {ThemeCarousel} from "./components/themes/ThemeCarousel";
import {
  MobileBottomDock,
  MobileThemeBottomDock,
} from "./components/mobile/MobileBottomDock";
import {InvitationScreen} from "./features/invitation/InvitationScreen";
import {ReturningParticipantCard} from "./features/invitation/ReturningParticipantCard";
import {getAvatarById, isAvatarId} from "./data/avatars";
import {clearQueryCache} from "./utils/queryCache";
import {scheduleIdlePrefetch} from "./utils/prefetch";
import {
  AnimationQualityPreference,
  setAnimationQualityPreference,
  useAnimationQuality,
} from "./utils/performanceQuality";
import {lazyWithRetry} from "./utils/lazyWithRetry";
const loadStartScreen = () =>
  import("./features/start/StartScreen").then((m) => ({
    default: m.StartScreen,
  }));
const StartScreen = lazyWithRetry(loadStartScreen);
const loadJoinQuestionScreen = () =>
  import("./features/participation/JoinQuestionScreen").then((m) => ({
    default: m.JoinQuestionScreen,
  }));
const JoinQuestionScreen = lazyWithRetry(loadJoinQuestionScreen);
const loadAvatarScreen = () =>
  import("./features/avatars/AvatarScreen").then((m) => ({
    default: m.AvatarScreen,
  }));
const AvatarScreen = lazyWithRetry(loadAvatarScreen);
const loadDetailsScreen = () =>
  import("./features/onboarding/DetailsScreen").then((m) => ({
    default: m.DetailsScreen,
  }));
const DetailsScreen = lazyWithRetry(loadDetailsScreen);
const loadRevealHub = () =>
  import("./features/countdown/CountdownAndRevealHub").then((module) => ({
    default: module.CountdownAndRevealHub,
  }));
const CountdownAndRevealHub = lazyWithRetry(loadRevealHub);
const AdminDashboard = lazyWithRetry(() =>
  import("./features/admin/AdminDashboard").then((module) => ({
    default: module.AdminDashboard,
  })),
);
const GoldenWorldOverlay = lazyWithRetry(() =>
  import("./components/secret/GoldenWorldOverlay").then((module) => ({
    default: module.GoldenWorldOverlay,
  })),
);
import {
  openGoldenSecretEnvelope,
  readSandboxGoldenCrown,
} from "./services/workshopService";
import {WORKSHOP_DATA_RESET_EVENT} from "./services/adminTestingResetService";
import {ParticipantGroupSummary} from "./types/rbac";
import {parseIncomingInviteLocation} from "./utils/rbacLogic";
import {
  fetchSantaGroup,
  readSavedParticipantGroups,
  resolveGroupInviteLink,
  saveParticipantGroupSession,
  upsertGroupMembership,
} from "./services/rbacService";
const MyChristmasGroupsModal = lazyWithRetry(() =>
  import("./features/groups/MyChristmasGroupsModal").then((module) => ({
    default: module.MyChristmasGroupsModal,
  })),
);

const THEME_PREF_KEY = "ss_theme_pref_v1";
const ACTIVE_GROUP_STORE = "ss_active_group_id_v2";
const SESSION_KEY_STORE = "ss_participant_session_key_v1";
const SESSION_DRAFT_STORE = "ss_participant_draft_v1";

function groupSessionKeyStore(groupId: string): string {
  return groupId === DEFAULT_EVENT_ID
    ? SESSION_KEY_STORE
    : `${SESSION_KEY_STORE}_${groupId}`;
}

function groupDraftStore(groupId: string): string {
  return groupId === DEFAULT_EVENT_ID
    ? SESSION_DRAFT_STORE
    : `${SESSION_DRAFT_STORE}_${groupId}`;
}

function readInitialActiveGroupId(): string {
  try {
    const saved = window.sessionStorage.getItem(ACTIVE_GROUP_STORE);
    if (saved && /^[a-zA-Z0-9_-]{1,128}$/.test(saved)) return saved;
  } catch {
    // ignore
  }
  return DEFAULT_EVENT_ID;
}

const EMPTY_ADDRESS: ParticipantAddress = {
  line1: "",
  line2: "",
  landmark: "",
  city: "",
  state: "",
  postalCode: "",
  phone: "",
};

function readInitialTheme(): ThemeId {
  try {
    const saved = window.localStorage.getItem(THEME_PREF_KEY);
    if (saved === "santa" || saved === "chocolate" || saved === "funny") {
      return saved;
    }
  } catch {
    // ignore storage errors
  }
  return "santa";
}

function resolveGenderFilter(
  pref: GenderCategory | undefined,
  avatarId: string,
): GenderCategory {
  if (pref === "female" || pref === "male" || pref === "neutral") {
    return pref;
  }
  return getAvatarById(avatarId).category;
}

const QUALITY_OPTIONS: Array<{
  id: AnimationQualityPreference;
  label: string;
  hint: string;
}> = [
  {id: "auto", label: "Auto", hint: "Adapts to your device"},
  {id: "high", label: "High", hint: "Full snowfall & sparkles"},
  {id: "balanced", label: "Balanced", hint: "Smooth everyday motion"},
  {id: "low", label: "Low", hint: "Lightest battery & CPU"},
];

export default function App() {
  const [showLoader, setShowLoader] = useState(true);
  useEffect(() => {
    const updateVisibility = () => {
      document.documentElement.toggleAttribute(
        "data-page-hidden",
        document.hidden,
      );
    };
    updateVisibility();
    document.addEventListener("visibilitychange", updateVisibility);
    return () => {
      document.removeEventListener("visibilitychange", updateVisibility);
      document.documentElement.removeAttribute("data-page-hidden");
    };
  }, []);
  const [theme, setTheme] = useState<ThemeId>(readInitialTheme);
  const [muted, setMuted] = useState(false);
  const [muteToggleTick, setMuteToggleTick] = useState(0);
  const [step, setStep] = useState<AppStep>("invitation");
  const [hubTab, setHubTab] = useState<"home" | "workshop" | "handbook" | "me">(
    "home",
  );
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const mobileNavRef = useRef<HTMLDivElement | null>(null);
  const [qualityMenuOpen, setQualityMenuOpen] = useState(false);
  const qualityMenuRef = useRef<HTMLDivElement | null>(null);
  const themeSyncTimerRef = useRef<number | undefined>(undefined);
  const animationQuality = useAnimationQuality();

  useEffect(() => {
    if (!mobileNavOpen && !qualityMenuOpen) return;
    const handlePointerDown = (event: MouseEvent | TouchEvent) => {
      if (
        mobileNavOpen &&
        mobileNavRef.current &&
        !mobileNavRef.current.contains(event.target as Node)
      ) {
        setMobileNavOpen(false);
      }
      if (
        qualityMenuOpen &&
        qualityMenuRef.current &&
        !qualityMenuRef.current.contains(event.target as Node)
      ) {
        setQualityMenuOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileNavOpen(false);
        setQualityMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("touchstart", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("touchstart", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [mobileNavOpen, qualityMenuOpen]);

  useEffect(() => {
    setMobileNavOpen(false);
    setQualityMenuOpen(false);
  }, [step]);

  useEffect(() => {
    return () => {
      if (themeSyncTimerRef.current !== undefined) {
        window.clearTimeout(themeSyncTimerRef.current);
      }
    };
  }, []);

  // Smart idle prefetch: warm only the single next likely step chunk
  useEffect(() => {
    if (showLoader) return;
    if (step === "invitation") {
      return scheduleIdlePrefetch("start-screen", loadStartScreen);
    }
    if (step === "start") {
      return scheduleIdlePrefetch("join-screen", loadJoinQuestionScreen);
    }
    if (step === "join") {
      return scheduleIdlePrefetch("avatar-screen", loadAvatarScreen);
    }
    if (step === "avatar") {
      return scheduleIdlePrefetch("details-screen", loadDetailsScreen);
    }
    if (step === "details" || step === "returning") {
      return scheduleIdlePrefetch("reveal-hub", loadRevealHub);
    }
    return undefined;
  }, [showLoader, step]);

  const [showAdmin, setShowAdmin] = useState(false);
  const [showMyGroups, setShowMyGroups] = useState(false);
  const [activeGroupId, setActiveGroupId] = useState<string>(
    readInitialActiveGroupId,
  );
  const [savedGroups, setSavedGroups] = useState<ParticipantGroupSummary[]>(
    readSavedParticipantGroups,
  );

  // Live Firestore event state (falls back cleanly to default template before admin initializes)
  const [event, setEvent] = useState<SecretSantaEvent>(
    buildDefaultEventTemplate,
  );
  const [isLiveFirestoreEvent, setIsLiveFirestoreEvent] = useState(false);

  // Personal invitation / capability session state (never stored in localStorage!)
  const [participantKey, setParticipantKey] = useState<string>("");
  const [invitationHash, setInvitationHash] = useState<string>("");
  const [inviteLabel, setInviteLabel] = useState<string | undefined>(undefined);
  const [inviteError, setInviteError] = useState<string | null>(null);
  const [hasPersonalToken, setHasPersonalToken] = useState(false);

  // Participant profile state
  const [selectedAvatarId, setSelectedAvatarId] = useState("santa-hat-girl");
  const [genderFilter, setGenderFilter] = useState<GenderCategory>("female");
  const [participant, setParticipant] = useState<ParticipantProfile | null>(
    null,
  );
  const [editingDetailsAvatar, setEditingDetailsAvatar] = useState(false);
  useEffect(() => {
    if (event.avatarSelectionEnabled === false) {
      setEditingDetailsAvatar(false);
      if (step === "avatar") setStep("details");
    }
  }, [event.avatarSelectionEnabled, step]);
  const [savingProfile, setSavingProfile] = useState(false);
  const [justJoinedCelebration, setJustJoinedCelebration] = useState(false);
  const [goldenWorldActive, setGoldenWorldActive] = useState(false);

  const handleSelectTheme = useCallback(
    (nextTheme: ThemeId) => {
      setTheme(nextTheme);
      try {
        window.localStorage.setItem(THEME_PREF_KEY, nextTheme);
      } catch {
        // ignore
      }
      if (themeSyncTimerRef.current !== undefined) {
        window.clearTimeout(themeSyncTimerRef.current);
        themeSyncTimerRef.current = undefined;
      }
      if (participant && participantKey && isLiveFirestoreEvent) {
        setParticipant((prev) =>
          prev ? {...prev, selectedTheme: nextTheme} : prev,
        );
        themeSyncTimerRef.current = window.setTimeout(() => {
          themeSyncTimerRef.current = undefined;
          void updateParticipantTheme(participantKey, nextTheme).catch(() => {
            // non-blocking theme preference sync
          });
        }, 600);
      }
    },
    [isLiveFirestoreEvent, participant, participantKey],
  );

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    setSoundMuted(next);
    setMuteToggleTick((t) => t + 1);
    if (!next) {
      playPopSound();
    }
  };

  // Subscribe to active group's Firestore event schedule
  useEffect(() => {
    try {
      window.sessionStorage.setItem(ACTIVE_GROUP_STORE, activeGroupId);
    } catch {
      // ignore
    }
    const unsub = subscribeToEvent(activeGroupId, (liveEvent) => {
      if (liveEvent) {
        setEvent(liveEvent);
        setIsLiveFirestoreEvent(true);
      } else {
        setEvent({...buildDefaultEventTemplate(), id: activeGroupId});
        setIsLiveFirestoreEvent(false);
      }
    });
    return () => unsub();
  }, [activeGroupId]);

  const refreshEvent = useCallback(async () => {
    const live = await fetchEvent(activeGroupId);
    if (live) {
      setEvent(live);
      setIsLiveFirestoreEvent(true);
    }
  }, [activeGroupId]);

  const loadGroupSession = useCallback(async (targetGroupId: string) => {
    clearQueryCache();
    setActiveGroupId(targetGroupId);
    setInviteError(null);
    const keyStore = groupSessionKeyStore(targetGroupId);
    const draftStore = groupDraftStore(targetGroupId);

    try {
      const existingKey = window.sessionStorage.getItem(keyStore);
      if (existingKey && /^[a-f0-9]{64}$/.test(existingKey)) {
        setParticipantKey(existingKey);
        const remoteProfile = await fetchParticipantProfile(existingKey);
        if (remoteProfile && remoteProfile.eventId === targetGroupId) {
          setParticipant(remoteProfile);
          setSelectedAvatarId(remoteProfile.avatarId);
          setGenderFilter(
            resolveGenderFilter(
              remoteProfile.genderPreference,
              remoteProfile.avatarId,
            ),
          );
          setTheme(remoteProfile.selectedTheme);
          setInvitationHash(remoteProfile.invitationHash);
          setStep(remoteProfile.hasJoined ? "hub" : "start");
          return;
        }
        const draftRaw = window.sessionStorage.getItem(draftStore);
        if (draftRaw) {
          const parsedDraft = JSON.parse(draftRaw) as ParticipantProfile;
          if (
            parsedDraft &&
            parsedDraft.hasJoined &&
            parsedDraft.eventId === targetGroupId
          ) {
            setParticipant(parsedDraft);
            setSelectedAvatarId(parsedDraft.avatarId);
            setStep("hub");
            return;
          }
        }
      }
    } catch {
      // ignore storage errors
    }

    // Fresh capability key for this group (never reuses another participant's identity)
    const freshKey = await sha256Hex(generateSecureTokenHex(32));
    setParticipantKey(freshKey);
    setInvitationHash("");
    setParticipant(null);
    setInviteLabel(undefined);
    setHasPersonalToken(false);
    setStep("invitation");
    try {
      window.sessionStorage.setItem(keyStore, freshKey);
    } catch {
      // ignore
    }
  }, []);

  // Re-sync Golden Detective Crown cosmetic state if Admin resets guesses during pre-publish testing
  useEffect(() => {
    const onWorkshopReset = (evt: Event) => {
      clearQueryCache();
      const detail = (evt as CustomEvent<{targets?: string[]}>).detail;
      if (!detail?.targets?.includes("guesses")) return;
      setParticipant((prev) => {
        if (!prev) return prev;
        const next = {...prev, hasGoldenDetectiveCrown: false};
        try {
          window.sessionStorage.setItem(
            SESSION_DRAFT_STORE,
            JSON.stringify(next),
          );
        } catch {
          // ignore
        }
        return next;
      });
    };
    window.addEventListener(WORKSHOP_DATA_RESET_EVENT, onWorkshopReset);
    return () =>
      window.removeEventListener(WORKSHOP_DATA_RESET_EVENT, onWorkshopReset);
  }, []);

  // Hydrate event-scoped sandbox crown for preview/sandbox sessions
  useEffect(() => {
    if (!participant || participant.hasGoldenDetectiveCrown) return;
    if (readSandboxGoldenCrown(event.id, participant.id)) {
      setParticipant((prev) =>
        prev ? {...prev, hasGoldenDetectiveCrown: true} : prev,
      );
    }
  }, [event.id, participant]);

  const handleOpenGoldenSecretEnvelope = useCallback(async () => {
    if (!participant) return;
    setGoldenWorldActive(true);
    setParticipant((prev) => {
      if (!prev) return prev;
      const next: ParticipantProfile = {...prev, hasGoldenDetectiveCrown: true};
      try {
        window.sessionStorage.setItem(
          SESSION_DRAFT_STORE,
          JSON.stringify(next),
        );
      } catch {
        // ignore
      }
      return next;
    });
    try {
      await openGoldenSecretEnvelope({
        participantKey: participant.id,
        eventId: event.id,
        liveMode: isLiveFirestoreEvent && event.isMatched,
      });
    } catch {
      // Non-blocking: local crown state and golden world reveal remain active
    }
  }, [event.id, event.isMatched, isLiveFirestoreEvent, participant]);

  const handleParsedInvite = useCallback(
    async (
      parsed:
        | {kind: "personal"; token: string}
        | {kind: "group"; slug: string; code: string},
    ) => {
      clearQueryCache();
      if (parsed.kind === "group") {
        const res = await resolveGroupInviteLink(parsed.slug, parsed.code);
        if (!res.ok) {
          setInviteError(res.reason);
          setStep("invitation");
          return;
        }
        setTheme(res.group.theme);
        setActiveGroupId(res.group.id);
        setInviteError(null);
        setInviteLabel(undefined);
        setHasPersonalToken(false);

        // If participant already joined this group in this session, resume cleanly;
        // otherwise create a brand-new capability key (NEVER auto-authenticate as existing participant!)
        const keyStore = groupSessionKeyStore(res.group.id);
        const existingKey = window.sessionStorage.getItem(keyStore);
        if (existingKey && /^[a-f0-9]{64}$/.test(existingKey)) {
          const existingProfile = await fetchParticipantProfile(
            existingKey,
          ).catch(() => null);
          if (
            existingProfile &&
            existingProfile.eventId === res.group.id &&
            existingProfile.hasJoined
          ) {
            setParticipantKey(existingKey);
            setParticipant(existingProfile);
            setSelectedAvatarId(existingProfile.avatarId);
            setStep("hub");
            return;
          }
        }
        const freshKey = await sha256Hex(generateSecureTokenHex(32));
        setParticipantKey(freshKey);
        setParticipant(null);
        setInvitationHash("");
        try {
          window.sessionStorage.setItem(keyStore, freshKey);
        } catch {
          // ignore
        }
        setStep("invitation");
        return;
      }

      // Personal invitation link (/join?token=... or /?token=...) — reusable across browsers & devices
      try {
        const claim = await validateAndClaimInvitation(parsed.token);
        if (!claim.ok || !claim.participantKey || !claim.tokenHash) {
          setHasPersonalToken(false);
          setInviteError(
            claim.reason || "Could not validate your invitation link.",
          );
          if (claim.revoked || claim.suspended || claim.expired) {
            try {
              window.sessionStorage.removeItem(
                groupSessionKeyStore(activeGroupId),
              );
            } catch {
              // ignore
            }
          }
          setStep("invitation");
          return;
        }

        // Establish HttpOnly signed session cookie on the Express backend
        try {
          const authRes = await fetch("/api/auth/invitation", {
            method: "POST",
            credentials: "include",
            headers: {
              "Content-Type": "application/json",
              "X-Requested-With": "SecretSantaApp",
            },
            body: JSON.stringify({token: parsed.token}),
          });
          if (authRes.status === 403 || authRes.status === 401) {
            const errBody = await authRes.json().catch(() => ({}));
            if (errBody.revoked || errBody.suspended || errBody.expired) {
              setHasPersonalToken(false);
              setInviteError(
                errBody.error || "This invitation link is no longer active.",
              );
              setStep("invitation");
              return;
            }
          }
        } catch {
          // Proceed with Firestore claim result if session cookie API is temporarily unavailable
        }

        const targetGroupId = claim.eventId || DEFAULT_EVENT_ID;
        setHasPersonalToken(true);
        setActiveGroupId(targetGroupId);
        setParticipantKey(claim.participantKey);
        setInvitationHash(claim.tokenHash);
        setInviteLabel(claim.label);
        setInviteError(null);
        try {
          window.sessionStorage.setItem(ACTIVE_GROUP_STORE, targetGroupId);
          window.sessionStorage.setItem(
            groupSessionKeyStore(targetGroupId),
            claim.participantKey,
          );
        } catch {
          // ignore
        }

        const restored =
          claim.profile !== undefined
            ? claim.profile
            : await fetchParticipantProfile(claim.participantKey).catch(
                () => null,
              );

        if (restored) {
          setParticipant(restored);
          setSelectedAvatarId(restored.avatarId);
          setGenderFilter(
            resolveGenderFilter(restored.genderPreference, restored.avatarId),
          );
          setTheme(restored.selectedTheme);
          setInvitationHash(restored.invitationHash || claim.tokenHash);
          try {
            window.sessionStorage.setItem(
              groupDraftStore(targetGroupId),
              JSON.stringify(restored),
            );
          } catch {
            // ignore
          }
          const [restoredGroup, restoredEvent] = await Promise.all([
            fetchSantaGroup(targetGroupId).catch(() => null),
            fetchEvent(targetGroupId).catch(() => null),
          ]);
          const fallbackTemplate = buildDefaultEventTemplate();
          const updatedSaved = saveParticipantGroupSession({
            groupId: targetGroupId,
            slug: restoredGroup?.slug || targetGroupId,
            name: restoredGroup?.name || restoredEvent?.name || "Secret Santa",
            theme: restoredGroup?.theme || restored.selectedTheme,
            status:
              restoredGroup?.status ||
              (restoredEvent?.isMatched
                ? "MATCHED"
                : restoredEvent?.registrationOpen === false
                  ? "REGISTRATION_CLOSED"
                  : "REGISTRATION_OPEN"),
            participantKey: restored.id,
            participantName:
              restored.name || claim.label || "Secret Santa Guest",
            avatarId: restored.avatarId,
            isMatched: Boolean(
              restoredGroup?.isMatched ?? restoredEvent?.isMatched,
            ),
            recipientRevealAt:
              restoredGroup?.recipientRevealAt ||
              restoredEvent?.gifteeRevealAt ||
              fallbackTemplate.gifteeRevealAt,
            senderRevealAt:
              restoredGroup?.senderRevealAt ||
              restoredEvent?.santaIdentityRevealAt ||
              null,
            joinedAt: new Date(),
          });
          setSavedGroups(updatedSaved);

          if (restored.hasJoined) {
            setStep("returning");
          } else {
            // Incomplete onboarding draft resumed from Firestore across devices
            setStep(restored.avatarId ? "details" : "start");
          }
        } else {
          setParticipant(null);
          try {
            window.sessionStorage.removeItem(groupDraftStore(targetGroupId));
          } catch {
            // ignore
          }
          setStep("invitation");
        }
      } catch {
        setHasPersonalToken(false);
        setInviteError(
          "Could not verify this invitation link right now. Please check your connection or request a replacement link below.",
        );
        setStep("invitation");
      }
    },
    [activeGroupId],
  );

  // Process URL /g/{slug}/invite?code=..., /join?token=..., /?token=... OR restore active HttpOnly session
  useEffect(() => {
    let mounted = true;

    async function bootstrapSession() {
      const parsed = parseIncomingInviteLocation(
        window.location.pathname,
        window.location.search,
      );

      if (parsed.kind !== "none") {
        // Strip raw invite token/code immediately from browser address bar
        window.history.replaceState({}, document.title, "/");
        await handleParsedInvite(parsed);
        return;
      }

      // Restore authenticated session from HttpOnly cookie first
      try {
        const meRes = await fetch("/api/participants/me", {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        });
        if (meRes.ok) {
          const meData = await meRes.json().catch(() => null);
          if (
            mounted &&
            meData?.ok &&
            meData.authenticated &&
            meData.participantKey
          ) {
            const targetGroupId = String(meData.eventId || DEFAULT_EVENT_ID);
            setActiveGroupId(targetGroupId);
            setHasPersonalToken(true);
            setParticipantKey(meData.participantKey);
            if (meData.label) setInviteLabel(String(meData.label));
            try {
              window.sessionStorage.setItem(ACTIVE_GROUP_STORE, targetGroupId);
              window.sessionStorage.setItem(
                groupSessionKeyStore(targetGroupId),
                meData.participantKey,
              );
            } catch {
              // ignore
            }
            const liveProfile = await fetchParticipantProfile(
              meData.participantKey,
            ).catch(() => null);
            const resolvedProfile =
              liveProfile || (meData.profile as ParticipantProfile | null);
            if (mounted && resolvedProfile) {
              setParticipant(resolvedProfile);
              setSelectedAvatarId(resolvedProfile.avatarId);
              setGenderFilter(
                resolveGenderFilter(
                  resolvedProfile.genderPreference,
                  resolvedProfile.avatarId,
                ),
              );
              setTheme(resolvedProfile.selectedTheme);
              if (resolvedProfile.invitationHash) {
                setInvitationHash(resolvedProfile.invitationHash);
              }
              if (resolvedProfile.hasJoined) {
                setStep("hub");
              } else {
                setStep(resolvedProfile.avatarId ? "details" : "start");
              }
            }
            return;
          }
        }
      } catch {
        // Cookie session unavailable; inspect active browser-tab session below
      }

      // Attempt to resume existing session for active group within this browser tab
      const keyStore = groupSessionKeyStore(activeGroupId);
      const draftStore = groupDraftStore(activeGroupId);
      try {
        const existingKey = window.sessionStorage.getItem(keyStore);
        if (existingKey && /^[a-f0-9]{64}$/.test(existingKey)) {
          setParticipantKey(existingKey);
          const remoteProfile = await fetchParticipantProfile(existingKey);
          if (!mounted) return;
          if (remoteProfile && !remoteProfile.isSuspended) {
            setParticipant(remoteProfile);
            setSelectedAvatarId(remoteProfile.avatarId);
            setGenderFilter(
              resolveGenderFilter(
                remoteProfile.genderPreference,
                remoteProfile.avatarId,
              ),
            );
            setTheme(remoteProfile.selectedTheme);
            setInvitationHash(remoteProfile.invitationHash);
            if (remoteProfile.hasJoined) {
              setStep("hub");
            }
            return;
          }

          const draftRaw = window.sessionStorage.getItem(draftStore);
          if (draftRaw) {
            const parsedDraft = JSON.parse(draftRaw) as ParticipantProfile;
            if (parsedDraft && parsedDraft.hasJoined) {
              setParticipant(parsedDraft);
              setSelectedAvatarId(parsedDraft.avatarId);
              setStep("hub");
              return;
            }
          }
        }
      } catch {
        // ignore storage errors
      }

      const freshKey = await sha256Hex(generateSecureTokenHex(32));
      if (!mounted) return;
      setParticipantKey(freshKey);
      try {
        window.sessionStorage.setItem(keyStore, freshKey);
      } catch {
        // ignore
      }
    }

    void bootstrapSession();
    return () => {
      mounted = false;
    };
    // Run once on initial mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (showLoader || step !== "invitation") return;
    const image = new Image();
    image.src = THEME_CONFIGS[theme].backdropImage;
  }, [showLoader, step, theme]);

  const handleRedeemManualToken = async (rawToken: string) => {
    setInviteError(null);
    await handleParsedInvite({kind: "personal", token: rawToken});
  };

  // Save the appearance choice independently of the optional style filter.
  useEffect(() => {
    if (step !== "avatar") return;
    try {
      const draftAvatar = window.sessionStorage.getItem(
        `santa-avatar:${event.id}:${participantKey || "draft"}`,
      );
      if (draftAvatar && isAvatarId(draftAvatar))
        setSelectedAvatarId(draftAvatar);
    } catch {
      /* Storage may be disabled; the in-memory selection still works. */
    }
  }, [step, event.id, participantKey]);

  const handleSaveAvatar = async () => {
    if (event.avatarSelectionEnabled === false) throw new Error("Avatar selection is disabled by the organiser.");
    if (!isAvatarId(selectedAvatarId)) throw new Error("Choose a valid avatar");
    if (participant && participantKey && isLiveFirestoreEvent) {
      await saveParticipantProfile(participantKey, {
        eventId: event.id,
        invitationHash,
        name: participant.name,
        address: participant.address,
        hobbies: participant.hobbies,
        amazonWishlistUrl: participant.amazonWishlistUrl,
        avatarId: selectedAvatarId,
        genderPreference: participant.genderPreference,
        selectedTheme: theme,
        hasJoined: participant.hasJoined,
      });
    } else if (
      !participant &&
      hasPersonalToken &&
      participantKey &&
      invitationHash &&
      isLiveFirestoreEvent &&
      event.registrationOpen &&
      !event.isMatched
    ) {
      // Persist incomplete onboarding draft so switching browsers/devices mid-flow keeps progress
      const draftProfile: ParticipantProfile = {
        id: participantKey,
        eventId: event.id,
        invitationHash,
        name: (inviteLabel || "").trim().slice(0, 100),
        address: EMPTY_ADDRESS,
        hobbies: [],
        amazonWishlistUrl: "",
        avatarId: selectedAvatarId,
        genderPreference: genderFilter,
        selectedTheme: theme,
        hasJoined: false,
        onboardingCompleted: false,
      };
      await saveParticipantProfile(participantKey, {
        eventId: event.id,
        invitationHash,
        name: draftProfile.name,
        address: draftProfile.address,
        hobbies: draftProfile.hobbies,
        amazonWishlistUrl: "",
        avatarId: selectedAvatarId,
        genderPreference: genderFilter,
        selectedTheme: theme,
        hasJoined: false,
      });
      setParticipant(draftProfile);
    }
    if (participant) {
      const updated = {...participant, avatarId: selectedAvatarId};
      setParticipant(updated);
      try {
        window.sessionStorage.setItem(
          groupDraftStore(event.id),
          JSON.stringify(updated),
        );
      } catch {
        /* optional cache */
      }
    }
    try {
      window.sessionStorage.setItem(
        `santa-avatar:${event.id}:${participantKey || "draft"}`,
        selectedAvatarId,
      );
    } catch {
      /* optional cache */
    }
  };

  const handleSwitchInvitationSession = async () => {
    clearQueryCache();
    try {
      await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "include",
        headers: {"X-Requested-With": "SecretSantaApp"},
      });
    } catch {
      // ignore offline logout failure
    }
    try {
      window.sessionStorage.removeItem(groupSessionKeyStore(activeGroupId));
      window.sessionStorage.removeItem(groupDraftStore(activeGroupId));
    } catch {
      // ignore
    }
    setParticipant(null);
    setHasPersonalToken(false);
    setInvitationHash("");
    setInviteLabel(undefined);
    setStep("invitation");
  };

  const handleSaveDetails = async (formData: {
    name: string;
    address: ParticipantAddress;
    hobbies: string[];
    amazonWishlistUrl?: string;
  }) => {
    if (!isAvatarId(selectedAvatarId)) throw new Error("Choose a valid avatar");
    void loadRevealHub().catch(() => {});
    setSavingProfile(true);
    try {
      const key =
        participantKey || (await sha256Hex(generateSecureTokenHex(32)));
      const keyStore = groupSessionKeyStore(event.id);
      const draftStore = groupDraftStore(event.id);
      if (!participantKey) {
        setParticipantKey(key);
        try {
          window.sessionStorage.setItem(keyStore, key);
        } catch {
          // ignore
        }
      }

      const nextProfile: ParticipantProfile = {
        id: key,
        eventId: event.id,
        invitationHash,
        name: formData.name,
        address: formData.address,
        hobbies: formData.hobbies,
        amazonWishlistUrl: formData.amazonWishlistUrl || "",
        avatarId: selectedAvatarId,
        genderPreference: participant?.genderPreference || "all",
        selectedTheme: theme,
        hasJoined: true,
      };

      if (isLiveFirestoreEvent && event.registrationOpen && !event.isMatched) {
        await saveParticipantProfile(key, {
          eventId: event.id,
          invitationHash,
          name: nextProfile.name,
          address: nextProfile.address,
          hobbies: nextProfile.hobbies,
          amazonWishlistUrl: nextProfile.amazonWishlistUrl,
          avatarId: nextProfile.avatarId,
          genderPreference: nextProfile.genderPreference,
          selectedTheme: nextProfile.selectedTheme,
          hasJoined: true,
        });
        await upsertGroupMembership(
          event.id,
          nextProfile,
          auth.currentUser?.uid || "",
        );
      }

      try {
        window.sessionStorage.setItem(draftStore, JSON.stringify(nextProfile));
      } catch {
        // ignore
      }

      // Record group in participant's "My Christmas Groups" multi-group index
      const remoteGrp = await fetchSantaGroup(event.id).catch(() => null);
      const updatedSummaries = saveParticipantGroupSession({
        groupId: event.id,
        slug: remoteGrp?.slug || event.id,
        name: remoteGrp?.name || event.name,
        theme: remoteGrp?.theme || theme,
        status:
          remoteGrp?.status ||
          (event.isMatched
            ? "MATCHED"
            : event.registrationOpen
              ? "REGISTRATION_OPEN"
              : "REGISTRATION_CLOSED"),
        participantKey: key,
        participantName: nextProfile.name,
        avatarId: nextProfile.avatarId,
        isMatched: event.isMatched,
        recipientRevealAt: event.gifteeRevealAt,
        senderRevealAt: event.santaIdentityRevealAt,
        joinedAt: new Date(),
      });
      setSavedGroups(updatedSummaries);

      setParticipant(nextProfile);
      setJustJoinedCelebration(true);
      setStep("hub");
    } finally {
      setSavingProfile(false);
    }
  };

  return (
    <ErrorBoundary>
      {/* Cinematic 3D Desi Santa on Indian Water Buffalo Loading Screen */}
      <AnimatePresence>
        {showLoader && (
          <DesiSantaLoader onComplete={() => setShowLoader(false)} />
        )}
      </AnimatePresence>

      {/* Step 0: Dedicated Dark Invitation Envelope Screen */}
      {step === "invitation" ? (
        <InvitationScreen
          eventId={event.id}
          eventName={event.name}
          isLiveFirestoreEvent={isLiveFirestoreEvent}
          inviteLabel={inviteLabel}
          inviteError={inviteError}
          hasPersonalToken={hasPersonalToken}
          onUnwrapComplete={() => setStep("start")}
          onRedeemManualToken={handleRedeemManualToken}
          onOpenAdmin={() => setShowAdmin(true)}
        />
      ) : (
        /* Full 3-Theme Animated Secret Santa World (briefly gilded during The 1% Santa Secret) */
        <div
          data-contained-scroll={
            step === "details" || step === "hub" || step === "avatar"
              ? "true"
              : undefined
          }
          className={`relative ${step === "details" || step === "hub" || step === "avatar" ? "h-dvh overflow-hidden" : "min-h-screen"} w-full flex flex-col transition-[filter] duration-700 ${
            goldenWorldActive ? "sepia-[0.55] saturate-150 brightness-105" : ""
          }`}
        >
          <ThemeBackdrop theme={theme} />

          {/* Clean Top Bar (3-zone layout) */}
          <header
            className={`relative z-30 shrink-0 w-full max-w-7xl mx-auto px-3 sm:px-6 pt-3 sm:pt-4 pb-2 flex items-center justify-between gap-2 sm:gap-3 transition-colors duration-500 ${
              goldenWorldActive ? "text-amber-100" : ""
            }`}
          >
            <button
              type='button'
              onClick={() => {
                if (participant?.hasJoined) {
                  setStep("hub");
                  setHubTab("home");
                } else {
                  setStep("start");
                }
              }}
              className='font-display text-base sm:text-xl font-bold text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.6)] whitespace-nowrap min-w-0 truncate cursor-pointer'
            >
              Secret Santa 🎅
            </button>

            {/* Desktop Primary Navigation: Home / Workshop / Handbook tabs once joined */}
            {step === "hub" && participant ? (
              <nav
                aria-label='Primary Views'
                className='hidden lg:flex lg:ml-auto items-center p-1 rounded-full bg-black/35 backdrop-blur-md border border-white/20 shadow-md'
              >
                <button
                  type='button'
                  onClick={() => {
                    playPopSound();
                    setHubTab("home");
                  }}
                  aria-current={hubTab === "home" ? "page" : undefined}
                  className={`min-h-[36px] px-3.5 py-1.5 rounded-full text-xs xl:text-sm font-bold inline-flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
                    hubTab === "home"
                      ? "bg-white text-slate-900 shadow-sm"
                      : "text-white/85 hover:text-white hover:bg-white/10"
                  }`}
                >
                  <Home className='w-3.5 h-3.5 shrink-0' />
                  {THEME_CONFIGS[theme].homeTabLabel}
                </button>
                <button
                  type='button'
                  onClick={() => {
                    playPopSound();
                    setHubTab("workshop");
                  }}
                  aria-current={hubTab === "workshop" ? "page" : undefined}
                  className={`min-h-[36px] px-3.5 py-1.5 rounded-full text-xs xl:text-sm font-bold inline-flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
                    hubTab === "workshop"
                      ? "bg-white text-slate-900 shadow-sm"
                      : "text-white/85 hover:text-white hover:bg-white/10"
                  }`}
                >
                  <Sparkles className='w-3.5 h-3.5 text-amber-500 shrink-0' />
                  {THEME_CONFIGS[theme].workshopTabLabel}
                </button>
                <button
                  type='button'
                  onClick={() => {
                    playPopSound();
                    setHubTab("handbook");
                  }}
                  aria-current={hubTab === "handbook" ? "page" : undefined}
                  className={`min-h-[36px] px-3.5 py-1.5 rounded-full text-xs xl:text-sm font-bold inline-flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
                    hubTab === "handbook"
                      ? "bg-white text-slate-900 shadow-sm"
                      : "text-white/85 hover:text-white hover:bg-white/10"
                  }`}
                >
                  <BookOpen className='w-3.5 h-3.5 text-sky-500 shrink-0' />
                  {THEME_CONFIGS[theme].handbookTabLabel}
                </button>
              </nav>
            ) : null}

            <div className='flex items-center gap-1.5 sm:gap-2 shrink-0'>
              <div className='relative flex items-center justify-center'>
                <AnimatePresence>
                  {muteToggleTick > 0 && (
                    <motion.span
                      key={`mute-ripple-${muteToggleTick}`}
                      aria-hidden='true'
                      initial={{scale: 0.75, opacity: 0.75}}
                      animate={{scale: 2.1, opacity: 0}}
                      exit={{opacity: 0}}
                      transition={{duration: 0.55, ease: "easeOut"}}
                      className={`pointer-events-none absolute inset-0 rounded-full border-2 ${
                        muted
                          ? "border-rose-300/90 bg-rose-400/20"
                          : "border-amber-200/90 bg-amber-300/20"
                      }`}
                    />
                  )}
                </AnimatePresence>

                <motion.button
                  type='button'
                  onClick={toggleMute}
                  aria-label={
                    muted ? "Unmute festive sounds" : "Mute festive sounds"
                  }
                  aria-pressed={muted}
                  whileTap={{scale: 0.9}}
                  animate={
                    muteToggleTick > 0
                      ? {
                          rotate: [0, -14, 14, -9, 6, 0],
                          scale: [1, 0.92, 1.08, 1],
                        }
                      : undefined
                  }
                  transition={{duration: 0.42, ease: "easeOut"}}
                  key={`mute-btn-${muteToggleTick}`}
                  className={`relative z-10 w-9 h-9 sm:w-10 sm:h-10 rounded-full backdrop-blur-md border text-white flex items-center justify-center transition-colors cursor-pointer ${
                    muted
                      ? "bg-rose-950/60 hover:bg-rose-900/70 border-rose-300/45 text-rose-100"
                      : "bg-black/35 hover:bg-black/50 border-white/25 text-white"
                  }`}
                >
                  {muted ? (
                    <VolumeX className='w-4 h-4' />
                  ) : (
                    <Volume2 className='w-4 h-4' />
                  )}
                </motion.button>
              </div>

              {/* Adaptive Animation Quality Selector */}
              <div ref={qualityMenuRef} className='relative'>
                <button
                  type='button'
                  onClick={() => {
                    playPopSound();
                    setQualityMenuOpen((prev) => !prev);
                  }}
                  aria-label='Animation quality settings'
                  aria-haspopup='menu'
                  aria-expanded={qualityMenuOpen}
                  title={`Animation quality: ${animationQuality.preference}`}
                  className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full backdrop-blur-md border flex items-center justify-center transition-colors cursor-pointer ${
                    qualityMenuOpen
                      ? "bg-white text-slate-900 border-white shadow-md"
                      : "bg-black/35 hover:bg-black/50 border-white/25 text-white"
                  }`}
                >
                  <SlidersHorizontal className='w-4 h-4' />
                </button>

                <AnimatePresence>
                  {qualityMenuOpen && (
                    <motion.div
                      role='menu'
                      aria-label='Animation Quality'
                      initial={{opacity: 0, y: -8, scale: 0.96}}
                      animate={{opacity: 1, y: 0, scale: 1}}
                      exit={{opacity: 0, y: -6, scale: 0.96}}
                      transition={{duration: 0.15, ease: "easeOut"}}
                      className='absolute right-0 mt-2 w-56 max-w-[calc(100vw-2rem)] p-1.5 rounded-2xl bg-slate-950/92 backdrop-blur-xl border border-white/20 shadow-[0_18px_40px_rgba(0,0,0,0.55)] z-50 origin-top-right'
                    >
                      <p className='px-3 pt-1.5 pb-1 text-[11px] font-bold uppercase tracking-wider text-white/60'>
                        Animation Quality
                      </p>
                      {QUALITY_OPTIONS.map((opt) => {
                        const selected = animationQuality.preference === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type='button'
                            role='menuitemradio'
                            aria-checked={selected}
                            onClick={() => {
                              playPopSound();
                              setAnimationQualityPreference(opt.id);
                              setQualityMenuOpen(false);
                            }}
                            className={`w-full min-h-[40px] px-3 py-1.5 rounded-xl text-left flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                              selected
                                ? "bg-white text-slate-900 shadow-sm"
                                : "text-white/90 hover:bg-white/10"
                            }`}
                          >
                            <span className='min-w-0'>
                              <span className='block text-xs font-bold leading-tight'>
                                {opt.label}
                              </span>
                              <span
                                className={`block text-[10px] leading-tight ${
                                  selected ? "text-slate-600" : "text-white/60"
                                }`}
                              >
                                {opt.hint}
                              </span>
                            </span>
                            {selected && (
                              <Check className='w-3.5 h-3.5 shrink-0 text-emerald-600' />
                            )}
                          </button>
                        );
                      })}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <button
                type='button'
                onClick={() => {
                  playPopSound();
                  setShowMyGroups(true);
                }}
                aria-label='My Christmas Groups'
                title='My Groups'
                className='relative w-9 h-9 sm:w-auto sm:min-h-[40px] px-0 sm:px-3.5 py-1.5 rounded-full bg-black/35 hover:bg-black/50 backdrop-blur-md border border-white/25 text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap'
              >
                <Users className='w-4 h-4 sm:w-3.5 sm:h-3.5 text-emerald-300 shrink-0' />
                <span className='hidden sm:inline'>My Groups</span>
                {savedGroups.length > 0 && (
                  <span className='hidden sm:inline font-mono-tabular text-[11px] bg-white/20 px-1.5 py-0.5 rounded-full'>
                    {savedGroups.length}
                  </span>
                )}
              </button>

              <button
                type='button'
                onClick={() => setShowAdmin(true)}
                aria-label='Open Console'
                title='Console'
                className='w-9 h-9 sm:w-auto sm:min-h-[40px] px-0 sm:px-3.5 py-1.5 rounded-full bg-black/35 hover:bg-black/50 backdrop-blur-md border border-white/25 text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap'
              >
                <Shield className='w-4 h-4 sm:w-3.5 sm:h-3.5 text-amber-300 shrink-0' />
                <span className='hidden sm:inline'>Console</span>
              </button>

              {/* Tablet Kebab Navigation Dropdown (phones use MobileBottomDock) */}
              {step === "hub" && participant && (
                <div
                  ref={mobileNavRef}
                  className='relative hidden md:block lg:hidden'
                >
                  <button
                    type='button'
                    onClick={() => {
                      playPopSound();
                      setMobileNavOpen((prev) => !prev);
                    }}
                    aria-label='Open navigation menu'
                    aria-haspopup='menu'
                    aria-expanded={mobileNavOpen}
                    className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full backdrop-blur-md border flex items-center justify-center transition-colors cursor-pointer ${
                      mobileNavOpen
                        ? "bg-white text-slate-900 border-white shadow-md"
                        : "bg-black/35 hover:bg-black/50 border-white/25 text-white"
                    }`}
                  >
                    <MoreVertical className='w-4 h-4' />
                  </button>

                  <AnimatePresence>
                    {mobileNavOpen && (
                      <motion.div
                        role='menu'
                        aria-label='Primary Views'
                        initial={{opacity: 0, y: -8, scale: 0.96}}
                        animate={{opacity: 1, y: 0, scale: 1}}
                        exit={{opacity: 0, y: -6, scale: 0.96}}
                        transition={{duration: 0.16, ease: "easeOut"}}
                        className='absolute right-0 mt-2 w-64 max-w-[calc(100vw-2rem)] p-1.5 rounded-2xl bg-slate-950/92 backdrop-blur-xl border border-white/20 shadow-[0_18px_40px_rgba(0,0,0,0.55)] z-50 origin-top-right'
                      >
                        <button
                          type='button'
                          role='menuitemradio'
                          aria-checked={hubTab === "home"}
                          onClick={() => {
                            playPopSound();
                            setHubTab("home");
                            setMobileNavOpen(false);
                          }}
                          className={`w-full min-h-[42px] px-3 py-2 rounded-xl text-left text-sm font-bold flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                            hubTab === "home"
                              ? "bg-white text-slate-900 shadow-sm"
                              : "text-white/90 hover:bg-white/10"
                          }`}
                        >
                          <span className='inline-flex items-center gap-2.5 min-w-0'>
                            <Home className='w-4 h-4 shrink-0' />
                            <span className='truncate'>
                              {THEME_CONFIGS[theme].homeTabLabel}
                            </span>
                          </span>
                          {hubTab === "home" && (
                            <Check className='w-4 h-4 shrink-0 text-emerald-600' />
                          )}
                        </button>

                        <button
                          type='button'
                          role='menuitemradio'
                          aria-checked={hubTab === "workshop"}
                          onClick={() => {
                            playPopSound();
                            setHubTab("workshop");
                            setMobileNavOpen(false);
                          }}
                          className={`w-full min-h-[42px] px-3 py-2 rounded-xl text-left text-sm font-bold flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                            hubTab === "workshop"
                              ? "bg-white text-slate-900 shadow-sm"
                              : "text-white/90 hover:bg-white/10"
                          }`}
                        >
                          <span className='inline-flex items-center gap-2.5 min-w-0'>
                            <Sparkles className='w-4 h-4 text-amber-500 shrink-0' />
                            <span className='truncate'>
                              {THEME_CONFIGS[theme].workshopTabLabel}
                            </span>
                          </span>
                          {hubTab === "workshop" && (
                            <Check className='w-4 h-4 shrink-0 text-emerald-600' />
                          )}
                        </button>

                        <button
                          type='button'
                          role='menuitemradio'
                          aria-checked={hubTab === "handbook"}
                          onClick={() => {
                            playPopSound();
                            setHubTab("handbook");
                            setMobileNavOpen(false);
                          }}
                          className={`w-full min-h-[42px] px-3 py-2 rounded-xl text-left text-sm font-bold flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                            hubTab === "handbook"
                              ? "bg-white text-slate-900 shadow-sm"
                              : "text-white/90 hover:bg-white/10"
                          }`}
                        >
                          <span className='inline-flex items-center gap-2.5 min-w-0'>
                            <BookOpen className='w-4 h-4 text-sky-400 shrink-0' />
                            <span className='truncate'>
                              {THEME_CONFIGS[theme].handbookTabLabel}
                            </span>
                          </span>
                          {hubTab === "handbook" && (
                            <Check className='w-4 h-4 shrink-0 text-emerald-600' />
                          )}
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )}
            </div>
          </header>

          {/* Main Interactive Screen Canvas (generous bottom padding so floating carousel or mobile dock never overlaps inputs) */}
          <main
            className={`relative z-10 flex-1 min-h-0 w-full px-3.5 sm:px-6 pt-1 sm:pt-2 flex flex-col ${
              step === "hub"
                ? "justify-start overflow-hidden pb-22 md:pb-30"
                : step === "details"
                  ? "justify-start overflow-hidden pb-4 md:justify-center md:pb-30"
                  : step === "avatar"
                    ? "justify-start overflow-hidden pb-22 md:justify-center md:pb-30"
                    : "justify-center pb-30"
            }`}
          >
            <Suspense
              fallback={
                <WorkshopScooterLoader
                  variant='lightCard'
                  label='Loading Santa’s next step…'
                />
              }
            >
              <AnimatePresence mode='wait'>
                {step === "returning" && participant && (
                  <ReturningParticipantCard
                    key='returning'
                    theme={theme}
                    event={event}
                    participant={participant}
                    onEnterWorkshop={() => {
                      setHubTab("home");
                      setStep("hub");
                    }}
                    onViewDetails={() => setStep("details")}
                    onSwitchAccount={() => void handleSwitchInvitationSession()}
                  />
                )}

                {step === "start" && (
                  <StartScreen
                    key='start'
                    theme={theme}
                    eventName={event.name}
                    onStart={() => setStep("join")}
                  />
                )}

                {step === "join" && (
                  <JoinQuestionScreen
                    key='join'
                    theme={theme}
                    onJoinYes={() => setStep(event.avatarSelectionEnabled === false ? "details" : "avatar")}
                    onLeave={() => setStep("invitation")}
                  />
                )}

                {step === "avatar" && (
                  <AvatarScreen
                    key='avatar'
                    theme={theme}
                    selectedAvatarId={selectedAvatarId}
                    genderFilter={genderFilter}
                    hasGoldenCrown={Boolean(
                      participant?.hasGoldenDetectiveCrown,
                    )}
                    backLabel={participant?.hasJoined ? "Back to Hub" : "Back"}
                    onBack={() =>
                      setStep(participant?.hasJoined ? "hub" : "join")
                    }
                    onSelectAvatar={setSelectedAvatarId}
                    onChangeGenderFilter={setGenderFilter}
                    onSave={handleSaveAvatar}
                    onContinue={() => setStep("details")}
                  />
                )}

                {step === "details" && (
                  <DetailsScreen
                    key='details'
                    theme={theme}
                    avatarId={selectedAvatarId}
                    onEditAvatar={event.avatarSelectionEnabled === false ? undefined : () => setEditingDetailsAvatar(true)}
                    avatarEditor={editingDetailsAvatar && event.avatarSelectionEnabled !== false ? (
                      <AvatarScreen theme={theme} selectedAvatarId={selectedAvatarId}
                        genderFilter={genderFilter} hasGoldenCrown={Boolean(participant?.hasGoldenDetectiveCrown)}
                        backLabel="Back to details" onBack={() => setEditingDetailsAvatar(false)}
                        onSelectAvatar={setSelectedAvatarId} onChangeGenderFilter={setGenderFilter}
                        onSave={handleSaveAvatar} onContinue={() => setEditingDetailsAvatar(false)} />
                    ) : undefined}
                    initialName={participant?.name || inviteLabel || ""}
                    initialAddress={participant?.address || EMPTY_ADDRESS}
                    initialHobbies={participant?.hobbies || []}
                    initialAmazonWishlistUrl={
                      participant?.amazonWishlistUrl || ""
                    }
                    saving={savingProfile}
                    backLabel={participant?.hasJoined ? "Back" : "Back"}
                    onBack={() =>
                      setStep(participant?.hasJoined ? "hub" : event.avatarSelectionEnabled === false ? "join" : "avatar")
                    }
                    onSubmit={handleSaveDetails}
                  />
                )}

                {step === "hub" && participant && (
                  <Suspense
                    key='CountdownAndRevealHub'
                    fallback={<WorkshopScooterLoader variant='card' />}
                  >
                    <CountdownAndRevealHub
                      key='hub'
                      theme={theme}
                      event={event}
                      participant={participant}
                      isLiveFirestoreEvent={isLiveFirestoreEvent}
                      activeTab={hubTab}
                      onChangeTab={setHubTab}
                      celebrateOnMount={justJoinedCelebration}
                      onCelebrationComplete={() =>
                        setJustJoinedCelebration(false)
                      }
                      onEditDetails={() => setStep("details")}
                      onSelectTheme={handleSelectTheme}
                      onOpenGroups={() => setShowMyGroups(true)}
                      onOpenGoldenSecretEnvelope={
                        handleOpenGoldenSecretEnvelope
                      }
                    />
                  </Suspense>
                )}
              </AnimatePresence>
            </Suspense>
          </main>

          {/* Persistent Semicircular 3-Theme Carousel & Required Footer (hidden on mobile hub, avatar & details) */}
          <div
            className={
              step === "hub" || step === "details" || step === "avatar"
                ? "hidden md:block"
                : ""
            }
          >
            <ThemeCarousel theme={theme} onSelectTheme={handleSelectTheme} />
          </div>

          {/* Mobile Cozy Snowy Bottom Theme Dock (< md, avatar select view) */}
          {step === "avatar" && (
            <MobileThemeBottomDock
              theme={theme}
              onSelectTheme={handleSelectTheme}
            />
          )}

          {/* Mobile Cozy Snowy Bottom Navigation Dock (< md, hub view) */}
          {step === "hub" && participant && (
            <MobileBottomDock
              theme={theme}
              activeTab={
                showMyGroups
                  ? "group"
                  : hubTab === "workshop"
                    ? "workshop"
                    : hubTab === "me" || hubTab === "handbook"
                      ? "me"
                      : "home"
              }
              groupCount={savedGroups.length}
              onSelectHome={() => setHubTab("home")}
              onSelectWorkshop={() => setHubTab("workshop")}
              onOpenGroups={() => setShowMyGroups(true)}
              onSelectMe={() => setHubTab("me")}
            />
          )}
        </div>
      )}

      {/* The 1% Santa Secret — Full-Website Hidden Golden Christmas World Transformation */}
      {participant && goldenWorldActive && (
        <FeatureErrorBoundary
          featureName='Golden World'
          overlay
          onReset={() => setGoldenWorldActive(false)}
        >
          <Suspense
            key='GoldenWorldOverlay'
            fallback={<WorkshopScooterLoader variant='overlay' />}
          >
            <GoldenWorldOverlay
              active={goldenWorldActive}
              participantName={participant.name}
              participantAvatarId={participant.avatarId}
              onDismiss={() => setGoldenWorldActive(false)}
            />
          </Suspense>
        </FeatureErrorBoundary>
      )}

      {/* My Christmas Groups Multi-Group Switcher Modal */}
      {showMyGroups && (
        <FeatureErrorBoundary
          featureName='My Christmas Groups'
          overlay
          onReset={() => setShowMyGroups(false)}
        >
          <Suspense
            key='MyChristmasGroupsModal'
            fallback={<WorkshopScooterLoader variant='overlay' />}
          >
            <MyChristmasGroupsModal
              activeGroupId={activeGroupId}
              savedGroups={savedGroups}
              currentUserId={auth.currentUser?.uid || ""}
              currentParticipantName={participant?.name || ""}
              onSelectGroup={(groupId) => {
                void loadGroupSession(groupId);
              }}
              onJoinViaParsedInvite={handleParsedInvite}
              onGroupsChanged={() =>
                setSavedGroups(readSavedParticipantGroups())
              }
              onClose={() => setShowMyGroups(false)}
            />
          </Suspense>
        </FeatureErrorBoundary>
      )}

      {/* Role-Aware Admin (Supreme Santa) & Organiser (Head Elf) Console Modal */}
      {showAdmin && (
        <FeatureErrorBoundary
          featureName='Admin Console'
          overlay
          onReset={() => setShowAdmin(false)}
        >
          <Suspense
            key='AdminDashboard'
            fallback={
              <div
                role='status'
                aria-label='Loading admin panel'
                className='fixed inset-0 z-[100] flex items-center justify-center bg-black/50'
              >
                <Sparkles className='w-5 h-5 mx-auto mb-2 animate-spin text-amber-500' />
              </div>
            }
          >
            <AdminDashboard
              event={event}
              isLiveEvent={isLiveFirestoreEvent}
              onClose={() => setShowAdmin(false)}
              onEventUpdated={refreshEvent}
              onSelectActiveGroup={(groupId) => {
                void loadGroupSession(groupId);
              }}
            />
          </Suspense>
        </FeatureErrorBoundary>
      )}
    </ErrorBoundary>
  );
}
