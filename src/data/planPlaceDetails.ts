import type { PlaceType } from './placeTypes'
import type { CopyKey } from '../i18n/copy'
import type { MeetCharacter } from './meetCharacters'

export type PlaceTimeOfDay = 'sunrise' | 'sun' | 'sunset' | 'evening' | 'night'

export type PlanPlaceDetail = {
  timeOfDay: PlaceTimeOfDay
  choose: readonly [CopyKey, CopyKey, CopyKey]
  watch: readonly [CopyKey, CopyKey]
  best: CopyKey
  ask: readonly { characterId: MeetCharacter['id']; quote: CopyKey }[]
}

// Approved owner copy lives in i18n/copy.ts; the same record is used in every rhythm.
export const planPlaceDetails = {
  "beach-breakfast": {
    "timeOfDay": "sunrise",
    "choose": [
      "plan.placeDetail.beach-breakfast.choose1",
      "plan.placeDetail.beach-breakfast.choose2",
      "plan.placeDetail.beach-breakfast.choose3"
    ],
    "watch": [
      "plan.placeDetail.beach-breakfast.watch1",
      "plan.placeDetail.beach-breakfast.watch2"
    ],
    "best": "plan.placeDetail.beach-breakfast.best",
    "ask": [
      {
        "characterId": "sashko",
        "quote": "plan.placeDetail.beach-breakfast.quote.sashko"
      },
      {
        "characterId": "david",
        "quote": "plan.placeDetail.beach-breakfast.quote.david"
      }
    ]
  },
  "beach-bar": {
    "timeOfDay": "sun",
    "choose": [
      "plan.placeDetail.beach-bar.choose1",
      "plan.placeDetail.beach-bar.choose2",
      "plan.placeDetail.beach-bar.choose3"
    ],
    "watch": [
      "plan.placeDetail.beach-bar.watch1",
      "plan.placeDetail.beach-bar.watch2"
    ],
    "best": "plan.placeDetail.beach-bar.best",
    "ask": [
      {
        "characterId": "iveta",
        "quote": "plan.placeDetail.beach-bar.quote.iveta"
      },
      {
        "characterId": "borko",
        "quote": "plan.placeDetail.beach-bar.quote.borko"
      }
    ]
  },
  "beach-club-pool": {
    "timeOfDay": "sun",
    "choose": [
      "plan.placeDetail.beach-club-pool.choose1",
      "plan.placeDetail.beach-club-pool.choose2",
      "plan.placeDetail.beach-club-pool.choose3"
    ],
    "watch": [
      "plan.placeDetail.beach-club-pool.watch1",
      "plan.placeDetail.beach-club-pool.watch2"
    ],
    "best": "plan.placeDetail.beach-club-pool.best",
    "ask": [
      {
        "characterId": "dancho",
        "quote": "plan.placeDetail.beach-club-pool.quote.dancho"
      },
      {
        "characterId": "diana",
        "quote": "plan.placeDetail.beach-club-pool.quote.diana"
      }
    ]
  },
  "sea-view-cafe": {
    "timeOfDay": "sunrise",
    "choose": [
      "plan.placeDetail.sea-view-cafe.choose1",
      "plan.placeDetail.sea-view-cafe.choose2",
      "plan.placeDetail.sea-view-cafe.choose3"
    ],
    "watch": [
      "plan.placeDetail.sea-view-cafe.watch1",
      "plan.placeDetail.sea-view-cafe.watch2"
    ],
    "best": "plan.placeDetail.sea-view-cafe.best",
    "ask": [
      {
        "characterId": "david",
        "quote": "plan.placeDetail.sea-view-cafe.quote.david"
      },
      {
        "characterId": "neli",
        "quote": "plan.placeDetail.sea-view-cafe.quote.neli"
      }
    ]
  },
  "icecream-promenade": {
    "timeOfDay": "evening",
    "choose": [
      "plan.placeDetail.icecream-promenade.choose1",
      "plan.placeDetail.icecream-promenade.choose2",
      "plan.placeDetail.icecream-promenade.choose3"
    ],
    "watch": [
      "plan.placeDetail.icecream-promenade.watch1",
      "plan.placeDetail.icecream-promenade.watch2"
    ],
    "best": "plan.placeDetail.icecream-promenade.best",
    "ask": [
      {
        "characterId": "krasi",
        "quote": "plan.placeDetail.icecream-promenade.quote.krasi"
      },
      {
        "characterId": "pepi",
        "quote": "plan.placeDetail.icecream-promenade.quote.pepi"
      }
    ]
  },
  "cocktail-bar": {
    "timeOfDay": "sunset",
    "choose": [
      "plan.placeDetail.cocktail-bar.choose1",
      "plan.placeDetail.cocktail-bar.choose2",
      "plan.placeDetail.cocktail-bar.choose3"
    ],
    "watch": [
      "plan.placeDetail.cocktail-bar.watch1",
      "plan.placeDetail.cocktail-bar.watch2"
    ],
    "best": "plan.placeDetail.cocktail-bar.best",
    "ask": [
      {
        "characterId": "vladi",
        "quote": "plan.placeDetail.cocktail-bar.quote.vladi"
      },
      {
        "characterId": "yavor",
        "quote": "plan.placeDetail.cocktail-bar.quote.yavor"
      }
    ]
  },
  "nessebar-courtyard": {
    "timeOfDay": "evening",
    "choose": [
      "plan.placeDetail.nessebar-courtyard.choose1",
      "plan.placeDetail.nessebar-courtyard.choose2",
      "plan.placeDetail.nessebar-courtyard.choose3"
    ],
    "watch": [
      "plan.placeDetail.nessebar-courtyard.watch1",
      "plan.placeDetail.nessebar-courtyard.watch2"
    ],
    "best": "plan.placeDetail.nessebar-courtyard.best",
    "ask": [
      {
        "characterId": "mariana",
        "quote": "plan.placeDetail.nessebar-courtyard.quote.mariana"
      },
      {
        "characterId": "stoyan",
        "quote": "plan.placeDetail.nessebar-courtyard.quote.stoyan"
      }
    ]
  },
  "harbor-tavern": {
    "timeOfDay": "sun",
    "choose": [
      "plan.placeDetail.harbor-tavern.choose1",
      "plan.placeDetail.harbor-tavern.choose2",
      "plan.placeDetail.harbor-tavern.choose3"
    ],
    "watch": [
      "plan.placeDetail.harbor-tavern.watch1",
      "plan.placeDetail.harbor-tavern.watch2"
    ],
    "best": "plan.placeDetail.harbor-tavern.best",
    "ask": [
      {
        "characterId": "stoyan",
        "quote": "plan.placeDetail.harbor-tavern.quote.stoyan"
      },
      {
        "characterId": "mariana",
        "quote": "plan.placeDetail.harbor-tavern.quote.mariana"
      }
    ]
  },
  "fish-harbor": {
    "timeOfDay": "sunset",
    "choose": [
      "plan.placeDetail.fish-harbor.choose1",
      "plan.placeDetail.fish-harbor.choose2",
      "plan.placeDetail.fish-harbor.choose3"
    ],
    "watch": [
      "plan.placeDetail.fish-harbor.watch1",
      "plan.placeDetail.fish-harbor.watch2"
    ],
    "best": "plan.placeDetail.fish-harbor.best",
    "ask": [
      {
        "characterId": "stoyan",
        "quote": "plan.placeDetail.fish-harbor.quote.stoyan"
      },
      {
        "characterId": "petko",
        "quote": "plan.placeDetail.fish-harbor.quote.petko"
      }
    ]
  },
  "vine-tavern": {
    "timeOfDay": "sun",
    "choose": [
      "plan.placeDetail.vine-tavern.choose1",
      "plan.placeDetail.vine-tavern.choose2",
      "plan.placeDetail.vine-tavern.choose3"
    ],
    "watch": [
      "plan.placeDetail.vine-tavern.watch1",
      "plan.placeDetail.vine-tavern.watch2"
    ],
    "best": "plan.placeDetail.vine-tavern.best",
    "ask": [
      {
        "characterId": "neli",
        "quote": "plan.placeDetail.vine-tavern.quote.neli"
      },
      {
        "characterId": "mariana",
        "quote": "plan.placeDetail.vine-tavern.quote.mariana"
      }
    ]
  },
  "old-town-lane-cafe": {
    "timeOfDay": "sun",
    "choose": [
      "plan.placeDetail.old-town-lane-cafe.choose1",
      "plan.placeDetail.old-town-lane-cafe.choose2",
      "plan.placeDetail.old-town-lane-cafe.choose3"
    ],
    "watch": [
      "plan.placeDetail.old-town-lane-cafe.watch1",
      "plan.placeDetail.old-town-lane-cafe.watch2"
    ],
    "best": "plan.placeDetail.old-town-lane-cafe.best",
    "ask": [
      {
        "characterId": "mariana",
        "quote": "plan.placeDetail.old-town-lane-cafe.quote.mariana"
      },
      {
        "characterId": "david",
        "quote": "plan.placeDetail.old-town-lane-cafe.quote.david"
      }
    ]
  },
  "old-town-sea-terrace": {
    "timeOfDay": "sunset",
    "choose": [
      "plan.placeDetail.old-town-sea-terrace.choose1",
      "plan.placeDetail.old-town-sea-terrace.choose2",
      "plan.placeDetail.old-town-sea-terrace.choose3"
    ],
    "watch": [
      "plan.placeDetail.old-town-sea-terrace.watch1",
      "plan.placeDetail.old-town-sea-terrace.watch2"
    ],
    "best": "plan.placeDetail.old-town-sea-terrace.best",
    "ask": [
      {
        "characterId": "mariana",
        "quote": "plan.placeDetail.old-town-sea-terrace.quote.mariana"
      },
      {
        "characterId": "pepi",
        "quote": "plan.placeDetail.old-town-sea-terrace.quote.pepi"
      }
    ]
  },
  "harbor-terrace": {
    "timeOfDay": "sunset",
    "choose": [
      "plan.placeDetail.harbor-terrace.choose1",
      "plan.placeDetail.harbor-terrace.choose2",
      "plan.placeDetail.harbor-terrace.choose3"
    ],
    "watch": [
      "plan.placeDetail.harbor-terrace.watch1",
      "plan.placeDetail.harbor-terrace.watch2"
    ],
    "best": "plan.placeDetail.harbor-terrace.best",
    "ask": [
      {
        "characterId": "petko",
        "quote": "plan.placeDetail.harbor-terrace.quote.petko"
      },
      {
        "characterId": "stoyan",
        "quote": "plan.placeDetail.harbor-terrace.quote.stoyan"
      }
    ]
  },
  "beach-sunset-dinner": {
    "timeOfDay": "sunset",
    "choose": [
      "plan.placeDetail.beach-sunset-dinner.choose1",
      "plan.placeDetail.beach-sunset-dinner.choose2",
      "plan.placeDetail.beach-sunset-dinner.choose3"
    ],
    "watch": [
      "plan.placeDetail.beach-sunset-dinner.watch1",
      "plan.placeDetail.beach-sunset-dinner.watch2"
    ],
    "best": "plan.placeDetail.beach-sunset-dinner.best",
    "ask": [
      {
        "characterId": "petko",
        "quote": "plan.placeDetail.beach-sunset-dinner.quote.petko"
      },
      {
        "characterId": "vladi",
        "quote": "plan.placeDetail.beach-sunset-dinner.quote.vladi"
      }
    ]
  },
  "main-street-grill": {
    "timeOfDay": "evening",
    "choose": [
      "plan.placeDetail.main-street-grill.choose1",
      "plan.placeDetail.main-street-grill.choose2",
      "plan.placeDetail.main-street-grill.choose3"
    ],
    "watch": [
      "plan.placeDetail.main-street-grill.watch1",
      "plan.placeDetail.main-street-grill.watch2"
    ],
    "best": "plan.placeDetail.main-street-grill.best",
    "ask": [
      {
        "characterId": "zhoro",
        "quote": "plan.placeDetail.main-street-grill.quote.zhoro"
      },
      {
        "characterId": "kolyo",
        "quote": "plan.placeDetail.main-street-grill.quote.kolyo"
      }
    ]
  },
  "night-beach-bar": {
    "timeOfDay": "night",
    "choose": [
      "plan.placeDetail.night-beach-bar.choose1",
      "plan.placeDetail.night-beach-bar.choose2",
      "plan.placeDetail.night-beach-bar.choose3"
    ],
    "watch": [
      "plan.placeDetail.night-beach-bar.watch1",
      "plan.placeDetail.night-beach-bar.watch2"
    ],
    "best": "plan.placeDetail.night-beach-bar.best",
    "ask": [
      {
        "characterId": "iveta",
        "quote": "plan.placeDetail.night-beach-bar.quote.iveta"
      },
      {
        "characterId": "kolyo",
        "quote": "plan.placeDetail.night-beach-bar.quote.kolyo"
      }
    ]
  },
  "pub": {
    "timeOfDay": "evening",
    "choose": [
      "plan.placeDetail.pub.choose1",
      "plan.placeDetail.pub.choose2",
      "plan.placeDetail.pub.choose3"
    ],
    "watch": [
      "plan.placeDetail.pub.watch1",
      "plan.placeDetail.pub.watch2"
    ],
    "best": "plan.placeDetail.pub.best",
    "ask": [
      {
        "characterId": "vladi",
        "quote": "plan.placeDetail.pub.quote.vladi"
      },
      {
        "characterId": "yavor",
        "quote": "plan.placeDetail.pub.quote.yavor"
      }
    ]
  },
  "night-cocktail-neon": {
    "timeOfDay": "evening",
    "choose": [
      "plan.placeDetail.night-cocktail-neon.choose1",
      "plan.placeDetail.night-cocktail-neon.choose2",
      "plan.placeDetail.night-cocktail-neon.choose3"
    ],
    "watch": [
      "plan.placeDetail.night-cocktail-neon.watch1",
      "plan.placeDetail.night-cocktail-neon.watch2"
    ],
    "best": "plan.placeDetail.night-cocktail-neon.best",
    "ask": [
      {
        "characterId": "vladi",
        "quote": "plan.placeDetail.night-cocktail-neon.quote.vladi"
      },
      {
        "characterId": "mitko",
        "quote": "plan.placeDetail.night-cocktail-neon.quote.mitko"
      }
    ]
  },
  "beach-dj-party": {
    "timeOfDay": "night",
    "choose": [
      "plan.placeDetail.beach-dj-party.choose1",
      "plan.placeDetail.beach-dj-party.choose2",
      "plan.placeDetail.beach-dj-party.choose3"
    ],
    "watch": [
      "plan.placeDetail.beach-dj-party.watch1",
      "plan.placeDetail.beach-dj-party.watch2"
    ],
    "best": "plan.placeDetail.beach-dj-party.best",
    "ask": [
      {
        "characterId": "iveta",
        "quote": "plan.placeDetail.beach-dj-party.quote.iveta"
      },
      {
        "characterId": "mitko",
        "quote": "plan.placeDetail.beach-dj-party.quote.mitko"
      },
      {
        "characterId": "diana",
        "quote": "plan.placeDetail.beach-dj-party.quote.diana"
      }
    ]
  },
  "crepes-waffles": {
    "timeOfDay": "evening",
    "choose": [
      "plan.placeDetail.crepes-waffles.choose1",
      "plan.placeDetail.crepes-waffles.choose2",
      "plan.placeDetail.crepes-waffles.choose3"
    ],
    "watch": [
      "plan.placeDetail.crepes-waffles.watch1",
      "plan.placeDetail.crepes-waffles.watch2"
    ],
    "best": "plan.placeDetail.crepes-waffles.best",
    "ask": [
      {
        "characterId": "krasi",
        "quote": "plan.placeDetail.crepes-waffles.quote.krasi"
      },
      {
        "characterId": "yavor",
        "quote": "plan.placeDetail.crepes-waffles.quote.yavor"
      }
    ]
  }
} as const satisfies Record<PlaceType, PlanPlaceDetail>

export const isPlaceType = (value: string | null): value is PlaceType =>
  value !== null && Object.hasOwn(planPlaceDetails, value)

export const placeSummaryKey = (id: PlaceType): CopyKey => `plan.place.${id}.summary`
