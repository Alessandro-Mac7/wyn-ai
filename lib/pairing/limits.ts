// Limits of the table's questions, shared by the screen and the server.

/** At most this many dishes are paired at once. */
export const MAX_DISHES = 3
/** Longer free text is cut: a dish does not need more. */
export const MAX_TEXT = 200

/** A venue's own dishes: how many, and how long their name and what is in them may be. */
export const MAX_HOUSE_DISHES = 12
export const HOUSE_DISH_NAME_MAX = 60
export const HOUSE_DISH_CONTENTS_MAX = 130
