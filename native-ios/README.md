# Elevate — native iOS (SwiftUI)

This folder is a staging area for the **SwiftUI + Swift Data** companion described in your brief. Xcode projects are easiest to create locally:

1. **File → New → Project → iOS → App**, interface **SwiftUI**, lifecycle **SwiftUI App**.
2. Set minimum deployment **iOS 17**, enable **SwiftData** where the template allows.
3. Add the structure from your spec under the app target: `Theme.swift`, `PlanData.swift`, `Views/`, `Components/`, `Widgets/`.

Map colours from [the tweakcn theme](https://tweakcn.com/r/themes/cmmghpcmz000304ldgxplajpo): primary accent aligns with teal family in the brief; derive light/dark `Color(light:dark:)` pairs rather than copying hex literals when possible.

Once the `.xcodeproj` exists here, Cursor can iterate on `.swift` files inside that workspace root.
