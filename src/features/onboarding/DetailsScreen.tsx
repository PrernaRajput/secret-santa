import {AvatarGraphic} from "../../components/avatars/AvatarGraphic";
import React, {
  useState,
  useRef,
  useLayoutEffect,
  useContext,
  createContext,
} from "react";
import {motion, AnimatePresence} from "motion/react";
import {
  ArrowLeft,
  ArrowRight,
  MapPin,
  Plus,
  User,
  X,
  AlertCircle,
} from "lucide-react";
import {ParticipantAddress, ThemeId} from "../../types/secretSanta";
import {THEME_CONFIGS} from "../../components/themes/ThemeConfig";
import {
  FestiveCharacters,
  ThemeCardTrim,
} from "../../components/themes/FestiveCharacters";
import {HOBBY_OPTIONS} from "../../data/hobbies";
import {participantFormSchema} from "../../utils/addressParser";
import {playPopSound} from "../../utils/sound";
import {FORM_COPY} from "../../components/themes/FormCopy";

const ErrorContext = createContext<Record<string, string>>({});
const FIELD_PATHS: Record<string, string> = {
  "santa-full-name": "name",
  "addr-line1": "address.line1",
  "addr-line2": "address.line2",
  "addr-landmark": "address.landmark",
  "addr-city": "address.city",
  "addr-state": "address.state",
  "addr-pin": "address.postalCode",
  "addr-phone": "address.phone",
  "amazon-wishlist": "amazonWishlistUrl",
  "custom-hobby": "hobbies",
};
function DetailsInput(props: React.InputHTMLAttributes<HTMLInputElement>) {
  const errors = useContext(ErrorContext);
  const error = errors[FIELD_PATHS[props.id || ""]];
  const errorId = `${props.id}-error`;
  return (
    <div className='min-w-0 flex-1'>
      <input
        {...props}
        aria-invalid={error ? true : undefined}
        aria-describedby={
          [props["aria-describedby"], error ? errorId : ""]
            .filter(Boolean)
            .join(" ") || undefined
        }
        className={`w-full ${props.className || ""} ${error ? "!border-rose-600 !ring-rose-500" : ""}`}
      />
      {error && (
        <p id={errorId} className='mt-1 text-xs font-medium text-rose-700'>
          {error}
        </p>
      )}
    </div>
  );
}

interface DetailsScreenProps {
  theme: ThemeId;
  initialName: string;
  initialAddress: ParticipantAddress;
  initialHobbies: string[];
  initialAmazonWishlistUrl?: string;
  saving: boolean;
  avatarId?: string;
  avatarEditor?: React.ReactNode;
  onEditAvatar?: () => void;
  backLabel?: string;
  onBack?: () => void;
  onSubmit: (data: {
    name: string;
    address: ParticipantAddress;
    hobbies: string[];
    amazonWishlistUrl?: string;
  }) => Promise<void>;
}

