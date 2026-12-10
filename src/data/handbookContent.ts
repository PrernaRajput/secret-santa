import {ThemeId} from "../types/secretSanta";

export interface HandbookThemeMeta {
  tabLabel: string;
  heroTitle: string;
  heroSubtitle: string;
  searchPlaceholder: string;
  footerSignoff: string;
}

export const HANDBOOK_THEME_META: Record<ThemeId, HandbookThemeMeta> = {
  santa: {
    tabLabel: "Santa's Handbook",
    heroTitle: "Santa's Handbook",
    heroSubtitle:
      "Welcome to your Christmas headquarters! Everything you need to know—from invitations and gift clues to Santa’s Workshop, reveals, and troubleshooting.",
    searchPlaceholder:
      "Search Santa’s Handbook (e.g. wishlist, Advent, tracking, recovery, allergies)…",
    footerSignoff:
      "Enjoy the mystery, keep your clues thoughtful, and give your Santa enough information to make the surprise special. 🎁",
  },
  chocolate: {
    tabLabel: "The Sweet Guide 🍬",
    heroTitle: "The Sweet Guide 🍬",
    heroSubtitle:
      "Every festive step unwrapped like a golden truffle—how invitations, gift clues, sleigh deliveries, and Workshop treats work from start to finish.",
    searchPlaceholder:
      "Search The Sweet Guide (e.g. wishlist, Advent, cocoa delivery, recovery)…",
    footerSignoff:
      "Keep the mystery sweet, leave thoughtful clues, and help your Santa craft a truly delicious surprise. 🎁",
  },
  funny: {
    tabLabel: "Wait, How Does This Work?! 🤨",
    heroTitle: "Wait, How Does This Work?! 🤨",
    heroSubtitle:
      "No tension, full clarity! Here is the complete play-by-play of how invites, secret missions, Workshop games, reveals, and fixes actually work.",
    searchPlaceholder:
      "Search anything confusing (e.g. wishlist, locked card, tracking, recovery)…",
    footerSignoff:
      "Enjoy the full Secret Santa drama, drop solid gift clues, and let the dhamaka surprise unfold. 🎁",
  },
};

export type HandbookSectionId =
  | "quick-start"
  | "invitations-groups"
  | "themes-avatars-sound"
  | "details-preferences"
  | "home-reveals"
  | "workshop"
  | "organiser"
  | "administrator"
  | "privacy"
  | "troubleshooting"
  | "glossary";

export type HandbookBlock =
  | {
      type: "paragraph";
      text: string;
    }
  | {
      type: "callout";
      tone: "info" | "warning" | "tip";
      title?: string;
      text: string;
    }
  | {
      type: "steps";
      items: string[];
    }
  | {
      type: "bullets";
      items: Array<{lead?: string; text: string}>;
    }
  | {
      type: "table";
      headers: string[];
      rows: string[][];
    };

export interface HandbookSubsection {
  id: string;
  title: string;
  tag?: string;
  blocks: HandbookBlock[];
}

export interface HandbookSection {
  id: HandbookSectionId;
  shortTitle: string;
  title: string;
  summary: string;
  audience: "everyone" | "organiser" | "admin";
  introBlocks?: HandbookBlock[];
  subsections: HandbookSubsection[];
}

export const HANDBOOK_INTRO_NOTE =
  "Features and deadlines depend on your group’s settings. A locked feature is not necessarily an error: its card explains whether you need to finish registration, wait for matching or reveal time, or complete another step first. Organiser and administrator controls are available only to authorised accounts.";

