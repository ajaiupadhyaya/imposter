import SwiftUI
import FirebaseCore

@main
struct ImposterGameApp: App {
    @StateObject private var sessionVM = SessionViewModel()
    @StateObject private var gameVM = GameViewModel()

    init() {
        FirebaseApp.configure()
    }

    var body: some Scene {
        WindowGroup {
            RootView()
                .environmentObject(sessionVM)
                .environmentObject(gameVM)
                .preferredColorScheme(.dark)
        }
    }
}