export const DetailsScreen: React.FC<DetailsScreenProps> = ({
  theme,
  initialName,
  initialAddress,
  initialHobbies,
  initialAmazonWishlistUrl = "",
  saving,
  avatarId,
  avatarEditor,
  onEditAvatar,
  backLabel = "Back",
  onBack,
  onSubmit,
}) => {
  const cfg = THEME_CONFIGS[theme];
  const copy = FORM_COPY[theme];

  const [name, setName] = useState(initialName);
  const [amazonWishlistUrl, setAmazonWishlistUrl] = useState(
    initialAmazonWishlistUrl,
  );
  const [address, setAddress] = useState<ParticipantAddress>(initialAddress);
  const [hobbies, setHobbies] = useState<string[]>(initialHobbies);
  const [customHobby, setCustomHobby] = useState("");
  const [hobbyToast, setHobbyToast] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [errorAttempt, setErrorAttempt] = useState(0);
  const cardRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const validation = participantFormSchema.safeParse({
    name,
    address,
    hobbies,
    amazonWishlistUrl,
  });
  const fieldErrors: Record<string, string> = {};
  if (submitted && !validation.success) {
    for (const issue of validation.error.issues) {
      const path =
        issue.path[0] === "hobbies" ? "hobbies" : issue.path.join(".");
      fieldErrors[path] ||= issue.message;
    }
  }
  useLayoutEffect(() => {
    if (!errorAttempt) return;
    const scrollBox = cardRef.current;
    const target = formRef.current?.querySelector<HTMLElement>(
      '[aria-invalid="true"], [data-submit-error]',
    );
    if (!scrollBox || !target) return;
    const behavior: ScrollBehavior = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches
      ? "auto"
      : "smooth";
    target.focus({preventScroll: true});
    scrollBox.scrollTo({
      top: Math.max(
        0,
        scrollBox.scrollTop +
          target.getBoundingClientRect().top -
          scrollBox.getBoundingClientRect().top -
          (window.matchMedia("(min-width: 640px)").matches
            ? headingRef.current?.offsetHeight || 0
            : 0) -
          24,
      ),
      behavior,
    });
  }, [errorAttempt]);

  const showMaxHobbyToast = () => {
    setHobbyToast("Whoa! Santa only has room for 5 clues! 🎅");
    window.setTimeout(() => {
      setHobbyToast((prev) =>
        prev === "Whoa! Santa only has room for 5 clues! 🎅" ? null : prev,
      );
    }, 3200);
  };

  const toggleHobby = (label: string) => {
    const existsIndex = hobbies.findIndex(
      (h) => h.toLowerCase() === label.toLowerCase(),
    );
    if (existsIndex >= 0) {
      playPopSound();
      setHobbies((prev) => prev.filter((_, idx) => idx !== existsIndex));
      return;
    }
    if (hobbies.length >= 5) {
      showMaxHobbyToast();
      return;
    }
    playPopSound();
    setHobbies((prev) => [...prev, label]);
  };

  const addCustomHobby = () => {
    const cleaned = customHobby.trim().replace(/\s+/g, " ");
    if (!cleaned) return;
    if (cleaned.length > 40) {
      setHobbyToast("Keep custom hobbies under 40 characters.");
      return;
    }
    const isDuplicate = hobbies.some(
      (h) => h.toLowerCase() === cleaned.toLowerCase(),
    );
    if (isDuplicate) {
      setHobbyToast(`"${cleaned}" is already in your clues!`);
      return;
    }
    if (hobbies.length >= 5) {
      showMaxHobbyToast();
      return;
    }
    playPopSound();
    setHobbies((prev) => [...prev, cleaned]);
    setCustomHobby("");
    setHobbyToast(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;
    setSubmitted(true);
    setFormError(null);
    const result = participantFormSchema.safeParse({
      name,
      address,
      hobbies,
      amazonWishlistUrl,
    });
    if (!result.success) {
      setErrorAttempt((attempt) => attempt + 1);
      return;
    }
    try {
      await onSubmit(result.data);
    } catch {
      setFormError("Your details could not be saved. Please try again.");
      setErrorAttempt((attempt) => attempt + 1);
    }
  };

  const isPresetHobby = (val: string) =>
    HOBBY_OPTIONS.some((o) => o.label.toLowerCase() === val.toLowerCase());

  const customOnlyHobbies = hobbies.filter((h) => !isPresetHobby(h));

  // 16px on mobile prevents iOS Safari auto-zoom on focus; 14px on sm+ desktop
  const fieldInputClass = `w-full h-9 min-h-9 sm:h-auto sm:min-h-[46px] rounded-2xl border px-3.5 sm:px-4 py-1 sm:py-2.5 text-sm sm:text-sm focus:outline-none focus:ring-2 transition-colors ${cfg.inputClass}`;

  if (avatarEditor) return <>{avatarEditor}</>;

  return (
    <>
      <motion.section
        initial={{opacity: 0, y: 18}}
        animate={{opacity: 1, y: 0}}
        exit={{opacity: 0, y: -14}}
        transition={{duration: 0.35}}
        className='w-full max-w-3xl flex-1 min-h-0 h-full mx-auto flex flex-col items-center overflow-hidden'
      >
        <div className='shrink-0'>
          <FestiveCharacters theme={theme} mood='happy' compact />
        </div>

        <div
          className={`w-full flex-1 min-h-0 flex flex-col rounded-[24px] sm:rounded-[28px] overflow-hidden -mt-3 ${cfg.cardClass}`}
        >
          <div className='shrink-0'>
            <ThemeCardTrim theme={theme} />
          </div>

          <div
            ref={cardRef}
            className='flex-1 min-h-0 overflow-y-auto overscroll-contain touch-pan-y [-webkit-overflow-scrolling:touch]'
          >
            {/* Header scrolls on mobile and stays sticky on larger screens */}
            <div
              ref={headingRef}
              className={`relative sm:sticky sm:top-0 z-20 shrink-0 px-4 sm:px-8 py-3 sm:py-4 text-center space-y-1 border-b border-black/10 ${theme === "chocolate" ? "bg-[#fdf3e3]" : theme === "funny" ? "bg-[#fffaf0]" : "bg-white"}`}
            >
              {onBack && (
                <div className='flex justify-start mb-1 sm:mb-0 sm:absolute sm:left-6 sm:top-1/2 sm:-translate-y-1/2'>
                  <button
                    type='button'
                    onClick={() => {
                      playPopSound();
                      onBack();
                    }}
                    className={`min-h-[36px] px-3 py-1 rounded-full text-xs font-bold inline-flex items-center gap-1 cursor-pointer transition-colors ${cfg.secondaryBtnClass}`}
                  >
                    <ArrowLeft className='w-3.5 h-3.5' />
                    {backLabel}
                  </button>
                </div>
              )}
              <div className='flex items-center justify-center gap-3 sm:gap-4 sm:px-20'>
                {avatarId && onEditAvatar && (
                  <button
                    type='button'
                    onClick={onEditAvatar}
                    disabled={saving}
                    aria-label='Change your avatar'
                    className='shrink-0 flex flex-col items-center gap-1 rounded-xl p-1 text-xs font-semibold cursor-pointer focus-visible:outline-2 disabled:opacity-50 disabled:cursor-not-allowed'
                  >
                    <AvatarGraphic avatarId={avatarId} size={48} />
                    <span>Change avatar</span>
                  </button>
                )}
                <div>
                  <h1
                    className={`font-display text-2xl sm:text-4xl font-bold leading-tight ${cfg.cardText}`}
                  >
                    Your Details
                  </h1>
                  <p
                    className={`text-xs sm:text-sm leading-snug ${cfg.mutedText}`}
                  >
                    Tell Santa where to send the magic &amp; drop up to 5 gift
                    clues ✨
                  </p>
                </div>
              </div>
            </div>

            <ErrorContext.Provider value={fieldErrors}>
              <form
                ref={formRef}
                onSubmit={handleSubmit}
                className='px-4 pt-4 pb-8 sm:px-8 sm:pt-6 sm:pb-8 space-y-5 sm:space-y-7'
                noValidate
              >
                <p role='status' className='sr-only'>
                  {submitted && Object.keys(fieldErrors).length > 0
                    ? `Please correct ${Object.keys(fieldErrors).length} fields below.`
                    : ""}
                </p>

                {/* Section 1: Name & Delivery Address */}
                <div className='space-y-4'>
                  <div>
                    <label
                      htmlFor='santa-full-name'
                      className={`flex items-center gap-1.5 text-sm font-bold mb-1.5 ${cfg.cardText}`}
                    >
                      <User className='w-4 h-4' />
                      Full Name *
                    </label>
                    <DetailsInput
                      id='santa-full-name'
                      type='text'
                      autoComplete='name'
                      required
                      maxLength={100}
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder={copy.name}
                      className={`${fieldInputClass} font-medium`}
                    />
                  </div>

                  <div className='pt-1'>
                    <span
                      className={`flex items-center gap-1.5 text-sm font-bold ${cfg.cardText}`}
                    >
                      <MapPin className='w-4 h-4' />
                      Delivery Address *
                    </span>
                  </div>

                  {/* Structured India-focused Address Fields */}
                  <div className='grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-3'>
                    <div className='sm:col-span-2'>
                      <label
                        htmlFor='addr-line1'
                        className={`block text-xs font-semibold mb-1 ${cfg.mutedText}`}
                      >
                        House / Flat / Building / Street *
                      </label>
                      <DetailsInput
                        id='addr-line1'
                        type='text'
                        autoComplete='address-line1'
                        required
                        maxLength={200}
                        value={address.line1}
                        onChange={(e) =>
                          setAddress({...address, line1: e.target.value})
                        }
                        placeholder={copy.address}
                        className={fieldInputClass}
                      />
                    </div>

                    <div>
                      <label
                        htmlFor='addr-line2'
                        className={`block text-xs font-semibold mb-1 ${cfg.mutedText}`}
                      >
                        Area / Colony / Sector
                      </label>
                      <DetailsInput
                        id='addr-line2'
                        type='text'
                        autoComplete='address-line2'
                        maxLength={200}
                        value={address.line2}
                        onChange={(e) =>
                          setAddress({...address, line2: e.target.value})
                        }
                        placeholder='Golf Course Extension Road'
                        className={fieldInputClass}
                      />
                    </div>

                    <div>
                      <label
                        htmlFor='addr-landmark'
                        className={`block text-xs font-semibold mb-1 ${cfg.mutedText}`}
                      >
                        Landmark
                      </label>
                      <DetailsInput
                        id='addr-landmark'
                        type='text'
                        maxLength={120}
                        value={address.landmark}
                        onChange={(e) =>
                          setAddress({...address, landmark: e.target.value})
                        }
                        placeholder={copy.landmark}
                        className={fieldInputClass}
                      />
                    </div>

                    <div>
                      <label
                        htmlFor='addr-city'
                        className={`block text-xs font-semibold mb-1 ${cfg.mutedText}`}
                      >
                        City *
                      </label>
                      <DetailsInput
                        id='addr-city'
                        type='text'
                        autoComplete='address-level2'
                        required
                        maxLength={80}
                        value={address.city}
                        onChange={(e) =>
                          setAddress({...address, city: e.target.value})
                        }
                        placeholder={copy.city}
                        className={fieldInputClass}
                      />
                    </div>

                    <div>
                      <label
                        htmlFor='addr-state'
                        className={`block text-xs font-semibold mb-1 ${cfg.mutedText}`}
                      >
                        State *
                      </label>
                      <DetailsInput
                        id='addr-state'
                        type='text'
                        autoComplete='address-level1'
                        required
                        maxLength={80}
                        value={address.state}
                        onChange={(e) =>
                          setAddress({...address, state: e.target.value})
                        }
                        placeholder={copy.state}
                        className={fieldInputClass}
                      />
                    </div>

                    <div>
                      <label
                        htmlFor='addr-pin'
                        className={`block text-xs font-semibold mb-1 ${cfg.mutedText}`}
                      >
                        PIN Code *
                      </label>
                      <DetailsInput
                        id='addr-pin'
                        type='text'
                        inputMode='numeric'
                        autoComplete='postal-code'
                        required
                        maxLength={12}
                        value={address.postalCode}
                        onChange={(e) =>
                          setAddress({
                            ...address,
                            postalCode: e.target.value.replace(/\D/g, ""),
                          })
                        }
                        placeholder={copy.postalCode}
                        className={`${fieldInputClass} font-mono-tabular`}
                      />
                    </div>

                    <div>
                      <label
                        htmlFor='addr-phone'
                        className={`block text-xs font-semibold mb-1 ${cfg.mutedText}`}
                      >
                        Delivery Phone *
                      </label>
                      <DetailsInput
                        id='addr-phone'
                        type='tel'
                        inputMode='numeric'
                        autoComplete='tel'
                        required
                        maxLength={20}
                        value={address.phone}
                        onChange={(e) =>
                          setAddress({
                            ...address,
                            phone: e.target.value.replace(/\D/g, ""),
                          })
                        }
                        placeholder={copy.phone}
                        className={`${fieldInputClass} font-mono-tabular`}
                      />
                    </div>
                  </div>
                </div>

                <div className='space-y-2'>
                  <label
                    htmlFor='delivery-instructions'
                    className={`block text-sm font-semibold ${cfg.cardText}`}
                  >
                    Delivery instructions (optional)
                  </label>
                  <textarea
                    id='delivery-instructions'
                    rows={3}
                    maxLength={500}
                    value={address.deliveryInstructions || ""}
                    onChange={(e) =>
                      setAddress({
                        ...address,
                        deliveryInstructions: e.target.value,
                      })
                    }
                    placeholder={copy.note}
                    aria-invalid={Boolean(
                      fieldErrors["address.deliveryInstructions"],
                    )}
                    aria-describedby='delivery-instructions-help'
                    className={`w-full rounded-2xl border px-3.5 sm:px-4 py-3 text-base sm:text-sm focus:outline-none focus:ring-2 ${cfg.inputClass}`}
                  />
                  <p
                    id='delivery-instructions-help'
                    className={`text-xs leading-relaxed ${cfg.mutedText}`}
                  >
                    {fieldErrors["address.deliveryInstructions"] ||
                      "Optional arrival times, gate details, or drop-off instructions for your Secret Santa."}
                  </p>
                </div>

                <div className='space-y-2'>
                  <label
                    htmlFor='amazon-wishlist'
                    className={`block text-sm font-semibold ${cfg.cardText}`}
                  >
                    Wishlist link (optional)
                  </label>
                  <DetailsInput
                    id='amazon-wishlist'
                    type='url'
                    inputMode='url'
                    autoComplete='url'
                    maxLength={2048}
                    value={amazonWishlistUrl}
                    onChange={(e) => setAmazonWishlistUrl(e.target.value)}
                    placeholder={copy.wishlist}
                    aria-describedby='amazon-wishlist-help'
                    className={fieldInputClass}
                  />
                  <p
                    id='amazon-wishlist-help'
                    className='rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-amber-950 leading-snug'
                  >
                    Share your wishlist with your Secret Santa. Use a link
                    others can view, or leave this blank.
                  </p>
                </div>

                {/* Section 2: Hobbies & Gift Clues (3–5) */}
                <div className='space-y-3 pt-3 border-t border-black/10'>
                  <div className='flex items-start justify-between gap-3'>
                    <div className='min-w-0'>
                      <h2
                        className={`font-display text-lg sm:text-xl font-bold leading-tight ${cfg.cardText}`}
                      >
                        Pick 3–5 hobbies
                      </h2>
                      <p className={`text-xs mt-0.5 ${cfg.mutedText}`}>
                        Choose at least 3 interests; tap chips or add your own
                        (max 5 total)
                      </p>
                    </div>
                    <span
                      className={`shrink-0 whitespace-nowrap font-mono-tabular text-xs sm:text-sm font-bold px-2.5 py-1 rounded-full bg-black/5 ${
                        hobbies.length === 5 ? "text-rose-600" : cfg.cardText
                      }`}
                    >
                      {hobbies.length}/5 selected
                    </span>
                  </div>

                  {/* 6th Hobby Funny Warning Toast */}
                  <AnimatePresence>
                    {hobbyToast && (
                      <motion.div
                        initial={{opacity: 0, y: -6}}
                        animate={{opacity: 1, y: 0}}
                        exit={{opacity: 0, y: -6}}
                        className='rounded-2xl bg-amber-100 border border-amber-300 px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-amber-950 text-center'
                      >
                        {hobbyToast}
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Interactive Hobby Chips */}
                  <div className='flex flex-wrap gap-2'>
                    {HOBBY_OPTIONS.map((option) => {
                      const selected = hobbies.some(
                        (h) => h.toLowerCase() === option.label.toLowerCase(),
                      );
                      const reachedLimit = hobbies.length >= 5 && !selected;

                      return (
                        <motion.button
                          key={option.id}
                          type='button'
                          whileTap={{scale: 0.93}}
                          animate={
                            selected ? {scale: [1, 1.08, 1]} : {scale: 1}
                          }
                          transition={{duration: 0.22}}
                          onClick={() => toggleHobby(option.label)}
                          aria-pressed={selected}
                          className={`min-h-[40px] px-3 sm:px-3.5 py-1.5 rounded-full border text-[13px] sm:text-sm font-semibold inline-flex items-center gap-1.5 transition-all cursor-pointer ${
                            selected
                              ? cfg.chipSelectedClass
                              : reachedLimit
                                ? `${cfg.chipIdleClass} opacity-50`
                                : cfg.chipIdleClass
                          }`}
                        >
                          <span aria-hidden='true'>{option.emoji}</span>
                          <span>{option.label}</span>
                        </motion.button>
                      );
                    })}
                  </div>

                  {/* Custom-added hobbies */}
                  {customOnlyHobbies.length > 0 && (
                    <div className='flex flex-wrap gap-2 pt-1'>
                      {customOnlyHobbies.map((custom) => (
                        <button
                          key={custom}
                          type='button'
                          onClick={() => toggleHobby(custom)}
                          className={`min-h-[38px] px-3 sm:px-3.5 py-1 rounded-full border text-[13px] sm:text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer ${cfg.chipSelectedClass}`}
                        >
                          <span>✨ {custom}</span>
                          <X className='w-3.5 h-3.5' />
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Custom Hobby Input */}
                  <div className='flex items-start gap-2 pt-1'>
                    <DetailsInput
                      id='custom-hobby'
                      type='text'
                      maxLength={40}
                      value={customHobby}
                      onChange={(e) => setCustomHobby(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          addCustomHobby();
                        }
                      }}
                      placeholder={
                        hobbies.length >= 5
                          ? "5/5 clues picked — tap a chip to swap"
                          : copy.hobby
                      }
                      className={fieldInputClass}
                    />
                    <button
                      type='button'
                      onClick={addCustomHobby}
                      className={`shrink-0 min-h-[46px] px-4 py-2 rounded-2xl font-semibold text-sm inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${cfg.secondaryBtnClass}`}
                    >
                      <Plus className='w-4 h-4' />
                      Add
                    </button>
                  </div>
                </div>

                {formError && (
                  <div
                    role='alert'
                    data-submit-error
                    tabIndex={-1}
                    className='rounded-2xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-700 font-medium flex items-center gap-2'
                  >
                    <AlertCircle className='w-4 h-4 shrink-0' />
                    <span>{formError}</span>
                  </div>
                )}

                {/* Submit Button */}
                <div className='pt-2 text-center'>
                  <motion.button
                    type='submit'
                    whileHover={{scale: 1.02}}
                    whileTap={{scale: 0.97}}
                    disabled={saving}
                    className={`w-full sm:w-auto sm:min-w-[280px] min-h-[54px] sm:min-h-[56px] px-6 sm:px-8 py-3.5 rounded-full font-display text-lg sm:text-xl font-bold inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-70 ${cfg.primaryBtnClass}`}
                  >
                    {saving ? "Saving to Santa’s list..." : copy.continue}
                    {!saving && <ArrowRight className='w-5 h-5' />}
                  </motion.button>
                </div>
              </form>
            </ErrorContext.Provider>
          </div>
        </div>
      </motion.section>
    </>
  );
};