export const HANDBOOK_SECTIONS: HandbookSection[] = [
  {
    id: "quick-start",
    shortTitle: "Quick Start",
    title: "Quick Start",
    summary:
      "Nine simple steps from unwrapping your invite to sending a thank-you card.",
    audience: "everyone",
    introBlocks: [
      {
        type: "steps",
        items: [
          "Open the invitation your organiser shared and choose Unwrap my invitation.",
          "Follow the participation prompts to join the celebration.",
          "Choose an avatar and select Save avatar.",
          "Complete Your Details, including your delivery address, phone number, and gift clues. Add a wishlist link and delivery instructions if useful.",
          "Submit your details and wait for the portal to confirm that they were saved.",
          "Check the Home screen for deadlines and your group’s spending guide.",
          "Once matching and the recipient reveal are ready, reveal the person you will buy a gift for.",
          "Use the Workshop to ask anonymous questions, update your outgoing gift, and track your incoming surprise.",
          "Confirm receipt when your own gift arrives, then send your Santa an animated thank-you card.",
        ],
      },
      {
        type: "callout",
        tone: "tip",
        title: "Two Separate Roles",
        text: "You have two separate roles: you are someone’s Santa (your outgoing gift mission), and someone else is your Santa (your incoming surprise). These are two different gift journeys and conversations.",
      },
    ],
    subsections: [],
  },
  {
    id: "invitations-groups",
    shortTitle: "Invites & Groups",
    title: "Invitations, Returning Visits & Groups",
    summary:
      "Joining with links, coming back on another device, session recovery, and switching groups.",
    audience: "everyone",
    subsections: [
      {
        id: "joining-invitation",
        title: "Joining through an invitation",
        blocks: [
          {
            type: "paragraph",
            text: "Open the complete invitation link, including everything after the address. Group invitations and personal invitations can behave differently: a group invitation welcomes participants into a group, while a personal link can also provide access to a particular participant’s session.",
          },
          {
            type: "paragraph",
            text: "Follow any approval or registration instructions shown. If registration is closed, the invitation has expired, or access is unavailable, contact the organiser rather than creating repeated registrations.",
          },
        ],
      },
      {
        id: "returning-registration",
        title: "Returning to your registration",
        blocks: [
          {
            type: "paragraph",
            text: "Use your original personal invitation or recovery link when returning, especially on another browser or device. Keep personal links private: another person with your link may be able to access your participant session.",
          },
          {
            type: "paragraph",
            text: "If the portal recognises you, continue with the existing registration. Check that the displayed participant and group are yours before making changes.",
          },
        ],
      },
      {
        id: "recovering-access",
        title: "Recovering access",
        blocks: [
          {
            type: "steps",
            items: [
              "Open the session recovery option when offered.",
              "Enter the name you registered with.",
              "Add a short explanation of the problem and submit the request.",
              "Wait for your organiser or administrator to review it and provide the appropriate replacement access.",
            ],
          },
          {
            type: "callout",
            tone: "warning",
            text: "Submitting a request does not immediately restore access. Avoid including passwords, full delivery addresses, or other unnecessary personal information in the explanation.",
          },
        ],
      },
      {
        id: "my-christmas-groups",
        title: "My Christmas Groups",
        blocks: [
          {
            type: "paragraph",
            text: "Open My Christmas Groups to see the groups associated with your current access and switch between them. Each group has its own participants, rules, dates, budget, and progress. Check the selected group before sending messages or changing a gift status.",
          },
        ],
      },
    ],
  },
  {
    id: "themes-avatars-sound",
    shortTitle: "Themes & Sound",
    title: "Themes, Avatars & Sound",
    summary:
      "Switching looks, picking from 60 avatars, and controlling music and sound effects.",
    audience: "everyone",
    subsections: [
      {
        id: "choose-theme",
        title: "Choose your theme",
        blocks: [
          {
            type: "paragraph",
            text: "Use the theme selector to switch between the Santa/snowy, Chocolate, and Funny styles. Colours, illustrations, wording, and delivery-note presentation adapt to the selected theme. Your gifting assignment does not change when you change the appearance.",
          },
        ],
      },
      {
        id: "choose-avatar",
        title: "Choose your avatar",
        blocks: [
          {
            type: "steps",
            items: [
              "Open the avatar selection screen during registration.",
              "Browse All, Female, Male, or Mystical. The catalogue contains 60 characters across the three categories.",
              "Select a character. The highlighted card and selected-character preview show your choice.",
              "Select Save avatar to continue.",
            ],
          },
          {
            type: "paragraph",
            text: "The categories help you browse; choose the character you like. On smaller screens, scroll the avatar grid to see more choices.",
          },
        ],
      },
      {
        id: "music-sound",
        title: "Music and sound effects",
        blocks: [
          {
            type: "paragraph",
            text: "Use the sound control to mute or enable portal audio. The opening loader also offers a music control. Browsers may require a tap or click before audio can play, so select Play if the music does not begin automatically.",
          },
          {
            type: "paragraph",
            text: "The snow globe has its own music interaction. Global mute still takes precedence over feature sounds.",
          },
        ],
      },
    ],
  },
  {
    id: "details-preferences",
    shortTitle: "Details & Clues",
    title: "Your Details & Gift Preferences",
    summary:
      "Delivery form fields, shareable wishlists, validation errors, and gift-safety opt-ins.",
    audience: "everyone",
    subsections: [
      {
        id: "delivery-profile",
        title: "Complete your delivery profile",
        blocks: [
          {
            type: "paragraph",
            text: "The Your Details heading stays visible while you scroll the form. Complete the fields below, then use the submit button at the bottom; its wording changes with the theme.",
          },
          {
            type: "table",
            headers: ["Field", "What to enter", "Required?"],
            rows: [
              ["Name", "The name Santa should use for you.", "Yes"],
              [
                "Address line 1",
                "House/flat number, building, and street information needed for delivery.",
                "Yes",
              ],
              ["Address line 2", "Additional area or building details.", "No"],
              [
                "Landmark",
                "A nearby location that helps identify the address.",
                "No",
              ],
              ["City and state", "The delivery city and state.", "Yes"],
              [
                "Postal/PIN code",
                "Your valid delivery postal code, using digits only.",
                "Yes",
              ],
              [
                "Phone",
                "A reachable delivery phone number, using digits only.",
                "Yes",
              ],
              [
                "Delivery instructions",
                "Useful directions, such as which gate or reception desk to use.",
                "No",
              ],
              [
                "Wishlist link",
                "A wishlist link that your Santa can open.",
                "No",
              ],
              [
                "Gift clues/interests",
                "Choose between three and five interests; add a custom clue if needed.",
                "Yes",
              ],
            ],
          },
          {
            type: "callout",
            tone: "info",
            text: "Enter accurate contact information even though messages inside the anonymous mailbox block phone numbers and email addresses. Delivery details and anonymous chat serve different purposes.",
          },
        ],
      },
      {
        id: "add-wishlist",
        title: "Add a wishlist",
        blocks: [
          {
            type: "steps",
            items: [
              "Create or open your wishlist on the shopping service.",
              "Choose sharing settings that let another person view it.",
              "Copy the shareable link into the wishlist field.",
              "Check the link in a private browser window to confirm it opens without your account.",
            ],
          },
          {
            type: "paragraph",
            text: "The link is optional. Leave it blank if you prefer your Santa to use your gift clues. Avoid pasting an account-management or checkout URL.",
          },
        ],
      },
      {
        id: "validation-errors",
        title: "Fix validation errors",
        blocks: [
          {
            type: "paragraph",
            text: "If submission finds a problem, an inline message appears beside the affected field and the form moves to the first error. Correct that field, review any remaining messages, and submit again. Wait for confirmation before leaving the screen.",
          },
        ],
      },
      {
        id: "things-to-avoid",
        title: "Things Santa Should Avoid",
        blocks: [
          {
            type: "paragraph",
            text: "Open this feature in the Workshop to share optional gift-safety preferences, including dislikes, items you already own, and other helpful notes.",
          },
          {
            type: "steps",
            items: [
              "Review the available preference categories.",
              "Add only the information you want to share.",
              "Read the sharing controls and enable the relevant consent options.",
              "Save your preferences and check the confirmation.",
            ],
          },
          {
            type: "callout",
            tone: "warning",
            title: "Explicit Opt-In for Dietary & Allergy Notes",
            text: "Dietary/allergy notes have an explicit sharing opt-in. Entering a note alone does not mean you have agreed to show it to your Santa. Review the checkbox before saving. Editing may be limited by the group’s preference cutoff.",
          },
        ],
      },
    ],
  },
  {
    id: "home-reveals",
    shortTitle: "Home & Reveals",
    title: "Home, Countdowns & Reveals",
    summary:
      "Event milestones, revealing your giftee, and how live gift tracking separates incoming vs outgoing.",
    audience: "everyone",
    subsections: [
      {
        id: "understand-dates",
        title: "Understand the dates",
        blocks: [
          {
            type: "paragraph",
            text: "The Home screen shows the relevant countdowns and event state. These milestones have different meanings:",
          },
          {
            type: "table",
            headers: ["Milestone", "What it means"],
            rows: [
              [
                "Registration deadline",
                "The last opportunity to join or complete registration under the group’s rules.",
              ],
              ["Matching", "The organiser assigns each Santa a recipient."],
              [
                "Recipient reveal",
                "You can discover the person you are buying for.",
              ],
              [
                "Gift deadline",
                "The group’s target date for the gift exchange or delivery.",
              ],
              [
                "Santa identity reveal",
                "You can discover who was buying for you.",
              ],
            ],
          },
          {
            type: "paragraph",
            text: "Reaching a scheduled time does not replace matching: assignments must also exist. Follow the portal’s displayed availability and the organiser’s announcements.",
          },
        ],
      },
      {
        id: "reveal-giftee",
        title: "Reveal your giftee",
        blocks: [
          {
            type: "paragraph",
            text: "When your recipient reveal is available, use the scratch/reveal interaction and follow its prompts. If a direct reveal control is offered, you can use it instead of the gesture.",
          },
          {
            type: "paragraph",
            text: "Review your giftee’s name, delivery details, interests, wishlist, and any preferences they have chosen to share. Use the spending guide for your group; do not assume every group uses the same amount.",
          },
          {
            type: "paragraph",
            text: "Keep your assignment secret until the event permits identity sharing. You can ask questions without revealing yourself through Message Your Giftee.",
          },
        ],
      },
      {
        id: "live-gift-tracking",
        title: "Live Gift Tracking overview",
        blocks: [
          {
            type: "paragraph",
            text: "The overview separates Incoming Surprise from Outgoing Gift Mission:",
          },
          {
            type: "bullets",
            items: [
              {
                lead: "Incoming Surprise",
                text: "Shows the progress recorded by your Santa for the gift coming to you. Use Track & Confirm Gift here.",
              },
              {
                lead: "Outgoing Gift Mission",
                text: "Shows the progress you recorded for the gift you are sending. Use Update Sleigh Status here.",
              },
            ],
          },
          {
            type: "callout",
            tone: "info",
            text: "These statuses should not be expected to match each other. Tracking is based on participants’ updates—not an automatic courier-location feed. A sender marking a gift delivered and a recipient confirming receipt are separate actions.",
          },
        ],
      },
    ],
  },
  {
    id: "workshop",
    shortTitle: "Workshop",
    title: "Santa’s Workshop",
    summary:
      "Mailboxes, sleigh tracking, thank-you cards, detective guesses, Advent, wheel, elf hunt, gingerbread, and snow globe.",
    audience: "everyone",
    introBlocks: [
      {
        type: "paragraph",
        text: "The Workshop groups its features into Incoming Magic, Secret Mission, and Daily Games. Select a tab, then open a feature card. A card may be disabled because the organiser paused it or because its prerequisites are not yet complete.",
      },
    ],
    subsections: [
      {
        id: "anonymous-mailbox",
        title: "Anonymous mailbox",
        tag: "Messaging",
        blocks: [
          {
            type: "table",
            headers: ["Mailbox", "Who you are talking to", "Typical use"],
            rows: [
              [
                "Message Your Giftee",
                "The person you are buying for.",
                "Ask about preferences or give a delivery hint.",
              ],
              [
                "Letters From Your Santa",
                "The person buying for you.",
                "Answer questions and help them choose your surprise.",
              ],
            ],
          },
          {
            type: "steps",
            items: [
              "Open the correct mailbox.",
              "Read the conversation and check whether messaging is currently open.",
              "Type a message, or use a suggested question as a starting point.",
              "Keep it within the 500-character limit and select the send control.",
              "Check that the message appears in the conversation.",
            ],
          },
          {
            type: "callout",
            tone: "warning",
            text: "Phone numbers and email addresses are blocked in anonymous messages. Avoid sharing identifying clues if you want to preserve the surprise. Use Report on an inappropriate received message so it can be reviewed.",
          },
        ],
      },
      {
        id: "sleigh-tracker",
        title: "Santa’s Sleigh Tracker — your outgoing gift",
        tag: "Secret Mission",
        blocks: [
          {
            type: "paragraph",
            text: "Open Santa’s Sleigh Tracker when you want to update the present you are sending.",
          },
          {
            type: "table",
            headers: ["Stage", "When to use it"],
            rows: [
              ["Preparing Gift", "You are planning and reviewing gift clues."],
              ["Gift Ordered", "You have bought or ordered the gift."],
              ["Gift Wrapped", "The gift is wrapped and ready."],
              [
                "Out for Delivery",
                "The gift has been dispatched or is on its way.",
              ],
              [
                "Delivered",
                "Delivery has taken place according to the information you have.",
              ],
            ],
          },
          {
            type: "paragraph",
            text: "Select the appropriate stage and save the update. Add a short recipient-visible delivery note if helpful. That note appears as a golden scroll in the Santa theme, a handwritten-style postcard in Chocolate, or a speech bubble in Funny.",
          },
          {
            type: "callout",
            tone: "info",
            title: "Private Courier Tracking Vault",
            text: "Stores your courier/store, order or tracking reference, and private reminder separately. Use Save Privately for those fields. They are not the note shown to your giftee, and saving them does not automatically update the delivery stage.",
          },
        ],
      },
      {
        id: "track-confirm-gift",
        title: "Track & Confirm My Gift — your incoming gift",
        tag: "Incoming Magic",
        blocks: [
          {
            type: "steps",
            items: [
              "Open Track & Confirm My Gift.",
              "Review your Santa’s latest stage and delivery note.",
              "When you physically receive the gift, use the receipt-confirmation control.",
              "Wait for confirmation; the thank-you feature can then unlock.",
            ],
          },
          {
            type: "callout",
            tone: "warning",
            text: "If the parcel is missing or there is another delivery problem, choose Report a delivery problem, explain what happened, and submit it for the organiser to review. Do not confirm receipt just because the status says Delivered.",
          },
        ],
      },
      {
        id: "thank-you-cards",
        title: "Animated thank-you cards",
        tag: "Incoming Magic",
        blocks: [
          {
            type: "steps",
            items: [
              "Open Send Animated Thank-You (available after confirming receipt).",
              "Choose a card template and review its animated preview.",
              "Write a message of up to 300 characters.",
              "Send the card and check the confirmation.",
            ],
          },
          {
            type: "paragraph",
            text: "Your Santa can open Thank-You From Giftee to view the card addressed to them. A thank-you card does not itself change the scheduled identity-reveal time.",
          },
        ],
      },
      {
        id: "guess-your-santa",
        title: "Guess Your Santa",
        tag: "Incoming Magic",
        blocks: [
          {
            type: "paragraph",
            text: "Open the detective game, review the available participant choices, and submit your best guess. The standard fallback allowance is one guess, but an organiser can configure a different limit. Check the remaining allowance before submitting.",
          },
          {
            type: "paragraph",
            text: "You cannot select yourself. Whether repeat guesses are allowed depends on event settings. The playful response to a guess is not an early confirmation that it was correct. Return when results or the Santa identity reveal become available.",
          },
          {
            type: "paragraph",
            text: "If the portal awards a special detective reward, follow the claim or reveal prompt shown. Special rewards are conditional, not guaranteed for every guess.",
          },
        ],
      },
      {
        id: "daily-advent",
        title: "Daily Advent Surprises",
        tag: "Daily Games",
        blocks: [
          {
            type: "paragraph",
            text: "The calendar contains 25 doors with jokes, trivia, fortunes, challenges, animations, and collectibles.",
          },
          {
            type: "steps",
            items: [
              "Open Daily Advent Surprises.",
              "Look for a door marked available.",
              "Select it to open the surprise and save that day’s progress.",
              "Revisit opened doors to read their surprises again.",
              "Look for awarded ornaments in the snow globe’s collection.",
            ],
          },
          {
            type: "paragraph",
            text: "Doors unlock in 24-hour intervals from the event’s configured Advent start time. Door 1 does not necessarily open on December 1.",
          },
          {
            type: "bullets",
            items: [
              {
                lead: "Locked",
                text: "Its opening time has not arrived, or the feature is unavailable.",
              },
              {lead: "Available", text: "You can open it now."},
              {
                lead: "Opened",
                text: "You have already collected it and can revisit it.",
              },
              {
                lead: "Missed",
                text: "Its opening window passed while catch-up was disabled.",
              },
            ],
          },
          {
            type: "paragraph",
            text: "When the organiser enables catch-up, earlier unopened doors can remain available. Future doors still stay locked. Resetting calendar progress does not change the calendar’s start date.",
          },
        ],
      },
      {
        id: "santas-wheel",
        title: "Spin Santa’s Wheel",
        tag: "Daily Games",
        blocks: [
          {
            type: "paragraph",
            text: "Open the wheel and use your available daily spin. Wait for the animation and result to finish. Results can include a joke, fortune, challenge, title, badge, or ornament.",
          },
          {
            type: "paragraph",
            text: "The daily allowance follows the event’s day/timezone rules. Return after the next allowance becomes available. These are playful digital results, not promises of physical gifts or cash prizes.",
          },
        ],
      },
      {
        id: "naughty-or-nice",
        title: "Naughty or Nice Meter",
        tag: "Daily Games",
        blocks: [
          {
            type: "paragraph",
            text: "Answer the five festive questions, submit the quiz, and read your saved verdict. The result is for entertainment. A retake is available only if the organiser enables it; otherwise, revisit your existing result.",
          },
        ],
      },
      {
        id: "hidden-elf",
        title: "Find the Hidden Elf",
        tag: "Daily Games",
        blocks: [
          {
            type: "paragraph",
            text: "Open the challenge for a hint, then explore the Workshop’s hiding spots. When you spot the elf, select it and follow the reward prompt. The hiding spot and daily opportunity change over time. Collected ornament rewards can be used in the snow globe.",
          },
        ],
      },
      {
        id: "gingerbread-studio",
        title: "Gingerbread Studio",
        tag: "Daily Games",
        blocks: [
          {
            type: "steps",
            items: [
              "Choose a cookie shape, such as a gingerbread person, tree, star, or reindeer.",
              "Choose an icing colour.",
              "Add decorations or stickers from the available tools.",
              "Select and position decorations; use the editing controls to adjust them.",
              "Select Bake & Save Cookie and wait for confirmation.",
            ],
          },
          {
            type: "paragraph",
            text: "Your saved cookie can appear in the Workshop. Save before leaving if you want to keep your latest edits.",
          },
        ],
      },
      {
        id: "snow-globe",
        title: "Magical Snow Globe",
        tag: "Daily Games",
        blocks: [
          {
            type: "paragraph",
            text: "Open the globe to decorate a festive scene and view its countdown.",
          },
          {
            type: "steps",
            items: [
              "Choose an available ornament from your collection.",
              "Place or reposition it inside the globe by dragging it.",
              "Use the available remove, shuffle, or clear controls to change the arrangement.",
              "Layout changes are saved as you make them. Check for a save error before leaving.",
              "Try the shake interaction and enable globe music if desired.",
            ],
          },
          {
            type: "paragraph",
            text: "Advent, wheel, and elf rewards can expand the ornament collection. If your device asks for motion permission, it is for the shake interaction. Follow the on-screen controls if motion input is unavailable.",
          },
          {
            type: "callout",
            tone: "info",
            text: "The globe’s reveal interaction becomes available only when the event permits it; decorating or shaking it does not unlock an assignment early.",
          },
        ],
      },
    ],
  },
  {
    id: "organiser",
    shortTitle: "Organiser",
    title: "Organiser Guide (Head Elf)",
    summary:
      "Creating groups, managing invites and readiness, running matching, and toggling Workshop games.",
    audience: "organiser",
    introBlocks: [
      {
        type: "callout",
        tone: "info",
        text: "This section is for authorised Head Elf/organiser accounts. Sign in through the organiser entry point using your approved account. Select the correct group before making changes.",
      },
    ],
    subsections: [
      {
        id: "create-group",
        title: "Create a group",
        blocks: [
          {
            type: "steps",
            items: [
              "Identity: enter the group information and choose its theme.",
              "Budget & Dates: set the spending guide, currency, timezone, and event dates.",
              "Rules & Games: review participation rules and select the activities you want to enable.",
            ],
          },
          {
            type: "paragraph",
            text: "Create the group, then review its details in My Groups before sharing invitations.",
          },
        ],
      },
      {
        id: "invite-manage-participants",
        title: "Invite and manage participants",
        blocks: [
          {
            type: "paragraph",
            text: "Use Invites to share the group invitation or create personal invitations. Share personal access links only with their intended recipient. Review join requests where approval is required.",
          },
          {
            type: "paragraph",
            text: "Use Participants to review membership and readiness. The readiness checklist highlights incomplete profiles and missing addresses. Resolve these before matching. Where permitted, remove an incorrect registration before matching; changes after matching can affect existing assignments.",
          },
        ],
      },
      {
        id: "budget-rules-schedule",
        title: "Budget, rules, and reveal schedule",
        blocks: [
          {
            type: "paragraph",
            text: "Use Budget & Rules to set the spending expectations and participation rules. Use Reveal Schedule to review the timezone, registration timing, matching schedule, recipient reveal, gift deadline, and identity reveal.",
          },
          {
            type: "paragraph",
            text: "Save changes and communicate meaningful deadline changes through Announcements. Setting a scheduled date is not a substitute for checking that matching has actually completed.",
          },
        ],
      },
      {
        id: "run-matching",
        title: "Run matching",
        blocks: [
          {
            type: "steps",
            items: [
              "Select the group and open Matching.",
              "Review the readiness checklist; at least two joined participants are needed.",
              "Resolve missing information and review any configured exclusions.",
              "Select Run Secret Santa Matching.",
              "Wait for the completion confirmation and verify the group’s matched state.",
            ],
          },
          {
            type: "callout",
            tone: "warning",
            text: "Exclusions must still allow a valid assignment. Do not repeatedly run matching to troubleshoot a reveal countdown. Rolling back a matched group requires the appropriate administrator authority.",
          },
        ],
      },
      {
        id: "announcements-recovery-delivery",
        title: "Announcements, recovery, and delivery support",
        blocks: [
          {
            type: "bullets",
            items: [
              {
                lead: "Announcements",
                text: "Enter a title and message, then publish the update for your group.",
              },
              {
                lead: "Recovery",
                text: "Review access requests, verify the participant, and use the supported recovery flow to issue replacement access.",
              },
              {
                lead: "Delivery overview",
                text: "Review readiness, dispatch, and receipt information to identify participants who need help.",
              },
              {
                lead: "Activity Logs",
                text: "Review recorded group actions when investigating a change.",
              },
            ],
          },
        ],
      },
      {
        id: "enable-pause-games",
        title: "Enable or pause games",
        blocks: [
          {
            type: "paragraph",
            text: "Open Games to manage the available mailbox, detective game, Advent, wheel, elf challenge, quiz, gingerbread, delivery, thank-you, and snow-globe settings. Pausing a feature affects availability; it is not the same as clearing saved progress.",
          },
          {
            type: "paragraph",
            text: "The settings also include a Gingerbread Studio & Showdown option. Follow the participant tools actually available in your portal; a configuration label alone does not provide a separate voting or competition-entry screen.",
          },
        ],
      },
    ],
  },
  {
    id: "administrator",
    shortTitle: "Admin",
    title: "Administrator Guide",
    summary:
      "Platform controls, event configuration, co-admins, and safe feature progress resets.",
    audience: "admin",
    introBlocks: [
      {
        type: "callout",
        tone: "info",
        text: "This section is for authorised administrators. Available tabs and actions depend on account permissions.",
      },
    ],
    subsections: [
      {
        id: "platform-management",
        title: "Platform management",
        blocks: [
          {
            type: "table",
            headers: ["Area", "How to use it"],
            rows: [
              [
                "Overview",
                "Review platform-level information before investigating a group.",
              ],
              [
                "All Groups",
                "Locate the relevant group and inspect its state.",
              ],
              [
                "Users & Roles",
                "Review accounts and assign only the access their responsibilities require.",
              ],
              [
                "Organiser Access",
                "Review organiser access through the available approval controls.",
              ],
              [
                "System Settings",
                "Manage platform-wide settings within your permissions.",
              ],
              ["Audit Logs", "Review recorded administrative actions."],
            ],
          },
        ],
      },
      {
        id: "event-controls",
        title: "Event controls",
        blocks: [
          {
            type: "table",
            headers: ["Area", "How to use it"],
            rows: [
              [
                "Timers & Event",
                "Save event settings and review registration and reveal timings.",
              ],
              [
                "Budget & Workshop",
                "Set the spending guide, feature switches, activity windows, Advent catch-up, quiz retakes, and guessing limits.",
              ],
              ["Invitations", "Create and manage event invitations."],
              [
                "Participants",
                "Review participant records and available management actions.",
              ],
              [
                "Recovery & Delivery",
                "Review recovery requests and delivery issues, then use the supported resolution controls.",
              ],
              ["Co-Admins", "Manage authorised co-administrator access."],
              [
                "Resets",
                "Reset selected feature progress for testing or an authorised correction.",
              ],
            ],
          },
        ],
      },
      {
        id: "reset-feature-progress",
        title: "Reset feature progress carefully",
        blocks: [
          {
            type: "steps",
            items: [
              "Open Resets and confirm the selected event.",
              "Choose the scope offered by the panel, such as a participant or the event.",
              "Select the specific feature data to reset.",
              "Read the affected-data summary and confirmation before proceeding.",
              "After completion, revisit the affected participant feature to check its state.",
            ],
          },
          {
            type: "paragraph",
            text: "Reset targets include Advent progress, wheel activity, hidden-elf discoveries, quiz results, gingerbread designs, snow-globe state, guesses/rewards, gift preferences, mailbox data, delivery data, and thank-you cards.",
          },
          {
            type: "callout",
            tone: "warning",
            text: "A feature reset can remove saved data. It is different from pausing a feature, changing its schedule, or resetting participant matching. For example, clearing Advent openings does not make future doors available; the event schedule still controls them.",
          },
        ],
      },
    ],
  },
  {
    id: "privacy",
    shortTitle: "Privacy",
    title: "Privacy & Sharing",
    summary:
      "What your Santa sees, what stays private, and how anonymity works.",
    audience: "everyone",
    introBlocks: [
      {
        type: "table",
        headers: ["Information", "Participant-facing sharing behaviour"],
        rows: [
          [
            "Delivery profile and gift clues",
            "Used to help your assigned Santa fulfil the gifting mission when access is available.",
          ],
          [
            "Wishlist link",
            "Shared to help your Santa choose a gift; check the external list’s own visibility settings.",
          ],
          [
            "Dislikes and sensitive preferences",
            "Follow the preference section’s sharing and opt-in controls.",
          ],
          [
            "Dietary/allergy notes",
            "Require explicit opt-in to share with your Santa.",
          ],
          [
            "Anonymous mailbox",
            "Routes between the relevant Santa and giftee without displaying the Santa’s identity early.",
          ],
          ["Delivery note", "Visible to the gift recipient."],
          [
            "Private courier reference",
            "Kept separate from recipient-visible delivery information.",
          ],
          [
            "Personal invitation/recovery link",
            "Provides access; keep it private.",
          ],
        ],
      },
      {
        type: "callout",
        tone: "info",
        text: "Anonymity protects the gifting surprise. It is not a promise that reported messages or operational records are hidden from authorised moderation and support processes. Share only what the exchange needs.",
      },
    ],
    subsections: [],
  },
  {
    id: "troubleshooting",
    shortTitle: "Troubleshooting",
    title: "Troubleshooting",
    summary:
      "Quick fixes for locked cards, wishlists, delivery mismatches, Advent doors, audio, and access.",
    audience: "everyone",
    introBlocks: [
      {
        type: "table",
        headers: ["What you see", "What to do"],
        rows: [
          [
            "A required-field error",
            "Read the inline message, correct the field, and submit again. The details form moves to the first invalid field.",
          ],
          [
            "Letters cannot be entered in phone/PIN",
            "These fields intentionally accept digits only.",
          ],
          [
            "A wishlist cannot be opened",
            "Replace it with a viewable share link and test it outside your signed-in shopping account.",
          ],
          [
            "A locked Workshop card",
            "Read the card’s reason; check matching, reveal time, feature availability, or receipt confirmation as applicable.",
          ],
          [
            "Recipient reveal is unavailable after the countdown",
            "Ask the organiser to verify completed matching and the group’s reveal settings.",
          ],
          [
            "Gift tracking seems wrong",
            "Check whether you are viewing incoming or outgoing. Confirm that the sender saved the stage. Use the retry/refresh control if a sync error appears.",
          ],
          [
            "A gift says Delivered but has not arrived",
            "Do not confirm receipt. Check likely delivery locations and submit a delivery problem report.",
          ],
          [
            "A mailbox message is rejected",
            "Remove phone numbers/email addresses and check the character limit and messaging window.",
          ],
          [
            "A thank-you card is locked",
            "Confirm actual gift receipt first and check whether the feature is enabled.",
          ],
          [
            "An Advent door says Missed",
            "Its window passed with catch-up disabled. Ask the organiser about catch-up settings.",
          ],
          [
            "Reset Advent progress still shows locked doors",
            "Resetting progress does not change the opening schedule.",
          ],
          [
            "The wheel or elf challenge is unavailable again today",
            "Your daily opportunity may already be used. Check the displayed availability and event timezone.",
          ],
          [
            "Music does not start",
            "Enable sound, press Play, and interact with the page; browser autoplay restrictions may apply.",
          ],
          [
            "A panel has more content on mobile",
            "Scroll inside the form, grid, or Workshop panel to reach the remaining content.",
          ],
          [
            "You see preview/local-mode information",
            "Treat it as a demonstration, not confirmation of a live participant update. Use your actual group invitation for the exchange.",
          ],
          [
            "You lost access or changed devices",
            "Use your original personal link or submit a recovery request.",
          ],
          [
            "An organiser/admin control is missing",
            "Check the signed-in account and selected group; permissions determine which controls are available.",
          ],
        ],
      },
      {
        type: "callout",
        tone: "tip",
        text: "For unresolved issues, contact your organiser with the group name, feature name, and a short description of what happened. Do not post your personal access link publicly.",
      },
    ],
    subsections: [],
  },
  {
    id: "glossary",
    shortTitle: "Glossary",
    title: "Glossary",
    summary: "Quick definitions of Secret Santa Portal terms.",
    audience: "everyone",
    introBlocks: [
      {
        type: "table",
        headers: ["Term", "Meaning"],
        rows: [
          ["Your Santa", "The person buying a gift for you."],
          ["Giftee / recipient", "The person you are buying for."],
          ["Incoming", "The gift, messages, and updates coming to you."],
          [
            "Outgoing / secret mission",
            "The gift and messages you send to your assigned recipient.",
          ],
          ["Matching", "Assigning each participant a gifting recipient."],
          ["Recipient reveal", "Showing you whom you will buy for."],
          ["Identity reveal", "Showing who bought for you."],
          [
            "Receipt confirmation",
            "Your acknowledgement that you actually received the gift.",
          ],
          [
            "Collectible",
            "A digital reward, such as an ornament, badge, or title.",
          ],
          ["Head Elf", "An authorised group organiser."],
        ],
      },
    ],
    subsections: [],
  },
];
