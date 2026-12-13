import type { FulfillmentPlan, WishProfile } from "@/types/wish";

export interface WishPreset {
  id: string;
  badge: "PINNED" | "SAMPLE";
  cardColor: "white" | "yellow" | "teal" | "purple";
  tagSummary: string;
  profile: WishProfile;
  plan: FulfillmentPlan;
}

export const MAYA_PLAN: FulfillmentPlan = {
  wish_id: "wish_maya_starlight",
  overall_status: "PENDING",
  profile: {
    wish_id: "wish_maya_starlight",
    child_alias: "Maya Starlight",
    age: 8,
    wish_prompt:
      "I want to be an astronaut for a day and look at Earth from a giant space window, then send a message to the stars.",
    medical_allergy_notes:
      "In maintenance therapy for pediatric leukemia; immunocompromised; prefers outdoor/low-crowd windows. Fatigue.",
    mobility_notes: "Walks independently; may need a stroller for longer museum days.",
    constraint_tags: [
      "immunocompromised",
      "low_crowd",
      "fatigue_90m",
      "stroller_needed",
      "step_free",
    ],
  },
  extracted_constraints: [
    "Immunocompromised requiring strict hand-hygiene plan",
    "Prefers outdoor or low-crowd window views",
    "Fatigue after approximately 90 minutes of activity",
    "Needs access to a quiet rest space",
  ],
  safety_flags: [
    {
      id: "flag_1",
      description: "Requires medical clearance for any simulated public or indoor exposure",
      acknowledged: false,
    },
    {
      id: "flag_2",
      description:
        "Coordinator must approve full, hand-hygiene and rest-space plan before scheduling",
      acknowledged: false,
    },
    {
      id: "flag_3",
      description: "Fatigue monitoring and immediate activity pause protocol required",
      acknowledged: false,
    },
  ],
  steps: [
    {
      step_number: 1,
      title: "Astronaut-for-a-Day Suiting and Low-Crowd Orientation",
      coordinator_role: "North Pole Experience Coordinator",
      duration_minutes: 45,
      rest_buffer_minutes: 20,
      accessibility_notes:
        "Outdoor orientation area with shaded rest benches; hand-hygiene station at entry; 45-minute limit to prevent fatigue; stroller available if needed",
      line_items: [
        {
          label: "Experience Coordinator",
          category: "labor",
          quantity: 2,
          unit: "hour",
          unit_price_usd: 125,
          subtotal_usd: 250,
        },
        {
          label: "Sanitization & Private Entry",
          category: "accessibility_hygiene",
          quantity: 1,
          unit: "flat",
          unit_price_usd: 100,
          subtotal_usd: 100,
        },
        {
          label: "Custom Mission Suit & Patch",
          category: "keepsake",
          quantity: 1,
          unit: "flat",
          unit_price_usd: 100,
          subtotal_usd: 100,
        },
      ],
      step_total_usd: 450,
      approval_status: "PENDING_APPROVAL",
    },
    {
      step_number: 2,
      title: "Giant Space Window Earth-Viewing Experience",
      coordinator_role: "Planetarium Simulation Lead",
      duration_minutes: 60,
      rest_buffer_minutes: 30,
      accessibility_notes:
        "Private dome session with large projection window; low-crowd timed slot; adjacent quiet rest room; mobility-friendly seating and stroller access",
      line_items: [
        {
          label: "Planetarium Simulation Lead",
          category: "labor",
          quantity: 2,
          unit: "hour",
          unit_price_usd: 150,
          subtotal_usd: 300,
        },
        {
          label: "Private Off-Hours Dome Buyout (2.5x)",
          category: "venue_buyout",
          quantity: 1,
          unit: "flat",
          unit_price_usd: 750,
          subtotal_usd: 750,
        },
        {
          label: "Dedicated Quiet Rest Room Hold",
          category: "accessibility_hygiene",
          quantity: 1,
          unit: "flat",
          unit_price_usd: 150,
          subtotal_usd: 150,
        },
      ],
      step_total_usd: 1200,
      approval_status: "PENDING_APPROVAL",
    },
    {
      step_number: 3,
      title: "Sending a Message to the Stars via Radio Observatory Link",
      coordinator_role: "Astronomy Outreach Coordinator",
      duration_minutes: 30,
      rest_buffer_minutes: 15,
      accessibility_notes:
        "Outdoor telescope platform with window views; pre-arranged hygiene protocol; 30-minute activity followed by rest break; stroller path available",
      line_items: [
        {
          label: "Astronomy Outreach Coordinator",
          category: "labor",
          quantity: 2,
          unit: "hour",
          unit_price_usd: 150,
          subtotal_usd: 300,
        },
        {
          label: "Private Observatory Terrace Slot",
          category: "venue_buyout",
          quantity: 1,
          unit: "flat",
          unit_price_usd: 250,
          subtotal_usd: 250,
        },
        {
          label: "Star Chart & Message Keepsake",
          category: "keepsake",
          quantity: 1,
          unit: "flat",
          unit_price_usd: 100,
          subtotal_usd: 100,
        },
      ],
      step_total_usd: 650,
      approval_status: "PENDING_APPROVAL",
    },
  ],
  total_estimated_usd: 2300,
  child_keepsake: {
    headline:
      "Maya Starlight Becomes an Astronaut for a Day: Viewing Earth from a Giant Space Window and Sending a Message to the Stars",
    wish_letter:
      "Oh Maya Starlight, what a sparkling wish! I can picture you suiting up as an astronaut, gazing at our beautiful Earth through a giant space window, and then beaming a special message out to the twinkling stars. Your North Pole elves are already sketching the plans, and we'll make sure every part feels just right for you with plenty of rest and fresh air.",
    scene_caption:
      "Maya Starlight steps into her shiny astronaut suit and waves from the launch pad. She floats to the giant space window where Earth spins like a blue marble below. With a smile she taps the star-sender and watches her message sparkle across the night sky.",
    illustration_prompt:
      "Warm storybook illustration of an 8-year-old girl in a shiny white astronaut suit sitting beside Santa Claus at a giant space window looking at glowing blue Earth and twinkling stars.",
  },
  outreach_drafts: [
    {
      id: "draft_family",
      recipient_type: "family_caregiver",
      subject: "Draft (DO NOT SEND) — North Pole preview for Maya Starlight",
      body: `Dear caregiver of Maya Starlight,

This is an unsent draft from a human-in-the-loop wish copilot. Nothing has been booked. We would like your review of a proposed experience: Maya Starlight Becomes an Astronaut for a Day: Viewing Earth from a Giant Space Window and Sending a Message to the Stars.

Medical, sensory, and mobility notes will stay in the coordinator packet. We will not proceed until you and the child's care team approve.

Status: UNSENT. A coordinator must toggle approval in the app before any mail is considered.`,
      status: "UNSENT",
      approved: false,
    },
    {
      id: "draft_vendor",
      recipient_type: "venue_vendor",
      subject: "Draft (DO NOT SEND) — private accessible window for Maya Starlight",
      body: `Hello,

This email has not been sent. We are scoping a private, low-crowd visit related to: Giant Space Window Earth-Viewing Experience. We would need step-free access, a quiet rest space, and companion seating.

Please treat this as an internal draft only. Do not contact the family.

Status: UNSENT.`,
      status: "UNSENT",
      approved: false,
    },
  ],
};

