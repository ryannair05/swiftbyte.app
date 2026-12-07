# Website feature sources

Reviewed September 30, 2026 against `/Users/ryannair/Developer/Penn-State-Meals`. The December 2026 redesign also presents the 1.4.3 release (App Store, December 2): Discover tab with study rooms, event map and clubs (1,174 orgs, per the Discover screen), class schedule import, bus Live Activities with seat counts, and Favorites & Alerts. Its copy is drawn from the release's screens and the MGMT 485 presentation handoff (`~/Developer/Assets/Halls Presentation/HANDOFF.md`); the 5.0 rating (14 ratings) and iOS 17 minimum were checked against the App Store lookup API on December 7, 2026.

| Website content | App evidence |
| --- | --- |
| Five PSU halls; My Meals, PSU Eats, Discover, Recreation, Nearby Restaurants | `Penn State Meals/Dining/DiningHallListViewController.swift`, including `applySnapshot` and `didSelectRowAt` |
| Dates, meals, menu rows and dietary filters | `Penn State Meals/MealsViewController.swift`, `Dining/MenuPresentationSnapshot.swift` |
| Dish macros, ingredients, allergens | `Dining/MenuItemDetailViewController.swift`, `Dining/NutritionFactsCardView.swift` |
| Plate building, history, charts, exports, Health permissions | `Dining/MyMeals/MyMealsView.swift`, `PlateDraft.swift`, `MealJournal.swift` |
| Pro gating and saved-meal access after expiry | `Preferences/ProContent.swift`, `Dining/MyMeals/MyMealsView.swift` |
| CATA routes, map vehicles, stop departures | `CATA/KMLViewerViewController.m`, `RouteListViewController.m`, `StopsPopupViewController.m` |
| BTChat and current tab structure | `ContentView.swift` |
| Discover (clubs, campus events, free food filter); the old `meet` restoration ID now opens Discover | `Discover/DiscoverViews.swift`, `Discover/DiscoverViewModel.swift`, `Dining/DiningHallListViewController.swift` |
| Home Screen widgets | `Meals Widget/MealsWidget.swift`, `WidgetMealParser.swift` |
| Siri/Shortcuts | `GetDiningMenuIntent.swift` |
| App icon | Existing supplied app artwork in `AppIcon.png`; the experimental SVG is no longer displayed |

Store availability and iOS 17 requirement were checked against:
- https://apps.apple.com/us/app/meet-and-eat-campus-dining/id6446225508
- https://play.google.com/store/apps/details?id=com.ryannair05.meetandeat

No fabricated testimonials, usage numbers, live arrival times, or current menu availability are presented. By choice, the site shows no analytics or revenue figures. PSU-specific features are distinguished from dining support at Barnard and UGA. Published nutrition is not described as an allergy-safety guarantee. Screenshots are examples, not a live feed.
