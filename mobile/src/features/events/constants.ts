export const TIMELINE_TEXT_LIST: string[] = [
  "Plan Event",
  "Confirm Venue",
  "Invite",
  "Plan Entertainment",
  "Sort Food, Drinks & Snacks",
  "Make Playlist",
  "Decor",
  "Shopping List",
  "Buy Supplies",
  "Prep",
  "Party"
];

export const TIMELINE_LABEL_KEYS: Record<string, string> = {
  "Plan Event": "events.timeline.planEvent",
  "Confirm Venue": "events.timeline.confirmVenue",
  Invite: "events.timeline.invite",
  "Plan Entertainment": "events.timeline.planEntertainment",
  "Sort Food, Drinks & Snacks": "events.timeline.sortFoodDrinks",
  "Make Playlist": "events.timeline.makePlaylist",
  Decor: "events.timeline.decor",
  "Shopping List": "events.timeline.shoppingList",
  "Buy Supplies": "events.timeline.buySupplies",
  Prep: "events.timeline.prep",
  Party: "events.timeline.party"
};

export const SECTION_LABEL_KEYS: Record<string, string> = {
  Details: "events.sections.details",
  Location: "events.sections.location",
  Essentials: "events.sections.essentials",
  "To Do": "events.sections.toDo",
  Music: "events.sections.music",
  Timeline: "events.sections.timeline",
  Invites: "events.sections.invites",
  Itinerary: "events.sections.itinerary"
};

export const TO_DO_TAB_LABEL_KEYS: Record<string, string> = {
  "To Do List": "events.toDoShopping.toDoListTab",
  "Shopping List": "events.toDoShopping.shoppingListTab"
};

interface TimelineAction {
  screen: string;
  params?: Record<string, string>;
}

export const TIMELINE_ACTIONS: (TimelineAction | null)[] = [
  { screen: "EventEditSection", params: { section: "Details" } },
  { screen: "EventEditSection", params: { section: "Location" } },
  { screen: "EventEditSection", params: { section: "Invites" } },
  { screen: "EventEditSection", params: { section: "Itinerary" } },
  { screen: "EventEditSection", params: { section: "Essentials" } },
  { screen: "EventEditSection", params: { section: "Music" } },
  { screen: "EventEditDecor" },
  {
    screen: "EventEditSection",
    params: { section: "To Do", initialTab: "Shopping List" }
  },
  null,
  {
    screen: "EventEditSection",
    params: { section: "To Do", initialTab: "To Do List" }
  },
  null
];