export const WISH_PRESETS: WishPreset[] = [
  {
    id: "maya",
    badge: "PINNED",
    cardColor: "white",
    tagSummary: "Astronaut day · low-crowd, rest-friendly",
    profile: MAYA_PLAN.profile,
    plan: MAYA_PLAN,
  },
  {
    id: "leo",
    badge: "SAMPLE",
    cardColor: "yellow",
    tagSummary: "Chef for a day · busy kitchen, nut-sensitive",
    profile: {
      wish_id: "wish_leo_comet",
      child_alias: "Leo Comet",
      age: 11,
      wish_prompt:
        "I want to be head chef of a real restaurant kitchen and invent a shooting star dessert the whole dining room can taste.",
      medical_allergy_notes:
        "Severe tree-nut and peanut allergy; requires dedicated nut-free prep surface and EpiPen on hand.",
      mobility_notes: "Full mobility; prefers cushioned anti-fatigue mat at prep station.",
      constraint_tags: ["low_crowd", "quiet_space_required"],
    },
    plan: {
      ...MAYA_PLAN,
      wish_id: "wish_leo_comet",
      overall_status: "PENDING",
      extracted_constraints: [
        "Strict nut-free kitchen & dedicated allergen-free prep tools",
        "Pre-service low-crowd kitchen window before dinner rush",
        "Quiet break nook adjacent to pastry station",
      ],
      safety_flags: [
        {
          id: "flag_leo_1",
          description: "Verify 100% nut-free ingredient sourcing and cross-contact protocol",
          acknowledged: false,
        },
        {
          id: "flag_leo_2",
          description: "Confirm caregiver/medical kit (EpiPen) check-in at arrival",
          acknowledged: false,
        },
      ],
      steps: [
        {
          step_number: 1,
          title: "Chef Coat Fitting & Nut-Free Kitchen Orientation",
          coordinator_role: "Culinary Wish Coordinator",
          duration_minutes: 45,
          rest_buffer_minutes: 15,
          accessibility_notes: "Allergen-cleared prep island with anti-fatigue mat.",
          line_items: [
            {
              label: "Culinary Wish Coordinator",
              category: "labor",
              quantity: 2,
              unit: "hour",
              unit_price_usd: 110,
              subtotal_usd: 220,
            },
            {
              label: "Custom Embroidered Chef Coat & Hat",
              category: "keepsake",
              quantity: 1,
              unit: "flat",
              unit_price_usd: 90,
              subtotal_usd: 90,
            },
          ],
          step_total_usd: 310,
          approval_status: "PENDING_APPROVAL",
        },
        {
          step_number: 2,
          title: "Shooting Star Dessert Creation with Pastry Chef",
          coordinator_role: "Executive Pastry Chef",
          duration_minutes: 60,
          rest_buffer_minutes: 20,
          accessibility_notes: "Dedicated nut-free pastry bench, low-crowd pre-service slot.",
          line_items: [
            {
              label: "Executive Pastry Chef",
              category: "labor",
              quantity: 2,
              unit: "hour",
              unit_price_usd: 150,
              subtotal_usd: 300,
            },
            {
              label: "Private Kitchen Buyout Window",
              category: "venue_buyout",
              quantity: 1,
              unit: "flat",
              unit_price_usd: 600,
              subtotal_usd: 600,
            },
          ],
          step_total_usd: 900,
          approval_status: "PENDING_APPROVAL",
        },
      ],
      total_estimated_usd: 1210,
      child_keepsake: {
        headline:
          "Leo Comet Takes Over the Kitchen: Inventing a Shooting Star Dessert for the Whole Dining Room",
        wish_letter:
          "Chef Leo Comet! Your custom chef hat is pressed and ready. You'll team up with the head pastry chef to swirl, sprinkle, and name your very own Shooting Star Dessert.",
        scene_caption:
          "Leo Comet stands tall in his crisp white chef coat, dusting edible starlight over a towering chocolate-berry dessert while the kitchen crew cheers.",
        illustration_prompt:
          "Warm storybook illustration of an 11-year-old boy in a chef coat decorating a glowing shooting star dessert in a cozy, sparkling kitchen.",
      },
    },
  },
  {
    id: "aisha",
    badge: "SAMPLE",
    cardColor: "teal",
    tagSummary: "Winter wonderland · sensory-gentle, warm fallback",
    profile: {
      wish_id: "wish_aisha_snowflake",
      child_alias: "Aisha Snowflake",
      age: 6,
      wish_prompt:
        "I want to visit a gentle winter wonderland, meet Santa's quietest reindeer, and make a snow globe that never melts.",
      medical_allergy_notes:
        "Sensory-sensitive to loud noises and bright flashing lights; prefers warm indoor fallback.",
      mobility_notes: "Step-free paths preferred; cozy wagon available.",
      constraint_tags: ["low_crowd", "quiet_space_required", "step_free"],
    },
    plan: {
      ...MAYA_PLAN,
      wish_id: "wish_aisha_snowflake",
      overall_status: "PENDING",
      extracted_constraints: [
        "Sensory-gentle lighting and zero sudden loud audio",
        "Private quiet reindeer meet-and-greet",
        "Warm indoor craft studio fallback",
      ],
      safety_flags: [
        {
          id: "flag_aisha_1",
          description: "Confirm sensory-friendly lighting and acoustic check before arrival",
          acknowledged: false,
        },
      ],
      steps: [
        {
          step_number: 1,
          title: "Quiet Reindeer Meet & Snow Globe Craft Studio",
          coordinator_role: "Sensory Experience Lead",
          duration_minutes: 60,
          rest_buffer_minutes: 25,
          accessibility_notes: "Warm indoor studio, step-free entry, soft ambient lighting.",
          line_items: [
            {
              label: "Sensory Experience Lead",
              category: "labor",
              quantity: 2,
              unit: "hour",
              unit_price_usd: 120,
              subtotal_usd: 240,
            },
            {
              label: "Private Studio & Reindeer Courtyard",
              category: "venue_buyout",
              quantity: 1,
              unit: "flat",
              unit_price_usd: 550,
              subtotal_usd: 550,
            },
            {
              label: "Custom Forever Snow Globe Kit",
              category: "keepsake",
              quantity: 1,
              unit: "flat",
              unit_price_usd: 120,
              subtotal_usd: 120,
            },
          ],
          step_total_usd: 910,
          approval_status: "PENDING_APPROVAL",
        },
      ],
      total_estimated_usd: 910,
      child_keepsake: {
        headline:
          "Aisha Snowflake's Gentle Winter Wonderland: Quiet Reindeer & a Forever Snow Globe",
        wish_letter:
          "Sweet Aisha Snowflake, the quietest little reindeer is waiting just for you in a cozy, softly lit winter garden where we'll craft a snow globe that sparkles forever.",
        scene_caption:
          "Aisha Snowflake gently pets a calm, snowy-white reindeer beside a warm lantern-lit craft table.",
        illustration_prompt:
          "Soft, warm storybook illustration of a 6-year-old girl meeting a gentle white reindeer in a peaceful, softly lit winter wonderland.",
      },
    },
  },
  {
    id: "pippin",
    badge: "SAMPLE",
    cardColor: "purple",
    tagSummary: "Sleigh studio · warm studio, short ride",
    profile: {
      wish_id: "wish_pippin_bull",
      child_alias: "Pippin Bull",
      age: 7,
      wish_prompt:
        "I want to paint a giant star on Santa's sleigh and then take a short, slow ride around the North Pole so everyone can see it.",
      medical_allergy_notes: "Fatigue after 60-90 minutes; prefers warm studio breaks.",
      mobility_notes: "Step-free ramp into sleigh; padded seating.",
      constraint_tags: ["fatigue_90m", "step_free", "quiet_space_required"],
    },
    plan: {
      ...MAYA_PLAN,
      wish_id: "wish_pippin_bull",
      overall_status: "PENDING",
      extracted_constraints: [
        "Warm indoor paint studio with non-toxic washable paints",
        "Short, slow-paced sleigh ride with step-free boarding ramp",
        "Mandatory rest break between painting and ride",
      ],
      safety_flags: [
        {
          id: "flag_pippin_1",
          description: "Verify step-free sleigh boarding ramp and padded harness",
          acknowledged: false,
        },
      ],
      steps: [
        {
          step_number: 1,
          title: "Sleigh Star Painting & Slow North Pole Ride",
          coordinator_role: "Sleigh Workshop Lead",
          duration_minutes: 60,
          rest_buffer_minutes: 20,
          accessibility_notes: "Warm studio, step-free ramp, short 15-minute slow ride.",
          line_items: [
            {
              label: "Sleigh Workshop Lead",
              category: "labor",
              quantity: 2,
              unit: "hour",
              unit_price_usd: 125,
              subtotal_usd: 250,
            },
            {
              label: "Private Sleigh Studio & Ride",
              category: "venue_buyout",
              quantity: 1,
              unit: "flat",
              unit_price_usd: 600,
              subtotal_usd: 600,
            },
          ],
          step_total_usd: 850,
          approval_status: "PENDING_APPROVAL",
        },
      ],
      total_estimated_usd: 850,
      child_keepsake: {
        headline:
          "Pippin Bull Paints a Giant Star on Santa's Sleigh & Leads the North Pole Parade",
        wish_letter:
          "Artist Pippin Bull! Grab your brightest gold paintbrush—Santa's sleigh needs your giant star before we take a gentle, joyful ride!",
        scene_caption:
          "Pippin Bull beams with a gold paintbrush beside a gleaming red sleigh adorned with a giant hand-painted star.",
        illustration_prompt:
          "Warm storybook illustration of a 7-year-old child painting a giant golden star on Santa's red sleigh in a cozy workshop.",
      },
    },
  },
];
