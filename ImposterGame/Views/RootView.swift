import SwiftUI

struct RootView: View {
    @EnvironmentObject private var sessionVM: SessionViewModel
    @EnvironmentObject private var gameVM: GameViewModel
    @Environment(\.scenePhase) private var scenePhase

    var body: some View {
        ZStack {
            Theme.background.ignoresSafeArea()
            Group {
                if sessionVM.sessionId.isEmpty {
                    HomeView()
                } else if sessionVM.session?.status == .lobby || sessionVM.session == nil {
                    LobbyView()
                } else if sessionVM.session?.status == .playing {
                    SecretWordView()
                } else if sessionVM.session?.status == .voting {
                    VotingView()
                } else {
                    ResultsView()
                }
            }
            .animation(.easeInOut, value: sessionVM.session?.status)
        }
        .task {
            if !sessionVM.isAuthenticated {
                await sessionVM.bootstrapAuth()
            }
        }
        .alert("Error", isPresented: Binding(
            get: { sessionVM.errorMessage != nil || gameVM.errorMessage != nil },
            set: { _ in
                sessionVM.errorMessage = nil
                gameVM.errorMessage = nil
            })
        ) {
            Button("OK", role: .cancel) {}
        } message: {
            Text(sessionVM.errorMessage ?? gameVM.errorMessage ?? "Unknown error")
        }
        .onChange(of: scenePhase) { phase in
            Task {
                switch phase {
                case .active:
                    await sessionVM.updateConnectionState(isConnected: true)
                case .background, .inactive:
                    await sessionVM.updateConnectionState(isConnected: false)
                @unknown default:
                    break
                }
            }
        }
    }
}
